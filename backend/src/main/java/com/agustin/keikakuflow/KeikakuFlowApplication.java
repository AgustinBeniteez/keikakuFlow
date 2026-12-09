package com.agustin.keikakuflow;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

@SpringBootApplication(exclude = {UserDetailsServiceAutoConfiguration.class})
public class KeikakuFlowApplication {

	public static void main(String[] args) {
		SpringApplication.run(KeikakuFlowApplication.class, args);
	}

}
