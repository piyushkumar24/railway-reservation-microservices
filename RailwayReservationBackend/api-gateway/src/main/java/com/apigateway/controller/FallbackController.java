package com.apigateway.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Fallback controller for API Gateway Circuit Breaker.
 * When a downstream microservice is unavailable and the circuit breaker opens,
 * requests are forwarded to these fallback endpoints instead of returning raw errors.
 */
@RestController
@RequestMapping("/fallback")
public class FallbackController {

    @GetMapping("/train-details")
    public ResponseEntity<Map<String, Object>> trainDetailsFallback() {
        return buildFallbackResponse(
                "Train Details Service",
                "Train Details Service is temporarily unavailable. Please try again later."
        );
    }

    @GetMapping("/train-reservation")
    public ResponseEntity<Map<String, Object>> trainReservationFallback() {
        return buildFallbackResponse(
                "Train Reservation Service",
                "Reservation Service is temporarily unavailable. Please try again later."
        );
    }

    @GetMapping("/user-service")
    public ResponseEntity<Map<String, Object>> userServiceFallback() {
        return buildFallbackResponse(
                "User Service",
                "User Service is temporarily unavailable. Please try again later."
        );
    }

    @GetMapping("/payment-gateway")
    public ResponseEntity<Map<String, Object>> paymentGatewayFallback() {
        return buildFallbackResponse(
                "Payment Gateway",
                "Payment Gateway is temporarily unavailable. Please try again later."
        );
    }

    private ResponseEntity<Map<String, Object>> buildFallbackResponse(String service, String message) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("success", false);
        response.put("service", service);
        response.put("message", message);
        response.put("timestamp", LocalDateTime.now().toString());
        response.put("status", HttpStatus.SERVICE_UNAVAILABLE.value());
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(response);
    }
}
