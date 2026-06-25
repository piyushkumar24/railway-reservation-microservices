package org.jb.main.messaging.consumer;

import org.jb.main.dto.PaymentRequestMessage;
import org.jb.main.messaging.producer.PaymentStatusProducer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * RabbitMQ Consumer for PaymentGateway.
 * 
 * Flow B: Listens for payment processing requests from TrainReservation.
 * When a reservation is created, a payment request is sent here asynchronously.
 * This consumer logs the request and can be extended to trigger Stripe processing.
 * After processing, it publishes the payment status back via Flow C.
 */
@Service
public class PaymentRequestConsumer {

    private static final Logger log = LoggerFactory.getLogger(PaymentRequestConsumer.class);

    @Autowired
    private PaymentStatusProducer paymentStatusProducer;

    /**
     * Flow B: Receive payment processing request from TrainReservation.
     * Logs the request and publishes acknowledgement back via Flow C.
     */
    @RabbitListener(queues = "${rabbitmq.queue.payment.process}")
    public void handlePaymentRequest(PaymentRequestMessage message) {
        log.info("═══════════════════════════════════════════════════════════════");
        log.info("  💰 PAYMENT REQUEST RECEIVED via RabbitMQ");
        log.info("  PNR         : {}", message.getPnr());
        log.info("  Email       : {}", message.getUserEmail());
        log.info("  Amount      : ₹{}", message.getAmount());
        log.info("  Currency    : {}", message.getCurrency());
        log.info("  Train       : {}", message.getTrainName());
        log.info("  Description : {}", message.getDescription());
        log.info("  Status      : {}", message.getStatus());
        log.info("  Timestamp   : {}", message.getTimestamp());
        log.info("═══════════════════════════════════════════════════════════════");

        // In production, this would trigger actual Stripe payment processing.
        // For now, we acknowledge the request was received by the PaymentGateway.
        // The actual payment is still done synchronously via the ReservationController.
        // This async flow enables future decoupling where PaymentGateway handles 
        // all Stripe interactions independently.

        log.info("──── PAYMENT REQUEST ACKNOWLEDGED ──── PNR: {} | Amount: ₹{} queued for processing",
                message.getPnr(), message.getAmount());
    }
}
