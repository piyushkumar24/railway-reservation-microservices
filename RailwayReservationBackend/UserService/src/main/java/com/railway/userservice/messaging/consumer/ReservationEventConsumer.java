package com.railway.userservice.messaging.consumer;

import com.railway.userservice.dto.ReservationEventMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

/**
 * RabbitMQ Consumer for UserService.
 * 
 * Listens for reservation events from TrainReservation service:
 * - Booking notifications → log/trigger email
 * - Payment notifications → log/trigger email
 * 
 * In production, these would trigger actual email sending via EmailService.
 * Currently logs the events for verification and monitoring.
 */
@Service
public class ReservationEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(ReservationEventConsumer.class);

    /**
     * Flow A: Receive booking notification when a new ticket is booked.
     */
    @RabbitListener(queues = "reservation.booked.notification.queue")
    public void handleBookingNotification(ReservationEventMessage message) {
        log.info("═══════════════════════════════════════════════════════════════");
        log.info("  ✉ BOOKING NOTIFICATION RECEIVED via RabbitMQ");
        log.info("  PNR         : {}", message.getPnr());
        log.info("  Passenger   : {}", message.getPassengerName());
        log.info("  Email       : {}", message.getUserEmail());
        log.info("  Train       : {} ({})", message.getTrainName(), message.getTrainId());
        log.info("  Route       : {} → {}", message.getOrigin(), message.getDestination());
        log.info("  Amount      : ₹{}", message.getTotalAmount());
        log.info("  Status      : {}", message.getStatus());
        log.info("  Event Type  : {}", message.getEventType());
        log.info("  Timestamp   : {}", message.getTimestamp());
        log.info("═══════════════════════════════════════════════════════════════");

        // In production: trigger booking confirmation email
        // emailService.sendBookingConfirmation(message.getUserEmail(), message);
    }

    /**
     * Flow A: Receive payment notification when payment is completed.
     */
    @RabbitListener(queues = "reservation.paid.notification.queue")
    public void handlePaymentNotification(ReservationEventMessage message) {
        log.info("═══════════════════════════════════════════════════════════════");
        log.info("  💳 PAYMENT NOTIFICATION RECEIVED via RabbitMQ");
        log.info("  PNR         : {}", message.getPnr());
        log.info("  Passenger   : {}", message.getPassengerName());
        log.info("  Email       : {}", message.getUserEmail());
        log.info("  Train       : {}", message.getTrainName());
        log.info("  Amount Paid : ₹{}", message.getTotalAmount());
        log.info("  Payment ID  : {}", message.getPaymentId());
        log.info("  Status      : {}", message.getStatus());
        log.info("  Timestamp   : {}", message.getTimestamp());
        log.info("═══════════════════════════════════════════════════════════════");

        // In production: trigger payment receipt email
        // emailService.sendPaymentReceipt(message.getUserEmail(), message);
    }
}
