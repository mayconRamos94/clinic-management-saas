package com.clinica.saas;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
@RequiredArgsConstructor
@Slf4j
public class ClinicaSaasApplication {

    private final DemoDataSeeder seeder;

    public static void main(String[] args) {
        SpringApplication.run(ClinicaSaasApplication.class, args);
    }

    @Bean
    CommandLineRunner init(@Value("${app.demo.seed:true}") boolean shouldSeed) {
        return args -> {
            if (shouldSeed) seeder.run();
        };
    }
}
