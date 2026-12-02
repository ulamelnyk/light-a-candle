package com.sanctuary.lightacandle.controller;

import com.sanctuary.lightacandle.model.Candle;
import com.sanctuary.lightacandle.repository.CandleRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/api/candles")
public class CandleController {

    private final CandleRepository candleRepository;

    public CandleController(CandleRepository candleRepository) {
        this.candleRepository = candleRepository;
    }

    @GetMapping
    public List<CandleResponse> getActiveCandles() {
        Instant now = Instant.now();
        return candleRepository.findAllByExpiresAtAfterOrderByIdDesc(now)
                .stream()
                .map(c -> new CandleResponse(
                        c.getId(),
                        c.getAuthorName(),
                        c.getCountry(),
                        c.getColor(),
                        c.getExpiresAt().toEpochMilli()
                ))
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CandleResponse lightCandle(@Valid @RequestBody CreateCandleRequest request) {
        String cleanName = (request.name() == null || request.name().isBlank())
                ? "Anonymous"
                : request.name().trim();

        Instant expiresAt = Instant.now().plus(24, ChronoUnit.HOURS);

        Candle candle = new Candle(
                cleanName,
                request.country().trim(),
                request.color().trim(),
                expiresAt
        );

        Candle saved = candleRepository.save(candle);

        return new CandleResponse(
                saved.getId(),
                saved.getAuthorName(),
                saved.getCountry(),
                saved.getColor(),
                saved.getExpiresAt().toEpochMilli()
        );
    }

    @Scheduled(fixedRate = 60000)
    public void purgeExpiredCandles() {
        candleRepository.deleteAllByExpiresAtBefore(Instant.now());
    }

    public record CreateCandleRequest(
            @Size(max = 30) String name,
            @NotBlank @Size(max = 100) String country,
            @NotBlank @Size(max = 20) String color
    ) {}

    public record CandleResponse(
            Long id,
            String name,
            String country,
            String color,
            long expiresAt
    ) {}
}