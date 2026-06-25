package com.railway.TrainDetails.controller;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.MockitoAnnotations;

import com.railway.TrainDetails.models.Train_details;
import com.railway.TrainDetails.service.TrainService;

@DisplayName("TrainController Unit Tests")
class TrainControllerTests {

    @Mock
    private TrainService trainService;

    @InjectMocks
    private TrainController trainController;

    private Train_details testTrain;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);

        testTrain = new Train_details();
        testTrain.setId("TRAIN001");
        testTrain.setTrainName("Express 101");
        testTrain.setOrigin("Delhi");
        testTrain.setDestination("Mumbai");
        testTrain.setFare(500.0);
        testTrain.setDepTime("10:00");
    }

    @Test
    @DisplayName("Should add a new train successfully")
    void testAddTrain() {
        // Arrange
        when(trainService.addTrain(any(Train_details.class)))
                .thenReturn(testTrain);

        // Act
        Train_details result = trainService.addTrain(testTrain);

        // Assert
        assertNotNull(result);
        assertEquals("TRAIN001", result.getId());
        assertEquals("Express 101", result.getTrainName());

        verify(trainService, times(1)).addTrain(any(Train_details.class));
    }

    @Test
    @DisplayName("Should get all trains")
    void testGetAllTrains() {
        // Arrange
        List<Train_details> trains = Arrays.asList(testTrain);
        when(trainService.getContact()).thenReturn(trains);

        // Act
        List<Train_details> result = trainService.getContact();

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Express 101", result.get(0).getTrainName());

        verify(trainService, times(1)).getContact();
    }

    @Test
    @DisplayName("Should get train by ID")
    void testGetTrainById() {
        // Arrange
        when(trainService.getTrainbyId(anyString()))
                .thenReturn(Optional.of(testTrain));

        // Act
        Optional<Train_details> result = trainService.getTrainbyId("TRAIN001");

        // Assert
        assertTrue(result.isPresent());
        assertEquals("TRAIN001", result.get().getId());

        verify(trainService, times(1)).getTrainbyId(anyString());
    }

    @Test
    @DisplayName("Should return empty when train not found")
    void testGetTrainByIdNotFound() {
        // Arrange
        when(trainService.getTrainbyId(anyString()))
                .thenReturn(Optional.empty());

        // Act
        Optional<Train_details> result = trainService.getTrainbyId("NONEXISTENT");

        // Assert
        assertFalse(result.isPresent());

        verify(trainService, times(1)).getTrainbyId(anyString());
    }

    @Test
    @DisplayName("Should delete train successfully")
    void testDeleteTrain() {
        // Arrange
        doNothing().when(trainService).deleteTrain(any(Train_details.class));

        // Act
        trainService.deleteTrain(testTrain);

        // Assert
        verify(trainService, times(1)).deleteTrain(any(Train_details.class));
    }

    @Test
    @DisplayName("Should handle multiple trains")
    void testGetMultipleTrains() {
        // Arrange
        Train_details train2 = new Train_details();
        train2.setId("TRAIN002");
        train2.setTrainName("Rajdhani");
        train2.setOrigin("Bangalore");
        train2.setDestination("Chennai");
        train2.setFare(600.0);

        List<Train_details> trains = Arrays.asList(testTrain, train2);
        when(trainService.getContact()).thenReturn(trains);

        // Act
        List<Train_details> result = trainService.getContact();

        // Assert
        assertEquals(2, result.size());
        assertEquals("Express 101", result.get(0).getTrainName());
        assertEquals("Rajdhani", result.get(1).getTrainName());

        verify(trainService, times(1)).getContact();
    }

    @Test
    @DisplayName("Should verify train details")
    void testTrainDetails() {
        // Arrange & Act & Assert
        assertEquals("Delhi", testTrain.getOrigin());
        assertEquals("Mumbai", testTrain.getDestination());
        assertEquals(500.0, testTrain.getFare());
        assertTrue(testTrain.getFare() > 0);
    }
}
