package com.railway.TrainReservation.messaging.producer;

import com.railway.TrainReservation.dto.PaymentRequestMessage;
import com.railway.TrainReservation.dto.ReservationEventMessage;
import com.railway.TrainReservation.model.Reservation;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Date;

/**
 * RabbitMQ Producer for TrainReservation Service.
 * 
 * Publishes events to:
 * - Flow A: Booking/Payment notifications → UserService
 * - Flow B: Payment processing requests → PaymentGateway
 */
@Service
public class ReservationProducer {

    private static final Logger log = LoggerFactory.getLogger(ReservationProducer.class);

    @Autowired
    private RabbitTemplate rabbitTemplate;

    // Flow A exchanges and routing keys
    @Value("${rabbitmq.exchange.reservation}")
    private String reservationExchange;

    @Value("${rabbitmq.routing-key.booked}")
    private String bookedRoutingKey;

    @Value("${rabbitmq.routing-key.paid}")
    private String paidRoutingKey;

    // Flow B exchange and routing key
    @Value("${rabbitmq.exchange.payment}")
    private String paymentExchange;

    @Value("${rabbitmq.routing-key.payment.process}")
    private String paymentProcessRoutingKey;

    /**
     * Flow A: Publish booking notification event to UserService.
     * Called after a new reservation is successfully created.
     */
    public void publishBookingEvent(Reservation reservation) {
        try {
            ReservationEventMessage message = buildReservationEvent(reservation, "BOOKED");
            rabbitTemplate.convertAndSend(reservationExchange, bookedRoutingKey, message);
            log.info("──── RABBITMQ PUBLISHED ──── Booking event sent for PNR: {} to exchange: {}",
                    reservation.getPnr(), reservationExchange);
        } catch (Exception e) {
            log.error("──── RABBITMQ ERROR ──── Failed to publish booking event for PNR: {}: {}",
                    reservation.getPnr(), e.getMessage());
        }
    }

    /**
     * Flow A: Publish payment confirmation notification to UserService.
     * Called after a payment is successfully processed.
     */
    public void publishPaymentNotification(Reservation reservation) {
        try {
            ReservationEventMessage message = buildReservationEvent(reservation, "PAID");
            rabbitTemplate.convertAndSend(reservationExchange, paidRoutingKey, message);
            log.info("──── RABBITMQ PUBLISHED ──── Payment notification sent for PNR: {} to exchange: {}",
                    reservation.getPnr(), reservationExchange);
        } catch (Exception e) {
            log.error("──── RABBITMQ ERROR ──── Failed to publish payment notification for PNR: {}: {}",
                    reservation.getPnr(), e.getMessage());
        }
    }

    /**
     * Flow B: Send payment processing request to PaymentGateway.
     * Called when a reservation needs payment processing.
     */
    public void sendPaymentRequest(Reservation reservation) {
        try {
            PaymentRequestMessage message = new PaymentRequestMessage();
            message.setPnr(reservation.getPnr());
            message.setUserEmail(reservation.getUserEmail());
            message.setAmount(reservation.getTotalAmount());
            message.setCurrency("INR");
            message.setDescription("Train Reservation - PNR: " + reservation.getPnr());
            message.setTrainName(reservation.getTrainName());
            message.setStatus("PENDING");

            rabbitTemplate.convertAndSend(paymentExchange, paymentProcessRoutingKey, message);
            log.info("──── RABBITMQ PUBLISHED ──── Payment request sent for PNR: {} | Amount: ₹{} to exchange: {}",
                    reservation.getPnr(), reservation.getTotalAmount(), paymentExchange);
        } catch (Exception e) {
            log.error("──── RABBITMQ ERROR ──── Failed to send payment request for PNR: {}: {}",
                    reservation.getPnr(), e.getMessage());
        }
    }

    /**
     * Helper to build ReservationEventMessage from a Reservation entity.
     */
    private ReservationEventMessage buildReservationEvent(Reservation reservation, String eventType) {
        ReservationEventMessage message = new ReservationEventMessage();
        message.setPnr(reservation.getPnr());
        message.setUserEmail(reservation.getUserEmail());
        message.setPassengerName(reservation.getName());
        message.setTrainId(reservation.getTrainId());
        message.setTrainName(reservation.getTrainName());
        message.setOrigin(reservation.getOrigin());
        message.setDestination(reservation.getDestination());
        message.setJourneyDate(reservation.getJourneyDate());
        message.setTotalAmount(reservation.getTotalAmount());
        message.setStatus(reservation.getStatus().name());
        message.setPaymentId(reservation.getPaymentId());
        message.setEventType(eventType);
        message.setTimestamp(new Date());
        return message;
    }
}
