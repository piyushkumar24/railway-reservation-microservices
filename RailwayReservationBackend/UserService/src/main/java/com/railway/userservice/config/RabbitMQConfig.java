package com.railway.userservice.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * RabbitMQ Configuration for UserService.
 * 
 * UserService is a CONSUMER — it listens to booking and payment
 * notification queues published by TrainReservation service.
 * 
 * IMPORTANT: Consumers MUST declare their own queues, exchanges, and bindings.
 * This ensures the infrastructure exists in RabbitMQ regardless of which
 * service starts first (producer or consumer). Both sides declaring the same
 * queue is idempotent — RabbitMQ simply ignores the duplicate declaration.
 */
@Configuration
public class RabbitMQConfig {

    // ── Exchange & Queue constants (must match TrainReservation producer) ──
    public static final String RESERVATION_EXCHANGE = "railway.reservation.exchange";
    public static final String BOOKING_NOTIFICATION_QUEUE = "reservation.booked.notification.queue";
    public static final String PAYMENT_NOTIFICATION_QUEUE = "reservation.paid.notification.queue";
    public static final String BOOKING_ROUTING_KEY = "reservation.booked";
    public static final String PAYMENT_ROUTING_KEY = "reservation.paid";

    // ═══════════════════════════════════════════
    // EXCHANGE
    // ═══════════════════════════════════════════

    @Bean
    public TopicExchange reservationExchange() {
        return new TopicExchange(RESERVATION_EXCHANGE);
    }

    // ═══════════════════════════════════════════
    // QUEUES (durable = survives broker restart)
    // ═══════════════════════════════════════════

    @Bean
    public Queue bookingNotificationQueue() {
        return QueueBuilder.durable(BOOKING_NOTIFICATION_QUEUE).build();
    }

    @Bean
    public Queue paymentNotificationQueue() {
        return QueueBuilder.durable(PAYMENT_NOTIFICATION_QUEUE).build();
    }

    // ═══════════════════════════════════════════
    // BINDINGS (connect queues to exchange)
    // ═══════════════════════════════════════════

    @Bean
    public Binding bookingNotificationBinding() {
        return BindingBuilder.bind(bookingNotificationQueue())
                .to(reservationExchange())
                .with(BOOKING_ROUTING_KEY);
    }

    @Bean
    public Binding paymentNotificationBinding() {
        return BindingBuilder.bind(paymentNotificationQueue())
                .to(reservationExchange())
                .with(PAYMENT_ROUTING_KEY);
    }

    // ═══════════════════════════════════════════
    // MESSAGE CONVERTER (JSON serialization)
    // ═══════════════════════════════════════════

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate rabbitTemplate = new RabbitTemplate(connectionFactory);
        rabbitTemplate.setMessageConverter(jsonMessageConverter());
        return rabbitTemplate;
    }
}
