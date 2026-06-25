package com.railway.TrainReservation.dto;

import com.railway.TrainReservation.model.Reservation;
import java.util.Date;

public class ReservationResponse {
    private Long id;
    private String name;
    private String sex;
    private int age;
    private String address;
    private String trainId;
    private String trainName;
    private String className;
    private int quantity;
    private String origin;
    private String destination;
    private Date journeyDate;
    private long pnr;
    private double fare;
    private double totalAmount;
    private String userEmail;
    private Reservation.ReservationStatus status;
    private String paymentId;
    private Date createdAt;
    private Date updatedAt;
    private String message;
    private boolean success;
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getSex() {
        return sex;
    }
    
    public void setSex(String sex) {
        this.sex = sex;
    }
    
    public int getAge() {
        return age;
    }
    
    public void setAge(int age) {
        this.age = age;
    }
    
    public String getAddress() {
        return address;
    }
    
    public void setAddress(String address) {
        this.address = address;
    }
    
    public String getTrainId() {
        return trainId;
    }
    
    public void setTrainId(String trainId) {
        this.trainId = trainId;
    }
    
    public String getTrainName() {
        return trainName;
    }
    
    public void setTrainName(String trainName) {
        this.trainName = trainName;
    }
    
    public String getClassName() {
        return className;
    }
    
    public void setClassName(String className) {
        this.className = className;
    }
    
    public int getQuantity() {
        return quantity;
    }
    
    public void setQuantity(int quantity) {
        this.quantity = quantity;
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
    
    public Date getJourneyDate() {
        return journeyDate;
    }
    
    public void setJourneyDate(Date journeyDate) {
        this.journeyDate = journeyDate;
    }
    
    public long getPnr() {
        return pnr;
    }
    
    public void setPnr(long pnr) {
        this.pnr = pnr;
    }
    
    public double getFare() {
        return fare;
    }
    
    public void setFare(double fare) {
        this.fare = fare;
    }
    
    public double getTotalAmount() {
        return totalAmount;
    }
    
    public void setTotalAmount(double totalAmount) {
        this.totalAmount = totalAmount;
    }
    
    public String getUserEmail() {
        return userEmail;
    }
    
    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }
    
    public Reservation.ReservationStatus getStatus() {
        return status;
    }
    
    public void setStatus(Reservation.ReservationStatus status) {
        this.status = status;
    }
    
    public String getPaymentId() {
        return paymentId;
    }
    
    public void setPaymentId(String paymentId) {
        this.paymentId = paymentId;
    }
    
    public Date getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(Date createdAt) {
        this.createdAt = createdAt;
    }
    
    public Date getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(Date updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public String getMessage() {
        return message;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    public boolean isSuccess() {
        return success;
    }
    
    public void setSuccess(boolean success) {
        this.success = success;
    }
    
    public static ReservationResponse success(Reservation reservation, String message) {
        ReservationResponse response = new ReservationResponse();
        response.setId(reservation.getId());
        response.setName(reservation.getName());
        response.setSex(reservation.getSex());
        response.setAge(reservation.getAge());
        response.setAddress(reservation.getAddress());
        response.setTrainId(reservation.getTrainId());
        response.setTrainName(reservation.getTrainName());
        response.setClassName(reservation.getClassName());
        response.setQuantity(reservation.getQuantity());
        response.setOrigin(reservation.getOrigin());
        response.setDestination(reservation.getDestination());
        response.setJourneyDate(reservation.getJourneyDate());
        response.setPnr(reservation.getPnr());
        response.setFare(reservation.getFare());
        response.setTotalAmount(reservation.getTotalAmount());
        response.setUserEmail(reservation.getUserEmail());
        response.setStatus(reservation.getStatus());
        response.setPaymentId(reservation.getPaymentId());
        response.setCreatedAt(reservation.getCreatedAt());
        response.setUpdatedAt(reservation.getUpdatedAt());
        response.setMessage(message);
        response.setSuccess(true);
        return response;
    }
    
    public static ReservationResponse error(String message) {
        ReservationResponse response = new ReservationResponse();
        response.setMessage(message);
        response.setSuccess(false);
        return response;
    }
}

