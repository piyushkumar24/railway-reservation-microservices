package org.jb.main.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.jb.main.model.Payment;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    
    Optional<Payment> findByChargeId(String chargeId);
    
    List<Payment> findByPnr(Long pnr);
    
    List<Payment> findByUserEmail(String userEmail);
    
    List<Payment> findByStripeEmail(String stripeEmail);
    
    List<Payment> findByStatus(Payment.PaymentStatus status);
}

