package com.railway.TrainReservation.dto;

import java.io.Serializable;
import java.util.Date;

/**
 * Message DTO for payment processing requests sent to PaymentGateway via RabbitMQ.
 * Used for Flow B: TrainReservation → PaymentGateway.
 */
public class PaymentRequestMessage implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long pnr;
    private String userEmail;
    private double amount;
    private String currency;
    private String description;
    private String trainName;
    private String status; // PENDING
    private Date timestamp;

    public PaymentRequestMessage() {
        this.timestamp = new Date();
        this.currency = "INR";
    }

    // Getters and Setters
    public Long getPnr() { return pnr; }
    public void setPnr(Long pnr) { this.pnr = pnr; }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }

    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getTrainName() { return trainName; }
    public void setTrainName(String trainName) { this.trainName = trainName; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Date getTimestamp() { return timestamp; }
    public void setTimestamp(Date timestamp) { this.timestamp = timestamp; }

    @Override
    public String toString() {
        return "PaymentRequestMessage{" +
                "pnr=" + pnr +
                ", userEmail='" + userEmail + '\'' +
                ", amount=" + amount +
                ", currency='" + currency + '\'' +
                ", status='" + status + '\'' +
                '}';
    }
}
