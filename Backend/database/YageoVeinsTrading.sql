-- Yage-o Veins Trading Database Structure
-- Create database
CREATE DATABASE IF NOT EXISTS yageo_veins_trading CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE yageo_veins_trading;

-- Drop existing tables to ensure clean setup
DROP TABLE IF EXISTS training_schedule_bookings;
DROP TABLE IF EXISTS service_bookings;
DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS bookusnow_bookings;
DROP TABLE IF EXISTS training_schedules;
DROP TABLE IF EXISTS services;
DROP TABLE IF EXISTS training_venues;

-- Training Schedule Bookings table (from training page)
CREATE TABLE training_schedule_bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    training_venue VARCHAR(255) NOT NULL,
    training_date VARCHAR(100) NOT NULL,
    training_location VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    business_name VARCHAR(255),
    number_of_participants INT DEFAULT 1,
    special_requirements TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Service Bookings table (from services page)
CREATE TABLE service_bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    service_category VARCHAR(100) NOT NULL,
    selected_services TEXT NOT NULL,
    client_name VARCHAR(255) NOT NULL,
    client_email VARCHAR(255) NOT NULL,
    client_phone VARCHAR(50) NOT NULL,
    business_name VARCHAR(255),
    preferred_date DATE,
    additional_requirements TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Contact Messages table
CREATE TABLE contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    subject VARCHAR(255),
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Book Us Now table
CREATE TABLE bookusnow_bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    service_type VARCHAR(100) NOT NULL,
    client_name VARCHAR(255) NOT NULL,
    client_email VARCHAR(255) NOT NULL,
    client_phone VARCHAR(50) NOT NULL,
    business_name VARCHAR(255),
    preferred_date DATE,
    additional_details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Training Schedules table
CREATE TABLE training_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    venue VARCHAR(255) NOT NULL,
    date VARCHAR(100) NOT NULL,
    time VARCHAR(100) NOT NULL,
    slots INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Services table (FIXED: Added category column)
CREATE TABLE services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Training Venues table
CREATE TABLE training_venues (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    province VARCHAR(100) NOT NULL,
    capacity INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample services with category column
INSERT INTO services (name, category, description, price) VALUES
('IPA Registration', 'Core SME Services', 'Business registration with Investment Promotion Authority', 500.00),
('IRC Registration', 'Core SME Services', 'Tax registration with Internal Revenue Commission', 200.00),
('Business Plan Writing', 'Business Development', 'Professional business plan development', 1500.00),
('Import/Export Guidance', 'Business Development', 'Import and export documentation assistance', 800.00),
('Digital Marketing', 'Business Development', 'Online marketing and social media management', 1200.00),
('2-Day SME Workshop', 'Training Programs', 'Comprehensive business skills training', 300.00),
('Online Registration Tutorials', 'Training Programs', 'Step-by-step digital compliance guides', 150.00),
('Importing from China', 'Training Programs', 'China import process and requirements', 400.00),
('Loan Applications', 'Training Programs', 'SME loan application guidance', 250.00);

-- Insert sample training venues
INSERT INTO training_venues (name, location, province, capacity) VALUES
('Lamana Hotel', 'Port Moresby', 'National Capital District', 30),
('Lae International Hotel', 'Lae', 'Morobe', 25),
('Kainantu Lodge', 'Kainantu', 'Eastern Highlands', 20),
('Gazelle International Hotel', 'Kokopo', 'East New Britain', 25),
('Highlands Hotel', 'Mount Hagen', 'Western Highlands', 30),
('Madang Resort Hotel', 'Madang Town', 'Madang', 25),
('Alotau International Hotel', 'Alotau', 'Milne Bay', 20),
('Port Moresby Golf Club', 'Port Moresby', 'Central', 30),
('Kerema Guest House', 'Kerema', 'Gulf', 20),
('Popondetta Hotel', 'Popondetta', 'Oro', 25),
('Kundiawa Hotel', 'Kundiawa', 'Simbu', 25),
('Wabag Lodge', 'Wabag', 'Enga', 20);

-- Create indexes for better performance
CREATE INDEX idx_contact_email ON contact_messages(email);
CREATE INDEX idx_contact_created ON contact_messages(created_at);
CREATE INDEX idx_training_email ON training_schedule_bookings(email);
CREATE INDEX idx_training_date ON training_schedule_bookings(training_date);
CREATE INDEX idx_service_email ON service_bookings(client_email);
CREATE INDEX idx_service_status ON service_bookings(created_at);
CREATE INDEX idx_schedule_email ON training_schedule_bookings(email);
CREATE INDEX idx_services_email ON service_bookings(client_email);
CREATE INDEX idx_services_category ON services(category);
CREATE INDEX idx_venues_province ON training_venues(province);

-- Show success message
SELECT 'Database setup completed successfully!' AS status;
