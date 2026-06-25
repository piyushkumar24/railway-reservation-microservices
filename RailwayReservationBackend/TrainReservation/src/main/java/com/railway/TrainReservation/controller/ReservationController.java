package com.railway.TrainReservation.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.railway.TrainReservation.client.TrainDetailsClient;
import com.railway.TrainReservation.config.StripeConfig;
import com.railway.TrainReservation.dto.ApiResponse;
import com.railway.TrainReservation.dto.PaymentRequestDto;
import com.railway.TrainReservation.dto.TrainDto;
import com.railway.TrainReservation.model.Reservation;
import com.railway.TrainReservation.repository.ReservationRepository;
import com.railway.TrainReservation.service.TrainReservationService;
import com.railway.TrainReservation.messaging.producer.ReservationProducer;

@RestController
@CrossOrigin("http://localhost:3000")
@RequestMapping("/orders")
public class ReservationController {

    private static final Logger log = LoggerFactory.getLogger(ReservationController.class);

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private TrainReservationService trainReservationService;

    @Autowired
    private TrainDetailsClient trainDetailsClient;

    @Autowired
    private StripeConfig stripeConfig;

    @Autowired
    private ReservationProducer reservationProducer;

    /**
     * Get Stripe publishable key for frontend
     */
    @GetMapping("/stripe-config")
    public ResponseEntity<ApiResponse<String>> getStripeConfig() {
        return ResponseEntity.ok(ApiResponse.success("Stripe publishable key", stripeConfig.getPublishableKey()));
    }

    /**
     * Get the current logged-in user email from JWT token
     */
    private String getCurrentUserEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() != null) {
            return authentication.getPrincipal().toString();
        }
        return null;
    }

    /**
     * Check if user is authenticated
     */
    private boolean isAuthenticated() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null && authentication.getPrincipal() != null
                && !"anonymousUser".equals(authentication.getPrincipal());
    }

    /**
     * Get reservation by PNR - Public endpoint
     */
    @GetMapping("/details/{pnr}")
    public ResponseEntity<ApiResponse<List<Reservation>>> getByPnr(@PathVariable long pnr) {

        List<Reservation> reservations = reservationRepository.findByPnr(pnr);
        if (reservations.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Reservation not found with PNR: " + pnr));
        }

        // Return reservation publicly - this mimics real world PNR checking
        return ResponseEntity.ok(ApiResponse.success("Reservation found", reservations));
    }

    /**
     * Add new reservation - REQUIRES AUTHENTICATION AND VALID TRAIN
     */
    @PostMapping("/addOrder")
    public ResponseEntity<ApiResponse<Reservation>> addTicket(
            @RequestBody com.railway.TrainReservation.dto.ReservationRequest addReq) {
        // Check if user is authenticated
        if (!isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Please login to book tickets"));
        }

        String currentUser = getCurrentUserEmail();

        Reservation add = new Reservation();
        add.setUserEmail(currentUser);
        add.setName(addReq.getName());
        add.setSex(addReq.getSex());
        add.setAge(addReq.getAge());
        add.setAddress(addReq.getAddress());
        add.setTrainId(addReq.getTrainId());
        add.setClassName(addReq.getClassName());
        add.setQuantity(addReq.getQuantity());
        add.setOrigin(addReq.getOrigin());
        add.setDestination(addReq.getDestination());
        add.setJourneyDate(addReq.getJourneyDate());

        // Validate train exists via Feign (with Circuit Breaker + Load Balancer)
        try {
            TrainDto train = trainDetailsClient.getTrainById(add.getTrainId());

            // Circuit breaker fallback returns null when Train-Details service is down
            if (train == null) {
                log.warn("Train-Details service unavailable (circuit breaker fallback) for trainId: {}",
                        add.getTrainId());
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                        .body(ApiResponse.error(
                                "Train Details Service is currently unavailable. Please try again later."));
            }

            // Set train details from the fetched train
            add.setTrainName(train.getTrainName());
            add.setFare(train.getFare());

            // Calculate total amount
            if (add.getQuantity() > 0 && add.getFare() > 0) {
                add.setTotalAmount(add.getFare() * add.getQuantity());
            }

        } catch (Exception e) {
            log.error("Error validating train: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(ApiResponse.error(
                            "Train service is unavailable. Error: " + e.getClass().getName()));
        }

        // Generate PNR and save reservation
        add.generatePnr();
        add.setStatus(Reservation.ReservationStatus.PENDING);
        Reservation savedReservation = reservationRepository.save(add);

        log.info("Reservation created for user: {} with PNR: {}", currentUser, savedReservation.getPnr());

        // ── RabbitMQ: Publish booking notification (Flow A) + payment request (Flow B) ──
        reservationProducer.publishBookingEvent(savedReservation);
        reservationProducer.sendPaymentRequest(savedReservation);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Ticket booked successfully with PNR: " + savedReservation.getPnr(),
                        savedReservation));
    }

    /**
     * Get all reservations for the logged-in user
     */
    @GetMapping("/findAllPass")
    public ResponseEntity<ApiResponse<List<Reservation>>> getPassenger() {
        if (!isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Please login to view your reservations"));
        }

        String currentUser = getCurrentUserEmail();
        List<Reservation> reservations = reservationRepository.findByUserEmail(currentUser);

        return ResponseEntity.ok(ApiResponse.success("Reservations retrieved successfully", reservations));
    }

    /**
     * Make payment for a reservation - REQUIRES AUTHENTICATION
     */
    @PostMapping("/payment/{pnr}")
    public ResponseEntity<ApiResponse<Reservation>> makePayment(@PathVariable long pnr,
            @RequestBody PaymentRequestDto paymentRequest) {
        if (!isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Please login to make payment"));
        }

        String currentUser = getCurrentUserEmail();

        // Find the reservation
        List<Reservation> reservations = reservationRepository.findByPnr(pnr);
        if (reservations.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Reservation not found with PNR: " + pnr));
        }

        Reservation reservation = reservations.get(0);

        // Verify the reservation belongs to the logged-in user
        if (!reservation.getUserEmail().equals(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("You are not authorized to make payment for this reservation"));
        }

        // Check if already paid
        if (reservation.getStatus() == Reservation.ReservationStatus.PAID) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("This reservation is already paid"));
        }

        try {
            // Process payment through our internal service now
            String chargeId = trainReservationService.chargePayment(reservation, paymentRequest.getToken().getId());

            if (chargeId != null && !chargeId.isEmpty()) {
                // Update reservation status to PAID
                reservation.setStatus(Reservation.ReservationStatus.PAID);
                reservation.setPaymentId(chargeId);
                Reservation updatedReservation = reservationRepository.save(reservation);

                log.info("Payment successful for PNR: {}, Charge ID: {}", pnr, chargeId);

                // ── RabbitMQ: Publish payment notification (Flow A) ──
                reservationProducer.publishPaymentNotification(updatedReservation);

                return ResponseEntity
                        .ok(ApiResponse.success("Payment successful! Ticket confirmed.", updatedReservation));
            } else {
                // Circuit breaker fallback or retry exhaustion returned null
                log.warn("Payment returned null for PNR: {} — circuit breaker may be open or retries exhausted", pnr);
                reservation.setStatus(Reservation.ReservationStatus.FAILED);
                reservationRepository.save(reservation);

                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                        .body(ApiResponse.error(
                                "Payment service is temporarily unavailable (circuit breaker active). Please try again later."));
            }
        } catch (com.stripe.exception.StripeException e) {
            log.error("Stripe payment error: {}", e.getMessage());
            reservation.setStatus(Reservation.ReservationStatus.FAILED);
            reservationRepository.save(reservation);

            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Payment error: " + e.getMessage()));
        } catch (Exception e) {
            log.error("Payment processing error: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(ApiResponse.error("Payment service is unavailable. Please try again later."));
        }
    }

    /**
     * Delete reservation - REQUIRES AUTHENTICATION
     */
    @DeleteMapping("/delete/{pnr}")
    public ResponseEntity<ApiResponse<String>> deleteTicket(@PathVariable long pnr) {
        if (!isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Please login to cancel reservation"));
        }

        String currentUser = getCurrentUserEmail();

        // Find the reservation
        List<Reservation> reservations = reservationRepository.findByPnr(pnr);
        if (reservations.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Reservation not found with PNR: " + pnr));
        }

        Reservation reservation = reservations.get(0);

        // Verify the reservation belongs to the logged-in user
        if (!reservation.getUserEmail().equals(currentUser)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("You are not authorized to cancel this reservation"));
        }

        // Check if already paid - cannot cancel paid tickets
        if (reservation.getStatus() == Reservation.ReservationStatus.PAID) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Cannot cancel a paid reservation. Please contact support."));
        }

        reservationRepository.deleteByPnr(pnr);

        log.info("Reservation cancelled for PNR: {} by user: {}", pnr, currentUser);

        return ResponseEntity.ok(ApiResponse.success("Reservation cancelled successfully", "Reservation with PNR: " + pnr + " has been deleted"));
    }
    
    // --- Admin Endpoints ---
    
    /**
     * Get ALL reservations in the system (Admin only)
     */
    @GetMapping("/admin/all-reservations")
    public ResponseEntity<ApiResponse<List<Reservation>>> getAllReservations() {
        if (!isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Please login to access admin dashboard"));
        }
        
        List<Reservation> all = reservationRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success("All reservations retrieved", all));
    }
    
    // --- Payment Lookup Endpoints (For PaymentPage compatibility) ---
    
    @GetMapping("/payment-lookup/charge/{chargeId}")
    public ResponseEntity<Reservation> getPaymentByChargeId(@PathVariable String chargeId) {
        List<Reservation> reservations = reservationRepository.findByPaymentId(chargeId);
        if (reservations.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(reservations.get(0));
    }
    
    @GetMapping("/payment-lookup/pnr/{pnr}")
    public ResponseEntity<Reservation> getPaymentByPnr(@PathVariable Long pnr) {
        List<Reservation> reservations = reservationRepository.findByPnr(pnr);
        if (reservations.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(reservations.get(0));
    }
}
