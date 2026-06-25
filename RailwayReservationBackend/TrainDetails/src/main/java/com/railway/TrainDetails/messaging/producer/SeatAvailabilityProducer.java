package com.railway.TrainDetails.messaging.producer;

import com.railway.TrainDetails.dto.SeatAvailabilityMessage;
import com.railway.TrainDetails.models.Train_details;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Date;

/**
 * RabbitMQ Producer for TrainDetails Service.
 * 
 * Broadcasts seat availability updates when train data is modified.
 * Consumers can use these events for:
 * - Real-time seat availability dashboards
 * - Alerting users when seats become available
 * - Syncing data across services
 */
@Service
public class SeatAvailabilityProducer {

    private static final Logger log = LoggerFactory.getLogger(SeatAvailabilityProducer.class);

    @Autowired
    private RabbitTemplate rabbitTemplate;

    @Value("${rabbitmq.exchange.seat}")
    private String seatExchange;

    @Value("${rabbitmq.routing-key.seat}")
    private String seatRoutingKey;

    /**
     * Publish seat availability update when a train is added or updated.
     */
    public void publishSeatUpdate(Train_details train, String eventType) {
        try {
            SeatAvailabilityMessage message = new SeatAvailabilityMessage();
            message.setTrainId(train.getId());
            message.setTrainName(train.getTrainName());
            message.setOrigin(train.getOrigin());
            message.setDestination(train.getDestination());
            message.setFare(train.getFare());
            message.setEventType(eventType);
            message.setTimestamp(new Date());

            rabbitTemplate.convertAndSend(seatExchange, seatRoutingKey, message);
            log.info("──── RABBITMQ PUBLISHED ──── Seat availability {} for Train: {} ({}) to exchange: {}",
                    eventType, train.getTrainName(), train.getId(), seatExchange);
        } catch (Exception e) {
            log.error("──── RABBITMQ ERROR ──── Failed to publish seat update for Train {}: {}",
                    train.getId(), e.getMessage());
        }
    }
}
