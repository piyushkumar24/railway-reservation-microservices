package com.railway.TrainDetails.controller;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.railway.TrainDetails.models.TrainDto;
import com.railway.TrainDetails.models.Train_details;
import com.railway.TrainDetails.repositories.TrainRepository;

@RestController
@CrossOrigin("http://localhost:3000") 
@RequestMapping("/search")
public class TrainController {

    private TrainRepository trainRepository;

    @Autowired
    public TrainController(TrainRepository trainRepository) {
        this.trainRepository = trainRepository;
    }

    @PostMapping("/addTrain")
    public String saveTrain(@RequestBody Train_details id) {
        trainRepository.save(id);
        return "Added train with id :  " + id.getId();
    }

    @GetMapping("{id}")
    public Optional<Train_details> getTrain(@PathVariable String id) {
        return trainRepository.findById(id);
    }
    
    /**
     * Get train by ID as DTO for Feign client consumption
     */
    @GetMapping("/train/{id}")
    public org.springframework.http.ResponseEntity<TrainDto> getTrainAsDto(@PathVariable String id) {
        Optional<Train_details> train = trainRepository.findById(id);
        if (train.isPresent()) {
            return org.springframework.http.ResponseEntity.ok(TrainDto.fromEntity(train.get()));
        }
        return org.springframework.http.ResponseEntity.notFound().build();
    }

    @DeleteMapping("/delete/{id}")
    public String deleteTrain(@PathVariable String id) {
        trainRepository.deleteById(id);
        return "Train deleted with id : " + id;
    }

    @PutMapping("/update/{id}")
    public Train_details updateTrain(@PathVariable("id") String id, @RequestBody Train_details t) {
        t.setId(id);
        trainRepository.save(t);
        return t;
    }
}
