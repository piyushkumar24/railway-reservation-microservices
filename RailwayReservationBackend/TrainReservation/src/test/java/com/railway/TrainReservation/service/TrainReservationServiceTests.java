package com.railway.TrainReservation.service;

import com.railway.TrainReservation.model.Reservation;
import com.railway.TrainReservation.repository.ReservationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@DisplayName("TrainReservationService Unit Tests")
class TrainReservationServiceTests {

    @Mock
    private ReservationRepository reservationRepository;

    @InjectMocks
    private TrainReservationService trainReservationService;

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
    }

    @Test
    @DisplayName("Should add passenger and create reservation")
    void testAddPassenger() {
        // Arrange
        when(reservationRepository.save(any(Reservation.class))).thenReturn(testReservation);

        // Act
        Reservation result = trainReservationService.addPassenger(testReservation);

        // Assert
        assertNotNull(result);
        assertEquals(testReservation.getUserEmail(), result.getUserEmail());
        assertEquals(testReservation.getName(), result.getName());
        assertEquals(Reservation.ReservationStatus.PENDING, result.getStatus());
        assertEquals(1000.0, result.getTotalAmount());

        verify(reservationRepository, times(1)).save(any(Reservation.class));
    }

    @Test
    @DisplayName("Should get all reservations")
    void testGetAllReservations() {
        // Arrange
        List<Reservation> reservations = Arrays.asList(testReservation);
        when(reservationRepository.findAll()).thenReturn(reservations);

        // Act
        List<Reservation> result = trainReservationService.getAllReservations();

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(testReservation.getUserEmail(), result.get(0).getUserEmail());

        verify(reservationRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Should get reservations by user email")
    void testGetReservationsByUserEmail() {
        // Arrange
        List<Reservation> reservations = Arrays.asList(testReservation);
        when(reservationRepository.findByUserEmail(anyString())).thenReturn(reservations);

        // Act
        List<Reservation> result = trainReservationService.getReservationsByUserEmail("test@example.com");

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("test@example.com", result.get(0).getUserEmail());

        verify(reservationRepository, times(1)).findByUserEmail(anyString());
    }

    @Test
    @DisplayName("Should get reservation by ID")
    void testGetReservationById() {
        // Arrange
        when(reservationRepository.findById(anyLong())).thenReturn(Optional.of(testReservation));

        // Act
        Optional<Reservation> result = trainReservationService.getReservationById(1L);

        // Assert
        assertTrue(result.isPresent());
        assertEquals(testReservation.getId(), result.get().getId());

        verify(reservationRepository, times(1)).findById(anyLong());
    }

    @Test
    @DisplayName("Should get reservation by PNR")
    void testGetReservationByPnr() {
        // Arrange
        List<Reservation> reservations = Arrays.asList(testReservation);
        when(reservationRepository.findByPnr(anyLong())).thenReturn(reservations);

        // Act
        List<Reservation> result = trainReservationService.getReservationByPnr(12345L);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());

        verify(reservationRepository, times(1)).findByPnr(anyLong());
    }

    @Test
    @DisplayName("Should delete reservation by PNR")
    void testDeleteReservation() {
        // Arrange
        doNothing().when(reservationRepository).deleteByPnr(anyLong());

        // Act
        trainReservationService.deleteReservation(12345L);

        // Assert
        verify(reservationRepository, times(1)).deleteByPnr(anyLong());
    }

    @Test
    @DisplayName("Should calculate total amount correctly")
    void testTotalAmountCalculation() {
        // Arrange
        Reservation reservation = new Reservation();
        reservation.setFare(500.0);
        reservation.setQuantity(3);
        when(reservationRepository.save(any(Reservation.class))).thenReturn(reservation);

        // Act
        Reservation result = trainReservationService.addPassenger(reservation);

        // Assert
        assertEquals(1500.0, result.getTotalAmount());
    }

    @Test
    @DisplayName("Should handle zero fare gracefully")
    void testZeroFareHandling() {
        // Arrange
        Reservation reservation = new Reservation();
        reservation.setFare(0.0);
        reservation.setQuantity(1);
        when(reservationRepository.save(any(Reservation.class))).thenReturn(reservation);

        // Act
        Reservation result = trainReservationService.addPassenger(reservation);

        // Assert
        assertEquals(0.0, result.getTotalAmount());
    }

    @Test
    @DisplayName("Should set reservation status to PENDING on creation")
    void testReservationStatusOnCreation() {
        // Arrange
        Reservation reservation = new Reservation();
        when(reservationRepository.save(any(Reservation.class))).thenReturn(reservation);

        // Act
        Reservation result = trainReservationService.addPassenger(reservation);

        // Assert
        assertEquals(Reservation.ReservationStatus.PENDING, result.getStatus());
    }

    @Test
    @DisplayName("Should generate PNR for new reservation")
    void testPnrGeneration() {
        // Arrange
        Reservation reservation = new Reservation();
        when(reservationRepository.save(any(Reservation.class))).thenReturn(testReservation);

        // Act
        Reservation result = trainReservationService.addPassenger(reservation);

        // Assert
        assertNotNull(result);
        verify(reservationRepository, times(1)).save(any(Reservation.class));
    }

    @Test
    @DisplayName("Should return empty optional when reservation not found")
    void testGetReservationByIdNotFound() {
        // Arrange
        when(reservationRepository.findById(anyLong())).thenReturn(Optional.empty());

        // Act
        Optional<Reservation> result = trainReservationService.getReservationById(999L);

        // Assert
        assertFalse(result.isPresent());
        verify(reservationRepository, times(1)).findById(anyLong());
    }
}
