package com.agustin.keikakuflow.controller;

import com.agustin.keikakuflow.repository.CanvasRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ProjectCategoryChannelIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CanvasRepository canvasRepository;

    @Test
    void fullProjectCategoryAndChannelLifecycle() throws Exception {
        String ownerToken = registerAndGetToken("projOwner", "projowner@keikaku.dev");
        String outsiderToken = registerAndGetToken("projOutsider", "projoutsider@keikaku.dev");

        // CU-03: Crear proyecto personal con estructura base (roles, categorías, canales + canvas inicial)
        MvcResult createProjectRes = mockMvc.perform(post("/api/projects")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "KeikakuFlow TFG",
                                  "description": "Espacio principal del proyecto"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("KeikakuFlow TFG"))
                .andExpect(jsonPath("$.myRoleName").value("Propietario"))
                .andExpect(jsonPath("$.canManageProject").value(true))
                .andExpect(jsonPath("$.stats.membersCount").value(1))
                .andExpect(jsonPath("$.stats.channelsCount").value(4))
                .andExpect(jsonPath("$.categories.length()").value(2))
                .andReturn();

        JsonNode hubJson = objectMapper.readTree(createProjectRes.getResponse().getContentAsString());
        long projectId = hubJson.get("id").asLong();

        // Verificar que se creó el Canvas 1:1 del canal inicial "pizarra"
        long initialCanvasChannelId = hubJson.get("categories").get(1).get("channels").get(1).get("id").asLong();
        assertThat(canvasRepository.findByChannelId(initialCanvasChannelId)).isPresent();

        // Listar mis proyectos
        mockMvc.perform(get("/api/projects")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(projectId));

        // Un usuario ajeno no puede acceder al Hub (403 con código i18n)
        mockMvc.perform(get("/api/projects/" + projectId)
                        .header("Authorization", "Bearer " + outsiderToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("apiErrors.project.accessDenied"));

        // CU-07: Actualizar ajustes del proyecto
        mockMvc.perform(put("/api/projects/" + projectId)
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "KeikakuFlow 2026",
                                  "description": "Descripción actualizada",
                                  "iconUrl": "https://cdn.example.com/icon.png",
                                  "bannerUrl": "https://cdn.example.com/banner.png"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("KeikakuFlow 2026"))
                .andExpect(jsonPath("$.description").value("Descripción actualizada"))
                .andExpect(jsonPath("$.iconUrl").value("https://cdn.example.com/icon.png"));

        // Crear nueva categoría
        MvcResult createCategoryRes = mockMvc.perform(post("/api/projects/" + projectId + "/categories")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Ingeniería"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Ingeniería"))
                .andReturn();
        long categoryId = objectMapper.readTree(createCategoryRes.getResponse().getContentAsString()).get("id").asLong();

        // Crear canal CANVAS en la nueva categoría (debe crear su Canvas 1:1)
        MvcResult createChannelRes = mockMvc.perform(post("/api/projects/" + projectId + "/channels")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "categoryId": %d,
                                  "name": "arquitectura-api",
                                  "type": "CANVAS",
                                  "isPrivate": false
                                }
                                """.formatted(categoryId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("arquitectura-api"))
                .andExpect(jsonPath("$.type").value("CANVAS"))
                .andReturn();
        long canvasChannelId = objectMapper.readTree(createChannelRes.getResponse().getContentAsString()).get("id").asLong();
        assertThat(canvasRepository.findByChannelId(canvasChannelId)).isPresent();

        // CU-13: Buscar y filtrar canales por texto y tipo
        mockMvc.perform(get("/api/projects/" + projectId + "/channels")
                        .param("q", "arquitectura")
                        .param("type", "CANVAS")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(canvasChannelId));

        // Renombrar canal
        mockMvc.perform(put("/api/projects/" + projectId + "/channels/" + canvasChannelId)
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "categoryId": %d,
                                  "name": "arquitectura-v2",
                                  "isPrivate": true
                                }
                                """.formatted(categoryId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("arquitectura-v2"))
                .andExpect(jsonPath("$.isPrivate").value(true));

        // Eliminar categoría (elimina sus canales y canvases en cascada)
        mockMvc.perform(delete("/api/projects/" + projectId + "/categories/" + categoryId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk());
        assertThat(canvasRepository.findByChannelId(canvasChannelId)).isEmpty();

        // CU-10: Eliminar proyecto completo en cascada
        mockMvc.perform(delete("/api/projects/" + projectId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/projects/" + projectId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("apiErrors.project.notFound"));
    }

    @Test
    void enforcesFreePlanPersonalProjectLimit() throws Exception {
        String freeUserToken = registerAndGetToken("freeLimitUser", "freelimit@keikaku.dev");

        for (int i = 1; i <= 3; i++) {
            mockMvc.perform(post("/api/projects")
                            .header("Authorization", "Bearer " + freeUserToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"name\": \"Proyecto " + i + "\"}"))
                    .andExpect(status().isCreated());
        }

        // El 4º proyecto personal en plan Free debe devolver 400 con código i18n y max=3
        mockMvc.perform(post("/api/projects")
                        .header("Authorization", "Bearer " + freeUserToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"Proyecto 4\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("apiErrors.project.freeLimitReached"))
                .andExpect(jsonPath("$.params.max").value(3));
    }

    private String registerAndGetToken(String username, String email) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "%s",
                                  "email": "%s",
                                  "password": "Password123"
                                }
                                """.formatted(username, email)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("token").asText();
    }
}
