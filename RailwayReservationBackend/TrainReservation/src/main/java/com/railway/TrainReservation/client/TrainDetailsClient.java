package com.railway.TrainReservation.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.railway.TrainReservation.dto.TrainDto;

/**
 * Feign client for communicating with Train-Details microservice.
 * 
 * - Uses Eureka service discovery (name = "Train-Details") instead of hardcoded URL
 *   for automatic load balancing across multiple instances.
 * - Circuit breaker fallback via TrainDetailsClientFallback when service is unavailable.
 */
@FeignClient(
    name = "Train-Details",
    path = "/api/v1",
    configuration = com.railway.TrainReservation.config.FeignClientConfig.class,
    fallback = TrainDetailsClientFallback.class
)
public interface TrainDetailsClient {

    @GetMapping("/search/train/{trainId}")
    TrainDto getTrainById(@PathVariable("trainId") String trainId);
}
