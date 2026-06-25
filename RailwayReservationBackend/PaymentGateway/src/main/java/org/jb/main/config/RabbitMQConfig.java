package org.jb.main.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * RabbitMQ Configuration for PaymentGateway Service.
 * 
 * PaymentGateway acts as:
 * - CONSUMER: Receives payment processing requests (Flow B)
 * - PRODUCER: Sends payment status updates back (Flow C)
 */
@Configuration
public class RabbitMQConfig {

    // Flow B: Payment Processing (consume)
    @Value("${rabbitmq.exchange.payment}")
    private String paymentExchange;

    @Value("${rabbitmq.queue.payment.process}")
    private String paymentProcessQueue;

    @Value("${rabbitmq.routing-key.payment.process}")
    private String paymentProcessRoutingKey;

    // Flow C: Payment Status (produce)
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
    public TopicExchange paymentExchange() {
        return new TopicExchange(paymentExchange);
    }

    @Bean
    public TopicExchange paymentStatusExchange() {
        return new TopicExchange(paymentStatusExchange);
    }

    // ═══════════════════════════════════════════
    // QUEUES
    // ═══════════════════════════════════════════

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
    // MESSAGE CONVERTER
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
