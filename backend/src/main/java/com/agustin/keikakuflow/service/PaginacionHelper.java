package com.agustin.keikakuflow.service;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

/**
 * Utilidad compartida para construir objetos Pageable de forma uniforme.
 */
public final class PaginacionHelper {

    private PaginacionHelper() {
    }

    public static Pageable crearPageable(int page, int size, String sortBy, String dir) {
        int paginaSegura = Math.max(0, page);
        int tamanioSeguro = Math.min(Math.max(1, size), 100);
        Sort.Direction direccion = "desc".equalsIgnoreCase(dir) ? Sort.Direction.DESC : Sort.Direction.ASC;
        String campoOrden = (sortBy == null || sortBy.isBlank()) ? "id" : sortBy.trim();
        return PageRequest.of(paginaSegura, tamanioSeguro, Sort.by(direccion, campoOrden));
    }

    public static String normalizarFiltro(String valor) {
        return (valor == null || valor.isBlank()) ? null : valor.trim();
    }
}
