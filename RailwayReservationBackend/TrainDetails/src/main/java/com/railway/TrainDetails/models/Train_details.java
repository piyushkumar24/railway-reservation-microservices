package com.railway.TrainDetails.models;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.Table;

@Entity
@Table(name = "train_details")
public class Train_details {

	@Id
	@Column(name = "id")
	private String id;
	
	@Column(name = "train_name")
	private String trainName;
	
	@Column(name = "dep_time")
	private String depTime;
	
	@Column(name = "origin")
	private String origin;
	
	@Column(name = "destination")
	private String destination;
	
	@Column(name = "fare")
	private double fare;
	
	
	public Train_details() {	
	}

	public Train_details(String id, String trainName, String depTime, String origin, String destination, double fare) {
		this.id = id;
		this.trainName = trainName;
		this.depTime = depTime;
		this.origin = origin;
		this.destination = destination;
		this.fare = fare;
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

	@Override 
	public String toString() {
		return "Train Name =" + trainName + " depTime =" + depTime + " Origin =" + origin + " Destination =" + destination + " fare =" + fare;
	}
}

