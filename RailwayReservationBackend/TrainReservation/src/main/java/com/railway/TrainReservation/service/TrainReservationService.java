package com.railway.TrainReservation.service;

import com.railway.TrainReservation.model.Reservation;
import com.railway.TrainReservation.repository.ReservationRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import javax.annotation.PostConstruct;

import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.Charge;
import org.springframework.beans.factory.annotation.Value;

@Service
public class TrainReservationService {

    private static final Logger log = LoggerFactory.getLogger(TrainReservationService.class);

    @Autowired
    private ReservationRepository reservationRepository;

    @Value("${stripe.secret.key}")
    private String stripeSecretKey;

    @PostConstruct
    public void initStripe() {
        Stripe.apiKey = stripeSecretKey;
    }

    @Transactional
    public Reservation addPassenger(Reservation reservation) {
        // Generate PNR
        reservation.generatePnr();
        reservation.setStatus(Reservation.ReservationStatus.PENDING);
        reservation.setCreatedAt(new java.util.Date());
        
        // Calculate total amount (fare * quantity)
        if (reservation.getFare() > 0 && reservation.getQuantity() > 0) {
            reservation.setTotalAmount(reservation.getFare() * reservation.getQuantity());
        }
        
        log.info("Creating reservation for user: {}", reservation.getUserEmail());
        return reservationRepository.save(reservation);
    }

    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    public List<Reservation> getReservationsByUserEmail(String email) {
        return reservationRepository.findByUserEmail(email);
    }

    public Optional<Reservation> getReservationById(Long id) {
        return reservationRepository.findById(id);
    }

    public List<Reservation> getReservationByPnr(Long pnr) {
        return reservationRepository.findByPnr(pnr);
    }

    @Transactional
    public void deleteReservation(Long pnr) {
        reservationRepository.deleteByPnr(pnr);
    }

    /**
     * Process Stripe payment with Circuit Breaker and Retry patterns.
     * 
     * - @Retry: Retries up to 3 times with exponential backoff (1s, 2s, 4s)
     *   for transient Stripe API failures (network timeouts, 5xx errors).
     * 
     * - @CircuitBreaker: If Stripe failures exceed 50% in a sliding window of 10 calls,
     *   the circuit opens for 15 seconds, failing fast with the fallback method
     *   instead of hammering the Stripe API.
     * 
     * NOTE: @Retry executes INSIDE @CircuitBreaker — retries happen first,
     * and only if all retries fail does it count as a circuit breaker failure.
     */
    @Transactional
    @Retry(name = "stripeRetry", fallbackMethod = "chargePaymentRetryFallback")
    @CircuitBreaker(name = "stripeCircuitBreaker", fallbackMethod = "chargePaymentFallback")
    public String chargePayment(Reservation reservation, String token) throws StripeException {
        log.info("──── STRIPE PAYMENT ──── Attempting charge for PNR: {}, Amount: {} INR",
                reservation.getPnr(), reservation.getTotalAmount());

        // Convert amount to paise (Stripe expects amount in smallest currency unit)
        int amountInPaise = (int) (reservation.getTotalAmount() * 100);

        Map<String, Object> chargeParams = new HashMap<>();
        chargeParams.put("amount", amountInPaise);
        chargeParams.put("currency", "inr");
        chargeParams.put("source", token);
        chargeParams.put("description", "Train Reservation - PNR: " + reservation.getPnr());
        chargeParams.put("receipt_email", reservation.getUserEmail());

        Charge charge = Charge.create(chargeParams);

        log.info("──── STRIPE PAYMENT SUCCESS ──── Charge ID: {} for PNR: {}",
                charge.getId(), reservation.getPnr());
        return charge.getId();
    }

    /**
     * Circuit Breaker fallback when Stripe is completely unavailable.
     * Called when the circuit is OPEN (too many recent failures).
     */
    public String chargePaymentFallback(Reservation reservation, String token, Throwable throwable) {
        log.error("──── CIRCUIT BREAKER OPEN ──── Stripe payment circuit breaker activated for PNR: {}. "
                + "Reason: {}", reservation.getPnr(), throwable.getMessage());
        return null;
    }

    /**
     * Retry fallback when all retry attempts are exhausted.
     * Called after maxAttempts (3) retries have all failed.
     */
    public String chargePaymentRetryFallback(Reservation reservation, String token, Throwable throwable) {
        log.error("──── RETRY EXHAUSTED ──── All {} retry attempts failed for Stripe payment, PNR: {}. "
                + "Last error: {}", 3, reservation.getPnr(), throwable.getMessage());
        return null;
    }

    @Transactional
    public Reservation updateReservationStatus(Long id, Reservation.ReservationStatus status, String paymentId) {
        Optional<Reservation> reservationOpt = reservationRepository.findById(id);
        if (reservationOpt.isPresent()) {
            Reservation reservation = reservationOpt.get();
            reservation.setStatus(status);
            if (paymentId != null) {
                reservation.setPaymentId(paymentId);
            }
            return reservationRepository.save(reservation);
        }
        return null;
    }

    @Transactional
    public Reservation updateReservationStatusByPnr(Long pnr, Reservation.ReservationStatus status, String paymentId) {
        List<Reservation> reservations = reservationRepository.findByPnr(pnr);
        if (!reservations.isEmpty()) {
            Reservation reservation = reservations.get(0);
            reservation.setStatus(status);
            if (paymentId != null) {
                reservation.setPaymentId(paymentId);
            }
            return reservationRepository.save(reservation);
        }
        return null;
    }
}
