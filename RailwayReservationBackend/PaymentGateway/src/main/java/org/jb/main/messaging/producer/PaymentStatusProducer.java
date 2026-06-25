package org.jb.main.messaging.producer;

import org.jb.main.dto.PaymentStatusMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Date;

/**
 * RabbitMQ Producer for PaymentGateway.
 * 
 * Flow C: Publishes payment status updates (SUCCESS/FAILED) 
 * back to TrainReservation service for eventual consistency.
 */
@Service
public class PaymentStatusProducer {

    private static final Logger log = LoggerFactory.getLogger(PaymentStatusProducer.class);

    @Autowired
    private RabbitTemplate rabbitTemplate;

    @Value("${rabbitmq.exchange.payment.status}")
    private String paymentStatusExchange;

    @Value("${rabbitmq.routing-key.payment.status}")
    private String paymentStatusRoutingKey;

    /**
     * Publish payment SUCCESS status to TrainReservation.
     */
    public void publishPaymentSuccess(Long pnr, String chargeId, String userEmail, double amount) {
        try {
            PaymentStatusMessage message = new PaymentStatusMessage();
            message.setPnr(pnr);
            message.setChargeId(chargeId);
            message.setStatus("SUCCESS");
            message.setUserEmail(userEmail);
            message.setAmount(amount);
            message.setTimestamp(new Date());

            rabbitTemplate.convertAndSend(paymentStatusExchange, paymentStatusRoutingKey, message);
            log.info("──── RABBITMQ PUBLISHED ──── Payment SUCCESS status for PNR: {} | ChargeId: {} to exchange: {}",
                    pnr, chargeId, paymentStatusExchange);
        } catch (Exception e) {
            log.error("──── RABBITMQ ERROR ──── Failed to publish payment success for PNR: {}: {}",
                    pnr, e.getMessage());
        }
    }

    /**
     * Publish payment FAILED status to TrainReservation.
     */
    public void publishPaymentFailure(Long pnr, String userEmail, double amount, String reason) {
        try {
            PaymentStatusMessage message = new PaymentStatusMessage();
            message.setPnr(pnr);
            message.setStatus("FAILED");
            message.setUserEmail(userEmail);
            message.setAmount(amount);
            message.setFailureReason(reason);
            message.setTimestamp(new Date());

            rabbitTemplate.convertAndSend(paymentStatusExchange, paymentStatusRoutingKey, message);
            log.info("──── RABBITMQ PUBLISHED ──── Payment FAILED status for PNR: {} | Reason: {} to exchange: {}",
                    pnr, reason, paymentStatusExchange);
        } catch (Exception e) {
            log.error("──── RABBITMQ ERROR ──── Failed to publish payment failure for PNR: {}: {}",
                    pnr, e.getMessage());
        }
    }
}
