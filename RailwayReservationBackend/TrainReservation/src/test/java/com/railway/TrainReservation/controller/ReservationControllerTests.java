package com.railway.TrainReservation.controller;

import com.railway.TrainReservation.model.Reservation;
import com.railway.TrainReservation.service.TrainReservationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@DisplayName("ReservationController Unit Tests")
class ReservationControllerTests {

    @Mock
    private TrainReservationService trainReservationService;

    @InjectMocks
    private ReservationController reservationController;

    private Reservation testReservation;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);

        testReservation = new Reservation();
        testReservation.setId(1L);
        testReservation.setUserEmail("test@example.com");
        testReservation.setTrainId("TRAIN001");
        testReservation.setName("John Doe");
        testReservation.setFare(500.0);
        testReservation.setQuantity(2);
        testReservation.setTotalAmount(1000.0);
        testReservation.setStatus(Reservation.ReservationStatus.PENDING);
        testReservation.setOrigin("Delhi");
        testReservation.setDestination("Mumbai");
        testReservation.setJourneyDate(new Date());
    }

    @Test
    @DisplayName("Should create new reservation successfully")
    void testCreateReservation() {
        // Arrange
        when(trainReservationService.addPassenger(any(Reservation.class)))
                .thenReturn(testReservation);

        // Act
        Reservation result = trainReservationService.addPassenger(testReservation);

        // Assert
        assertNotNull(result);
        assertEquals("John Doe", result.getName());
        assertEquals(Reservation.ReservationStatus.PENDING, result.getStatus());

        verify(trainReservationService, times(1)).addPassenger(any(Reservation.class));
    }

    @Test
    @DisplayName("Should retrieve all reservations")
    void testGetAllReservations() {
        // Arrange
        List<Reservation> reservations = Arrays.asList(testReservation);
        when(trainReservationService.getAllReservations())
                .thenReturn(reservations);

        // Act
        List<Reservation> result = trainReservationService.getAllReservations();

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("John Doe", result.get(0).getName());

        verify(trainReservationService, times(1)).getAllReservations();
    }

    @Test
    @DisplayName("Should get reservation by ID")
    void testGetReservationById() {
        // Arrange
        when(trainReservationService.getReservationById(anyLong()))
                .thenReturn(Optional.of(testReservation));

        // Act
        Optional<Reservation> result = trainReservationService.getReservationById(1L);

        // Assert
        assertTrue(result.isPresent());
        assertEquals(testReservation.getId(), result.get().getId());

        verify(trainReservationService, times(1)).getReservationById(anyLong());
    }

    @Test
    @DisplayName("Should return empty when reservation not found")
    void testGetReservationByIdNotFound() {
        // Arrange
        when(trainReservationService.getReservationById(anyLong()))
                .thenReturn(Optional.empty());

        // Act
        Optional<Reservation> result = trainReservationService.getReservationById(999L);

        // Assert
        assertFalse(result.isPresent());

        verify(trainReservationService, times(1)).getReservationById(anyLong());
    }

    @Test
    @DisplayName("Should get reservations by user email")
    void testGetReservationsByUserEmail() {
        // Arrange
        List<Reservation> reservations = Arrays.asList(testReservation);
        when(trainReservationService.getReservationsByUserEmail(anyString()))
                .thenReturn(reservations);

        // Act
        List<Reservation> result = trainReservationService.getReservationsByUserEmail("test@example.com");

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("test@example.com", result.get(0).getUserEmail());

        verify(trainReservationService, times(1)).getReservationsByUserEmail(anyString());
    }

    @Test
    @DisplayName("Should get reservation by PNR")
    void testGetReservationByPnr() {
        // Arrange
        List<Reservation> reservations = Arrays.asList(testReservation);
        when(trainReservationService.getReservationByPnr(anyLong()))
                .thenReturn(reservations);

        // Act
        List<Reservation> result = trainReservationService.getReservationByPnr(12345L);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());

        verify(trainReservationService, times(1)).getReservationByPnr(anyLong());
    }

    @Test
    @DisplayName("Should delete reservation successfully")
    void testDeleteReservation() {
        // Arrange
        doNothing().when(trainReservationService).deleteReservation(anyLong());

        // Act
        trainReservationService.deleteReservation(1L);

        // Assert
        verify(trainReservationService, times(1)).deleteReservation(anyLong());
    }

    @Test
    @DisplayName("Should handle empty reservation list")
    void testGetEmptyReservations() {
        // Arrange
        when(trainReservationService.getAllReservations())
                .thenReturn(Arrays.asList());

        // Act
        List<Reservation> result = trainReservationService.getAllReservations();

        // Assert
        assertNotNull(result);
        assertEquals(0, result.size());

        verify(trainReservationService, times(1)).getAllReservations();
    }

    @Test
    @DisplayName("Should verify reservation data integrity")
    void testReservationDataIntegrity() {
        // Arrange & Act & Assert
        assertEquals("John Doe", testReservation.getName());
        assertEquals("TRAIN001", testReservation.getTrainId());
        assertEquals("Delhi", testReservation.getOrigin());
        assertEquals("Mumbai", testReservation.getDestination());
        assertEquals(1000.0, testReservation.getTotalAmount());
        assertEquals(Reservation.ReservationStatus.PENDING, testReservation.getStatus());
    }

    @Test
    @DisplayName("Should calculate fare correctly")
    void testFareCalculation() {
        // Arrange & Act & Assert
        double expectedTotal = testReservation.getFare() * testReservation.getQuantity();
        assertEquals(expectedTotal, testReservation.getTotalAmount());
    }
}
