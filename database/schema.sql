-- ============================================================
-- SEAT BOOKING MANAGEMENT SYSTEM - DATABASE SCHEMA
-- MySQL 8.0+
-- ============================================================

CREATE DATABASE IF NOT EXISTS seat_booking_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE seat_booking_db;

-- ============================================================
-- BATCHES
-- ============================================================
CREATE TABLE IF NOT EXISTS batches (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL
);

-- ============================================================
-- SQUADS (5 per batch, 10 total)
-- ============================================================
CREATE TABLE IF NOT EXISTS squads (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  batch_id INT NOT NULL,
  FOREIGN KEY (batch_id) REFERENCES batches(id)
);

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  batch_id INT NOT NULL,
  squad_id INT NOT NULL,
  role ENUM('employee', 'admin') DEFAULT 'employee',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (batch_id) REFERENCES batches(id),
  FOREIGN KEY (squad_id) REFERENCES squads(id)
);

-- ============================================================
-- SEATS (auto-generated daily by scheduler)
-- ============================================================
CREATE TABLE IF NOT EXISTS seats (
  id INT PRIMARY KEY AUTO_INCREMENT,
  date DATE NOT NULL,
  type ENUM('reserved', 'buffer') NOT NULL,
  status ENUM('available', 'booked') DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_date (date),
  INDEX idx_date_type_status (date, type, status)
);

-- ============================================================
-- BOOKINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  seat_id INT NOT NULL,
  date DATE NOT NULL,
  status ENUM('active', 'cancelled') DEFAULT 'active',
  booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  cancelled_at TIMESTAMP NULL,
  UNIQUE KEY unique_user_date (user_id, date),
  UNIQUE KEY unique_seat_active (seat_id, status),
  INDEX idx_user_id (user_id),
  INDEX idx_date (date),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (seat_id) REFERENCES seats(id)
);
