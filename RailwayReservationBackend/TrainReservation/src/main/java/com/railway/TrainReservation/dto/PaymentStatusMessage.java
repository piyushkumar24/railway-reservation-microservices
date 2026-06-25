package com.railway.TrainReservation.dto;

import java.io.Serializable;
import java.util.Date;

/**
 * Message DTO for payment status updates received from PaymentGateway via RabbitMQ.
 * Used for Flow C: PaymentGateway → TrainReservation.
 */
public class PaymentStatusMessage implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long pnr;
    private String chargeId;
    private String status; // SUCCESS, FAILED
    private String userEmail;
    private double amount;
    private String failureReason;
    private Date timestamp;

    public PaymentStatusMessage() {
        this.timestamp = new Date();
    }

    // Getters and Setters
    public Long getPnr() { return pnr; }
    public void setPnr(Long pnr) { this.pnr = pnr; }

    public String getChargeId() { return chargeId; }
    public void setChargeId(String chargeId) { this.chargeId = chargeId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }

    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }

    public String getFailureReason() { return failureReason; }
    public void setFailureReason(String failureReason) { this.failureReason = failureReason; }

    public Date getTimestamp() { return timestamp; }
    public void setTimestamp(Date timestamp) { this.timestamp = timestamp; }

    @Override
    public String toString() {
        return "PaymentStatusMessage{" +
                "pnr=" + pnr +
                ", chargeId='" + chargeId + '\'' +
                ", status='" + status + '\'' +
                ", amount=" + amount +
                '}';
    }
}
