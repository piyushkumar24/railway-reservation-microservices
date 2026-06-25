package org.jb.main.controller;

import org.jb.main.model.Payment;
import org.jb.main.model.PaymentRequest;
import org.jb.main.service.PaymentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.stripe.exception.StripeException;

@RestController
@RequestMapping("/payment")
public class PaymentController {
	
    private static final Logger log = LoggerFactory.getLogger(PaymentController.class);
	
	@Autowired
	PaymentService service;

	@PostMapping
	public ResponseEntity<String> completePayment(@RequestBody PaymentRequest request) {
	    try {
	        // Check if user is authenticated
	        if (!isAuthenticated()) {
	            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
	                    .body("Please login to make payment");
	        }

            String currentUser = getCurrentUserEmail();
            request.setStripeEmail(currentUser);

            Payment payment = service.charge(request);
            
            if (payment.getStatus() == Payment.PaymentStatus.SUCCESS) {
                return ResponseEntity.ok(payment.getChargeId());
            } else {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Payment failed");
            }
	    } catch (StripeException e) {
	        log.error("Stripe error: {}", e.getMessage());
	        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
	                .body("Payment error: " + e.getMessage());
	    } catch (Exception e) {
	        log.error("Payment processing error: {}", e.getMessage());
	        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
	                .body("Payment processing failed: " + e.getMessage());
	    }
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<Payment> getPaymentById(@PathVariable Long id) {
	    return service.getPaymentById(id)
	            .map(ResponseEntity::ok)
	            .orElse(ResponseEntity.notFound().build());
	}
	
	@GetMapping("/charge/{chargeId}")
	public ResponseEntity<Payment> getPaymentByChargeId(@PathVariable String chargeId) {
	    return service.getPaymentByChargeId(chargeId)
	            .map(ResponseEntity::ok)
	            .orElse(ResponseEntity.notFound().build());
	}
	
	@GetMapping("/pnr/{pnr}")
	public ResponseEntity<Payment> getPaymentByPnr(@PathVariable Long pnr) {
	    return service.getPaymentByPnr(pnr)
	            .map(ResponseEntity::ok)
	            .orElse(ResponseEntity.notFound().build());
	}
	
	/**
     * Get the current logged-in user email from JWT token
     */
    private String getCurrentUserEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() != null) {
            return authentication.getPrincipal().toString();
        }
        return null;
    }

    /**
     * Check if user is authenticated
     */
    private boolean isAuthenticated() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null && authentication.getPrincipal() != null 
            && !"anonymousUser".equals(authentication.getPrincipal());
    }
	
	@ExceptionHandler
	public String handleError(StripeException ex) {
		return ex.getMessage();
	}
}

