package com.railway.TrainReservation.client;

import com.railway.TrainReservation.dto.TrainDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * Feign Circuit Breaker Fallback for TrainDetailsClient.
 * 
 * When the Train-Details microservice is unavailable or the circuit breaker is OPEN,
 * this fallback is invoked instead of throwing an exception. It returns null,
 * which the ReservationController handles gracefully by returning an appropriate
 * error message to the user.
 */
@Component
public class TrainDetailsClientFallback implements TrainDetailsClient {

    private static final Logger log = LoggerFactory.getLogger(TrainDetailsClientFallback.class);

    @Override
    public TrainDto getTrainById(String trainId) {
        log.warn("──── CIRCUIT BREAKER FALLBACK ──── Train-Details service is unavailable. "
                + "Returning null for trainId: {}. Circuit breaker may be OPEN.", trainId);
        return null;
    }
}
