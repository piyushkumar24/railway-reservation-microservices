package com.railway.TrainDetails.dto;

import java.io.Serializable;
import java.util.Date;

/**
 * Message DTO for seat availability broadcasts via RabbitMQ.
 * Published when train seat data changes (add/update/delete train).
 */
public class SeatAvailabilityMessage implements Serializable {

    private static final long serialVersionUID = 1L;

    private String trainId;
    private String trainName;
    private String origin;
    private String destination;
    private int totalSeats;
    private int availableSeats;
    private String className;
    private double fare;
    private String eventType; // UPDATED, ADDED, REMOVED
    private Date timestamp;

    public SeatAvailabilityMessage() {
        this.timestamp = new Date();
    }

    // Getters and Setters
    public String getTrainId() { return trainId; }
    public void setTrainId(String trainId) { this.trainId = trainId; }

    public String getTrainName() { return trainName; }
    public void setTrainName(String trainName) { this.trainName = trainName; }

    public String getOrigin() { return origin; }
    public void setOrigin(String origin) { this.origin = origin; }

    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }

    public int getTotalSeats() { return totalSeats; }
    public void setTotalSeats(int totalSeats) { this.totalSeats = totalSeats; }

    public int getAvailableSeats() { return availableSeats; }
    public void setAvailableSeats(int availableSeats) { this.availableSeats = availableSeats; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public double getFare() { return fare; }
    public void setFare(double fare) { this.fare = fare; }

    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }

    public Date getTimestamp() { return timestamp; }
    public void setTimestamp(Date timestamp) { this.timestamp = timestamp; }

    @Override
    public String toString() {
        return "SeatAvailabilityMessage{trainId='" + trainId + "', trainName='" + trainName +
                "', availableSeats=" + availableSeats + ", eventType='" + eventType + "'}";
    }
}
