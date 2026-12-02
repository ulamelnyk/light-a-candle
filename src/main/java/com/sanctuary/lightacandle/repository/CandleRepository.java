package com.sanctuary.lightacandle.repository;

import com.sanctuary.lightacandle.model.Candle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.List;

public interface CandleRepository extends JpaRepository<Candle, Long> {

    List<Candle> findAllByExpiresAtAfterOrderByIdDesc(Instant now);

    @Transactional
    void deleteAllByExpiresAtBefore(Instant now);
}