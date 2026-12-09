package com.agustin.keikakuflow.config;

import com.agustin.keikakuflow.entity.User;
import com.agustin.keikakuflow.entity.enums.SystemRole;
import com.agustin.keikakuflow.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Inicializador de datos base para ejecución inmediata con H2 en memoria.
 */
@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initDefaultAdmin(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return new CommandLineRunner() {
            @Override
            public void run(String[] args) {
                if (!userRepository.existsByUsernameIgnoreCase("AgustinBenitez")) {
                    userRepository.save(User.builder()
                            .username("AgustinBenitez")
                            .email("agustin@keikakuflow.dev")
                            .passwordHash(passwordEncoder.encode("admin1234"))
                            .systemRole(SystemRole.ROLE_ADMIN)
                            .build());
                }
            }
        };
    }
}
