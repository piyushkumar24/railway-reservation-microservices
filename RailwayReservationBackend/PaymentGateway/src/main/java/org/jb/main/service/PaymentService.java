package org.jb.main.service;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import javax.annotation.PostConstruct;

import org.jb.main.model.Payment;
import org.jb.main.model.PaymentRequest;
import org.jb.main.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.jb.main.messaging.producer.PaymentStatusProducer;

import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.Charge;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    @Value("${STRIPE_SECRET_KEY}")
    private String secretKey;
    
    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private PaymentStatusProducer paymentStatusProducer;
    
    @PostConstruct
    public void init() {
        Stripe.apiKey = secretKey;
    }
    
    @Transactional
    public Payment charge(PaymentRequest chargeRequest) throws StripeException {
        // Create initial payment record
        Payment payment = new Payment();
        payment.setAmount(chargeRequest.getAmount());
        payment.setCurrency(chargeRequest.getCurrency() != null ? chargeRequest.getCurrency().name() : "INR");
        payment.setDescription(chargeRequest.getDescription());
        payment.setStripeEmail(chargeRequest.getStripeEmail());
        payment.setStatus(Payment.PaymentStatus.PENDING);
        
        // Extract PNR from description if available
        if (chargeRequest.getDescription() != null && chargeRequest.getDescription().contains("PNR:")) {
            try {
                String pnrStr = chargeRequest.getDescription().split("PNR:")[1].trim();
                payment.setPnr(Long.parseLong(pnrStr));
            } catch (Exception e) {
                log.warn("Could not extract PNR from description: {}", chargeRequest.getDescription());
            }
        }
        
        // Save pending payment
        payment = paymentRepository.save(payment);
        
        try {
            // Process Stripe payment
            Map<String, Object> chargeParams = new HashMap<>();
            chargeParams.put("amount", chargeRequest.getAmount());
            chargeParams.put("currency", chargeRequest.getCurrency() != null ? 
                chargeRequest.getCurrency().name().toLowerCase() : "inr");
            chargeParams.put("source", chargeRequest.getToken().getId());
            chargeParams.put("description", chargeRequest.getDescription());
            
            Charge charge = Charge.create(chargeParams);
            
            // Update payment with Stripe charge ID
            payment.setChargeId(charge.getId());
            payment.setStatus(Payment.PaymentStatus.SUCCESS);
            payment = paymentRepository.save(payment);
            
            log.info("Payment successful: Charge ID = {}, Amount = {}", charge.getId(), chargeRequest.getAmount());
            
            // ── RabbitMQ Flow C: Publish payment SUCCESS status → TrainReservation ──
            if (payment.getPnr() != null) {
                paymentStatusProducer.publishPaymentSuccess(
                        payment.getPnr(), charge.getId(),
                        chargeRequest.getStripeEmail(), chargeRequest.getAmount());
            }
            
            return payment;
            
        } catch (StripeException e) {
            log.error("Stripe payment failed: {}", e.getMessage());
            payment.setStatus(Payment.PaymentStatus.FAILED);
            payment = paymentRepository.save(payment);
            
            // ── RabbitMQ Flow C: Publish payment FAILED status → TrainReservation ──
            if (payment.getPnr() != null) {
                paymentStatusProducer.publishPaymentFailure(
                        payment.getPnr(), chargeRequest.getStripeEmail(),
                        chargeRequest.getAmount(), e.getMessage());
            }
            
            throw e;
        }
    }
    
    public Optional<Payment> getPaymentById(Long id) {
        return paymentRepository.findById(id);
    }
    
    public Optional<Payment> getPaymentByChargeId(String chargeId) {
        return paymentRepository.findByChargeId(chargeId);
    }
    
    public Optional<Payment> getPaymentByPnr(Long pnr) {
        return paymentRepository.findByPnr(pnr).stream().findFirst();
    }
}

