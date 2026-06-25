package com.railway.TrainReservation.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
public class StripeConfig {

    @Value("${stripe.publishable.key}")
    private String publishableKey;

    public String getPublishableKey() {
        return publishableKey;
    }
}

