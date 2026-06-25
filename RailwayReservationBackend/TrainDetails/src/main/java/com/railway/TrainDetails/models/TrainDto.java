package com.railway.TrainDetails.models;

public class TrainDto {
    
    private String id;
    private String trainName;
    private String depTime;
    private String origin;
    private String destination;
    private double fare;
    
    public TrainDto() {
    }
    
    public TrainDto(String id, String trainName, String depTime, String origin, String destination, double fare) {
        this.id = id;
        this.trainName = trainName;
        this.depTime = depTime;
        this.origin = origin;
        this.destination = destination;
        this.fare = fare;
    }
    
    // Convert from Train_details entity
    public static TrainDto fromEntity(Train_details train) {
        if (train == null) return null;
        return new TrainDto(
            train.getId(),
            train.getTrainName(),
            train.getDepTime(),
            train.getOrigin(),
            train.getDestination(),
            train.getFare()
        );
    }
    
    public String getId() {
        return id;
    }
    
    public void setId(String id) {
        this.id = id;
    }
    
    public String getTrainName() {
        return trainName;
    }
    
    public void setTrainName(String trainName) {
        this.trainName = trainName;
    }
    
    public String getDepTime() {
        return depTime;
    }
    
    public void setDepTime(String depTime) {
        this.depTime = depTime;
    }
    
    public String getOrigin() {
        return origin;
    }
    
    public void setOrigin(String origin) {
        this.origin = origin;
    }
    
    public String getDestination() {
        return destination;
    }
    
    public void setDestination(String destination) {
        this.destination = destination;
    }
    
    public double getFare() {
        return fare;
    }
    
    public void setFare(double fare) {
        this.fare = fare;
    }
}

