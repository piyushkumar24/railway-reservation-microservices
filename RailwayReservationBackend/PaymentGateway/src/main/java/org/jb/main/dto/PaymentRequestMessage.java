package org.jb.main.dto;

import java.io.Serializable;
import java.util.Date;

/**
 * Message DTO for payment processing requests received via RabbitMQ.
 * Mirrors the DTO published by TrainReservation service.
 */
public class PaymentRequestMessage implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long pnr;
    private String userEmail;
    private double amount;
    private String currency;
    private String description;
    private String trainName;
    private String status;
    private Date timestamp;

    public PaymentRequestMessage() {}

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
        return "PaymentRequestMessage{pnr=" + pnr + ", amount=" + amount +
                ", currency='" + currency + "', userEmail='" + userEmail + "'}";
    }
}
