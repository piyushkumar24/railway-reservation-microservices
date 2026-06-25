package com.railway.userservice.dto;

import java.io.Serializable;
import java.util.Date;

/**
 * Message DTO for reservation events received from RabbitMQ.
 * Mirrors the DTO published by TrainReservation service.
 */
public class ReservationEventMessage implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long pnr;
    private String userEmail;
    private String passengerName;
    private String trainId;
    private String trainName;
    private String origin;
    private String destination;
    private Date journeyDate;
    private double totalAmount;
    private String status;
    private String paymentId;
    private String eventType;
    private Date timestamp;

    public ReservationEventMessage() {}

    // Getters and Setters
    public Long getPnr() { return pnr; }
    public void setPnr(Long pnr) { this.pnr = pnr; }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }

    public String getPassengerName() { return passengerName; }
    public void setPassengerName(String passengerName) { this.passengerName = passengerName; }

    public String getTrainId() { return trainId; }
    public void setTrainId(String trainId) { this.trainId = trainId; }

    public String getTrainName() { return trainName; }
    public void setTrainName(String trainName) { this.trainName = trainName; }

    public String getOrigin() { return origin; }
    public void setOrigin(String origin) { this.origin = origin; }

    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }

    public Date getJourneyDate() { return journeyDate; }
    public void setJourneyDate(Date journeyDate) { this.journeyDate = journeyDate; }

    public double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(double totalAmount) { this.totalAmount = totalAmount; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPaymentId() { return paymentId; }
    public void setPaymentId(String paymentId) { this.paymentId = paymentId; }

    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }

    public Date getTimestamp() { return timestamp; }
    public void setTimestamp(Date timestamp) { this.timestamp = timestamp; }

    @Override
    public String toString() {
        return "ReservationEventMessage{pnr=" + pnr + ", userEmail='" + userEmail +
                "', trainName='" + trainName + "', eventType='" + eventType + "', totalAmount=" + totalAmount + "}";
    }
}
