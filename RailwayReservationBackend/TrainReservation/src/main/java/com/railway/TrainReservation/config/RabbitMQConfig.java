package com.railway.TrainReservation.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * RabbitMQ Configuration for TrainReservation Service.
 * 
 * Declares all exchanges, queues, and bindings for:
 * - Flow A: Booking/Payment notifications → UserService
 * - Flow B: Payment processing requests → PaymentGateway
 * - Flow C: Payment status updates ← PaymentGateway
 */
@Configuration
public class RabbitMQConfig {

    // ── Flow A: Reservation Notification Exchange ──
    @Value("${rabbitmq.exchange.reservation}")
    private String reservationExchange;

    @Value("${rabbitmq.queue.booking.notification}")
    private String bookingNotificationQueue;

    @Value("${rabbitmq.queue.payment.notification}")
    private String paymentNotificationQueue;

    @Value("${rabbitmq.routing-key.booked}")
    private String bookedRoutingKey;

    @Value("${rabbitmq.routing-key.paid}")
    private String paidRoutingKey;

    // ── Flow B: Payment Processing Exchange ──
    @Value("${rabbitmq.exchange.payment}")
    private String paymentExchange;

    @Value("${rabbitmq.queue.payment.process}")
    private String paymentProcessQueue;

    @Value("${rabbitmq.routing-key.payment.process}")
    private String paymentProcessRoutingKey;

    // ── Flow C: Payment Status Exchange ──
    @Value("${rabbitmq.exchange.payment.status}")
    private String paymentStatusExchange;

    @Value("${rabbitmq.queue.payment.status}")
    private String paymentStatusQueue;

    @Value("${rabbitmq.routing-key.payment.status}")
    private String paymentStatusRoutingKey;

    // ═══════════════════════════════════════════
    // EXCHANGES
    // ═══════════════════════════════════════════

    @Bean
    public TopicExchange reservationExchange() {
        return new TopicExchange(reservationExchange);
    }

    @Bean
    public TopicExchange paymentExchange() {
        return new TopicExchange(paymentExchange);
    }

    @Bean
    public TopicExchange paymentStatusExchange() {
        return new TopicExchange(paymentStatusExchange);
    }

    // ═══════════════════════════════════════════
    // QUEUES (durable = true for message persistence)
    // ═══════════════════════════════════════════

    @Bean
    public Queue bookingNotificationQueue() {
        return QueueBuilder.durable(bookingNotificationQueue).build();
    }

    @Bean
    public Queue paymentNotificationQueue() {
        return QueueBuilder.durable(paymentNotificationQueue).build();
    }

    @Bean
    public Queue paymentProcessQueue() {
        return QueueBuilder.durable(paymentProcessQueue).build();
    }

    @Bean
    public Queue paymentStatusQueue() {
        return QueueBuilder.durable(paymentStatusQueue).build();
    }

    // ═══════════════════════════════════════════
    // BINDINGS
    // ═══════════════════════════════════════════

    @Bean
    public Binding bookingNotificationBinding() {
        return BindingBuilder.bind(bookingNotificationQueue())
                .to(reservationExchange())
                .with(bookedRoutingKey);
    }

    @Bean
    public Binding paymentNotificationBinding() {
        return BindingBuilder.bind(paymentNotificationQueue())
                .to(reservationExchange())
                .with(paidRoutingKey);
    }

    @Bean
    public Binding paymentProcessBinding() {
        return BindingBuilder.bind(paymentProcessQueue())
                .to(paymentExchange())
                .with(paymentProcessRoutingKey);
    }

    @Bean
    public Binding paymentStatusBinding() {
        return BindingBuilder.bind(paymentStatusQueue())
                .to(paymentStatusExchange())
                .with(paymentStatusRoutingKey);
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
