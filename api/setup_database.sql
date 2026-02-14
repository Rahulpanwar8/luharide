-- Database setup script for LuhaRide application
-- Run this script as MySQL root user

-- Create database
CREATE DATABASE IF NOT EXISTS newlight_ride_app;
USE newlight_ride_app;

-- Create user with proper permissions
CREATE USER IF NOT EXISTS 'newlight_rahul_user'@'localhost' IDENTIFIED BY 'R@#ul1078';

-- Grant all privileges on the database
GRANT ALL PRIVILEGES ON newlight_ride_app.* TO 'newlight_rahul_user'@'localhost';

-- Flush privileges to ensure changes take effect
FLUSH PRIVILEGES;

-- Create rides table
CREATE TABLE IF NOT EXISTS rides (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    whatsapp_number VARCHAR(20),
    vehicle_number VARCHAR(50) NOT NULL,
    from_place VARCHAR(255) NOT NULL,
    to_place VARCHAR(255) NOT NULL,
    ride_date DATE NOT NULL,
    ride_time TIME NOT NULL,
    email VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_ride_date (ride_date),
    INDEX idx_created_at (created_at)
);

-- Create users table for login tracking
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);

-- Show tables to verify creation
SHOW TABLES;

-- Show user privileges
SHOW GRANTS FOR 'newlight_rahul_user'@'localhost';
