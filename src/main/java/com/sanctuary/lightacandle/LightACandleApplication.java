package com.sanctuary.lightacandle;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class LightACandleApplication {

	public static void main(String[] args) {
		SpringApplication.run(LightACandleApplication.class, args);
	}
}