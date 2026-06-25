package com.railway.TrainReservation.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.railway.TrainReservation.model.Reservation;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    
    List<Reservation> findByPnr(Long pnr);
    
    List<Reservation> findByUserEmail(String userEmail);
    
    Optional<Reservation> findById(Long id);
    
    List<Reservation> findByPaymentId(String paymentId);
    
    @Modifying
    @Transactional
    void deleteByPnr(Long pnr);
    
    List<Reservation> findByTrainId(String trainId);
    
    List<Reservation> findByStatus(Reservation.ReservationStatus status);
}

