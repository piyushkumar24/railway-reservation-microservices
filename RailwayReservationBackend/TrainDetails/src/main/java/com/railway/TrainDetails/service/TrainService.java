package com.railway.TrainDetails.service;

import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.railway.TrainDetails.messaging.producer.SeatAvailabilityProducer;
import com.railway.TrainDetails.models.Train_details;
import com.railway.TrainDetails.repositories.TrainRepository;

@Service
public class TrainService {

	private static final Logger log = LoggerFactory.getLogger(TrainService.class);

	@Autowired
	private TrainRepository trainRepository;

	@Autowired
	private SeatAvailabilityProducer seatAvailabilityProducer;

	public Train_details addTrain(Train_details train) {
		Train_details saved = trainRepository.save(train);
		
		// ── RabbitMQ: Broadcast seat availability for newly added train ──
		seatAvailabilityProducer.publishSeatUpdate(saved, "ADDED");
		log.info("Train added and seat availability broadcast: {} ({})", saved.getTrainName(), saved.getId());
		
		return saved;
	}

	public List<Train_details> getContact() {
		List<Train_details> train = trainRepository.findAll();
		System.out.println("Getting data from DB : " + train);
		return train;
	}

	public Optional<Train_details> getTrainbyId(String id) {
		return trainRepository.findById(id);
	}

	public void deleteTrain(Train_details train) {
		// ── RabbitMQ: Broadcast seat removal ──
		seatAvailabilityProducer.publishSeatUpdate(train, "REMOVED");
		
		trainRepository.delete(train);
		log.info("Train deleted and seat availability broadcast: {} ({})", train.getTrainName(), train.getId());
	}
}