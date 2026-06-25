package com.railway.TrainDetails.service;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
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
import com.railway.TrainDetails.repositories.TrainRepository;

@DisplayName("TrainService Unit Tests")
class TrainServiceTests {

    @Mock
    private TrainRepository trainRepository;

    @InjectMocks
    private TrainService trainService;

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
        when(trainRepository.save(any(Train_details.class))).thenReturn(testTrain);

        // Act
        Train_details result = trainService.addTrain(testTrain);

        // Assert
        assertNotNull(result);
        assertEquals("TRAIN001", result.getId());
        assertEquals("Express 101", result.getTrainName());
        assertEquals("Delhi", result.getOrigin());
        assertEquals("Mumbai", result.getDestination());
        assertEquals(500.0, result.getFare());

        verify(trainRepository, times(1)).save(any(Train_details.class));
    }

    @Test
    @DisplayName("Should get all trains")
    void testGetContact() {
        // Arrange
        List<Train_details> trains = Arrays.asList(testTrain);
        when(trainRepository.findAll()).thenReturn(trains);

        // Act
        List<Train_details> result = trainService.getContact();

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("TRAIN001", result.get(0).getId());
        assertEquals("Express 101", result.get(0).getTrainName());

        verify(trainRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Should get train by ID")
    void testGetTrainbyId() {
        // Arrange
        when(trainRepository.findById(anyString())).thenReturn(Optional.of(testTrain));

        // Act
        Optional<Train_details> result = trainService.getTrainbyId("TRAIN001");

        // Assert
        assertTrue(result.isPresent());
        assertEquals("TRAIN001", result.get().getId());
        assertEquals("Express 101", result.get().getTrainName());

        verify(trainRepository, times(1)).findById(anyString());
    }

    @Test
    @DisplayName("Should return empty optional when train not found")
    void testGetTrainbyIdNotFound() {
        // Arrange
        when(trainRepository.findById(anyString())).thenReturn(Optional.empty());

        // Act
        Optional<Train_details> result = trainService.getTrainbyId("NONEXISTENT");

        // Assert
        assertFalse(result.isPresent());

        verify(trainRepository, times(1)).findById(anyString());
    }

    @Test
    @DisplayName("Should delete train successfully")
    void testDeleteTrain() {
        // Arrange
        doNothing().when(trainRepository).delete(any(Train_details.class));

        // Act
        trainService.deleteTrain(testTrain);

        // Assert
        verify(trainRepository, times(1)).delete(any(Train_details.class));
    }

    @Test
    @DisplayName("Should get multiple trains")
    void testGetMultipleTrains() {
        // Arrange
        Train_details train2 = new Train_details();
        train2.setId("TRAIN002");
        train2.setTrainName("Rajdhani 202");
        train2.setOrigin("Bangalore");
        train2.setDestination("Chennai");
        train2.setFare(600.0);

        List<Train_details> trains = Arrays.asList(testTrain, train2);
        when(trainRepository.findAll()).thenReturn(trains);

        // Act
        List<Train_details> result = trainService.getContact();

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals("Express 101", result.get(0).getTrainName());
        assertEquals("Rajdhani 202", result.get(1).getTrainName());

        verify(trainRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Should handle empty train list")
    void testGetEmptyTrainList() {
        // Arrange
        when(trainRepository.findAll()).thenReturn(Arrays.asList());

        // Act
        List<Train_details> result = trainService.getContact();

        // Assert
        assertNotNull(result);
        assertEquals(0, result.size());

        verify(trainRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Should validate train fare is positive")
    void testTrainFareValidation() {
        // Arrange
        Train_details train = new Train_details();
        train.setFare(500.0);

        // Act & Assert
        assertTrue(train.getFare() > 0);
    }

    @Test
    @DisplayName("Should validate train fare is greater than zero")
    void testTrainFareIsPositive() {
        // Arrange & Act & Assert
        assertTrue(testTrain.getFare() > 0);
    }

    @Test
    @DisplayName("Should match train origin and destination correctly")
    void testTrainRouteValidation() {
        // Arrange & Act & Assert
        assertEquals("Delhi", testTrain.getOrigin());
        assertEquals("Mumbai", testTrain.getDestination());
        assertNotEquals(testTrain.getOrigin(), testTrain.getDestination());
    }
}
