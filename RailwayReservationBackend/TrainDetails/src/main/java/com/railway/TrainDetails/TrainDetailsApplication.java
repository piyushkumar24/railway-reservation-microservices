package com.railway.TrainDetails;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.EnableEurekaClient;

import com.railway.TrainDetails.models.Train_details;
import com.railway.TrainDetails.repositories.TrainRepository;

@SpringBootApplication
@EnableEurekaClient
public class TrainDetailsApplication implements CommandLineRunner {

	private final TrainRepository trainRepository;

	@Autowired
	public TrainDetailsApplication(TrainRepository trainRepository) {
		this.trainRepository = trainRepository;
	}

	public static void main(String[] args) {
		SpringApplication.run(TrainDetailsApplication.class, args);
	}

	@Override
	public void run(String... args) throws Exception {
		if (trainRepository.findAll().isEmpty()) {

			System.out.println("Seeding initial train data...");
		 trainRepository.save(new Train_details("TR001", "MUMBAI EXPRESS", "17:30", "MUMBAI CANTT", "DELHI", 500));
		 trainRepository.save(new Train_details("TR002", "INDIAN EXPRESS", "14:30", "MUMBAI", "PUNE", 250));
		 trainRepository.save(new Train_details("TR003", "SUPER EXPRESS", "10:00", "MUMBAI CANTT", "HYDERABAD", 300));
		 trainRepository.save(new Train_details("TR004", "BENGALURU EXPRESS", "10:00", "MUMBAI CANTT", "BENGALURU", 800));
		 System.out.println("Initial train data seeded successfully!");

		} else {
			System.out.println("Train data already exists in database.");
		}

		System.out.println("Listing all trains:");
		for (Train_details train_details : trainRepository.findAll()) {
			System.out.println(train_details);
		}
	}

}

