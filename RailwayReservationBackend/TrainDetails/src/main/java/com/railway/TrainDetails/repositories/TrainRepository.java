package com.railway.TrainDetails.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.railway.TrainDetails.models.Train_details;

@Repository
public interface TrainRepository extends JpaRepository<Train_details, String>{

	@Query("SELECT t FROM Train_details t WHERE t.origin = ?1 AND t.destination = ?2")
	List<Train_details> findBySort(String origin, String destination);

}

