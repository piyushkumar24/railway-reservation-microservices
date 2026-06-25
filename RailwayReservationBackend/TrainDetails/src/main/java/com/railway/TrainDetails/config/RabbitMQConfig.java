package com.railway.TrainDetails.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * RabbitMQ Configuration for TrainDetails Service.
 * 
 * TrainDetails acts as a PRODUCER for seat availability broadcasts.
 * When train data is updated, seat availability changes are published
 * to interested consumers (e.g., API Gateway, future notification service).
 */
@Configuration
public class RabbitMQConfig {

    @Value("${rabbitmq.exchange.seat}")
    private String seatExchange;

    @Value("${rabbitmq.queue.seat}")
    private String seatQueue;

    @Value("${rabbitmq.routing-key.seat}")
    private String seatRoutingKey;

    @Bean
    public TopicExchange seatExchange() {
        return new TopicExchange(seatExchange);
    }

    @Bean
    public Queue seatAvailabilityQueue() {
        return QueueBuilder.durable(seatQueue).build();
    }

    @Bean
    public Binding seatBinding() {
        return BindingBuilder.bind(seatAvailabilityQueue())
                .to(seatExchange())
                .with(seatRoutingKey);
    }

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
