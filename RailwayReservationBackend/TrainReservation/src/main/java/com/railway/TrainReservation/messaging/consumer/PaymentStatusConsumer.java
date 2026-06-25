package com.railway.TrainReservation.messaging.consumer;

import com.railway.TrainReservation.dto.PaymentStatusMessage;
import com.railway.TrainReservation.model.Reservation;
import com.railway.TrainReservation.repository.ReservationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * RabbitMQ Consumer for TrainReservation Service.
 * 
 * Flow C: Listens for payment status updates from PaymentGateway.
 * When a payment succeeds or fails, this consumer updates the reservation
 * status asynchronously — ensuring eventual consistency.
 */
@Service
public class PaymentStatusConsumer {

    private static final Logger log = LoggerFactory.getLogger(PaymentStatusConsumer.class);

    @Autowired
    private ReservationRepository reservationRepository;

    /**
     * Listens for payment status updates from PaymentGateway.
     * Updates the reservation status based on payment outcome.
     */
    @RabbitListener(queues = "${rabbitmq.queue.payment.status}")
    @Transactional
    public void handlePaymentStatusUpdate(PaymentStatusMessage message) {
        log.info("──── RABBITMQ RECEIVED ──── Payment status update: {} for PNR: {} | ChargeId: {}",
                message.getStatus(), message.getPnr(), message.getChargeId());

        try {
            List<Reservation> reservations = reservationRepository.findByPnr(message.getPnr());

            if (reservations.isEmpty()) {
                log.warn("──── RABBITMQ WARN ──── No reservation found for PNR: {}", message.getPnr());
                return;
            }

            Reservation reservation = reservations.get(0);

            if ("SUCCESS".equals(message.getStatus())) {
                reservation.setStatus(Reservation.ReservationStatus.PAID);
                reservation.setPaymentId(message.getChargeId());
                reservationRepository.save(reservation);
                log.info("──── RESERVATION UPDATED ──── PNR: {} marked as PAID via async message | ChargeId: {}",
                        message.getPnr(), message.getChargeId());

            } else if ("FAILED".equals(message.getStatus())) {
                reservation.setStatus(Reservation.ReservationStatus.FAILED);
                reservationRepository.save(reservation);
                log.warn("──── RESERVATION UPDATED ──── PNR: {} marked as FAILED via async message | Reason: {}",
                        message.getPnr(), message.getFailureReason());
            }

        } catch (Exception e) {
            log.error("──── RABBITMQ ERROR ──── Failed to process payment status for PNR: {}: {}",
                    message.getPnr(), e.getMessage(), e);
        }
    }
}
