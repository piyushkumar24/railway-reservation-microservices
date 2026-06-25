-- Railway Reservation System Database Setup
-- Run this script in MySQL to create all required databases and tables

-- Create databases if they don't exist
CREATE DATABASE IF NOT EXISTS railway_userservice;
CREATE DATABASE IF NOT EXISTS railway_traindetails;
CREATE DATABASE IF NOT EXISTS railway_reservation;

-- Use each database and set up tables

-- 1. Users Service Database
USE railway_userservice;

-- Users table is created by JPA, but this is the expected structure:
-- The entity uses jakarta.persistence (JPA 3.0+), so tables will be auto-created

-- 2. Train Details Service Database
USE railway_traindetails;

-- Train Details table (created by JPA)
-- Expected columns: id, train_name, dep_time, origin, destination, fare

-- Insert sample train data
INSERT INTO train_details (id, train_name, dep_time, origin, destination, fare) VALUES 
('TR001', 'Rajdhani Express', '08:00', 'Delhi', 'Mumbai', 1500.00),
('TR002', 'Shatabdi Express', '09:30', 'Delhi', 'Agra', 800.00),
('TR003', 'Duronto Express', '22:00', 'Kolkata', 'Chennai', 1800.00),
('TR004', 'Garib Rath', '06:00', 'Mumbai', 'Delhi', 750.00),
('TR005', 'Jan Shatabdi', '14:00', 'Bangalore', 'Mysore', 400.00);

-- 3. Train Reservation Service Database
USE railway_reservation;

-- Reservations table (created by JPA)
-- Expected columns: id, name, sex, age, address, train_id, train_name, class_name, 
-- quantity, origin, destination, journey_date, pnr, fare, total_amount, 
-- user_email, status, payment_id, created_at, updated_at

-- Show databases
SHOW DATABASES;

-- Show tables in each database
-- USE railway_userservice; SHOW TABLES;
-- USE railway_traindetails; SHOW TABLES;
-- USE railway_reservation; SHOW TABLES;

