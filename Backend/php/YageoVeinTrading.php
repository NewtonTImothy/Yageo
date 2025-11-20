<?php
// Ensure error reporting for debugging (remove in production)
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Set CORS headers for cross-origin requests
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database connection function
function connectDatabase() {
    $host = 'localhost';
    $db = 'yageo_veins_trading';
    $user = 'root';
    $pass = '';
    $charset = 'utf8mb4';

    $dsn = "mysql:host=$host;dbname=$db;charset=$charset";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ];

    try {
        $pdo = new PDO($dsn, $user, $pass, $options);
        return ['success' => true, 'pdo' => $pdo];
    } catch (PDOException $e) {
        return ['success' => false, 'error' => 'DB Connection failed: ' . $e->getMessage()];
    }
}

// Sanitize input function
function sanitizeInput($input) {
    return htmlspecialchars(strip_tags(trim($input)));
}

// Create database tables if they don't exist
function createTablesIfNotExist($pdo) {
    try {
        // Training Schedule Bookings table
        $pdo->exec("CREATE TABLE IF NOT EXISTS training_schedule_bookings (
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
        )");

        // Service Bookings table
        $pdo->exec("CREATE TABLE IF NOT EXISTS service_bookings (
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
        )");

        // Contact Messages table
        $pdo->exec("CREATE TABLE IF NOT EXISTS contact_messages (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL,
            phone VARCHAR(50),
            subject VARCHAR(255),
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");

        // Book Us Now table
        $pdo->exec("CREATE TABLE IF NOT EXISTS bookusnow_bookings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            service_type VARCHAR(100) NOT NULL,
            client_name VARCHAR(255) NOT NULL,
            client_email VARCHAR(255) NOT NULL,
            client_phone VARCHAR(50) NOT NULL,
            business_name VARCHAR(255),
            preferred_date DATE,
            additional_details TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");

        // Training Schedules table
        $pdo->exec("CREATE TABLE IF NOT EXISTS training_schedules (
            id INT AUTO_INCREMENT PRIMARY KEY,
            venue VARCHAR(255) NOT NULL,
            province VARCHAR(100) NOT NULL,
            date VARCHAR(100) NOT NULL,
            time VARCHAR(100) NOT NULL,
            slots INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )");
        
        // Add province column if it doesn't exist (for existing tables)
        try {
            $pdo->exec("ALTER TABLE training_schedules ADD COLUMN province VARCHAR(100) NOT NULL DEFAULT 'Province TBD'");
        } catch (PDOException $e) {
            // Column already exists, ignore error
            if (strpos($e->getMessage(), 'Duplicate column name') === false) {
                // Only log if it's not a duplicate column error
                error_log("Warning: Could not add province column: " . $e->getMessage());
            }
        }

        // Services table
        $pdo->exec("CREATE TABLE IF NOT EXISTS services (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            category VARCHAR(100) NOT NULL,
            description TEXT,
            price DECIMAL(10,2),
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");

        // Training Venues table
        $pdo->exec("CREATE TABLE IF NOT EXISTS training_venues (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            location VARCHAR(255) NOT NULL,
            province VARCHAR(100) NOT NULL,
            capacity INT,
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");

        return true;
    } catch (PDOException $e) {
        error_log("Table creation error: " . $e->getMessage());
        return false;
    }
}

// Handle training schedule booking submission
function handleTrainingBooking($data) {
    $required = ['trainingVenue', 'trainingDate', 'trainingLocation', 'fullName', 'email', 'phone'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    // Create tables if they don't exist
    createTablesIfNotExist($pdo);

    try {
        $stmt = $pdo->prepare("INSERT INTO training_schedule_bookings (
            training_venue, training_date, training_location, full_name, email, phone, 
            business_name, number_of_participants, special_requirements
        ) VALUES (
            :venue, :date, :location, :fullName, :email, :phone, 
            :businessName, :participants, :specialRequirements
        )");
        
        $stmt->execute([
            ':venue' => sanitizeInput($data['trainingVenue']),
            ':date' => sanitizeInput($data['trainingDate']),
            ':location' => sanitizeInput($data['trainingLocation']),
            ':fullName' => sanitizeInput($data['fullName']),
            ':email' => sanitizeInput($data['email']),
            ':phone' => sanitizeInput($data['phone']),
            ':businessName' => sanitizeInput($data['businessName'] ?? ''),
            ':participants' => (int)($data['participants'] ?? 1),
            ':specialRequirements' => sanitizeInput($data['specialRequirements'] ?? '')
        ]);
        
        return ['success' => true, 'message' => 'Training booking submitted successfully', 'id' => $pdo->lastInsertId()];
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to submit training booking: ' . $e->getMessage()];
    }
}

// Handle service booking submission
function handleServiceBooking($data) {
    $required = ['serviceCategory', 'selectedServices', 'clientName', 'clientEmail', 'clientPhone'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    // Create tables if they don't exist
    createTablesIfNotExist($pdo);

    try {
        $stmt = $pdo->prepare("INSERT INTO service_bookings (
            service_category, selected_services, client_name, client_email, client_phone,
            business_name, preferred_date, additional_requirements
        ) VALUES (
            :category, :services, :name, :email, :phone, :business, :date, :requirements
        )");
        
        $stmt->execute([
            ':category' => sanitizeInput($data['serviceCategory']),
            ':services' => sanitizeInput($data['selectedServices']),
            ':name' => sanitizeInput($data['clientName']),
            ':email' => sanitizeInput($data['clientEmail']),
            ':phone' => sanitizeInput($data['clientPhone']),
            ':business' => sanitizeInput($data['businessName'] ?? ''),
            ':date' => sanitizeInput($data['preferredDate'] ?? null),
            ':requirements' => sanitizeInput($data['additionalRequirements'] ?? '')
        ]);
        
        return ['success' => true, 'message' => 'Service booking submitted successfully', 'id' => $pdo->lastInsertId()];
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to submit service booking: ' . $e->getMessage()];
    }
}

// Handle contact form submission
function handleContactSubmission($data) {
    $required = ['name', 'email', 'message'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    // Create tables if they don't exist
    createTablesIfNotExist($pdo);

    try {
        $stmt = $pdo->prepare("INSERT INTO contact_messages (
            name, email, phone, subject, message
        ) VALUES (
            :name, :email, :phone, :subject, :message
        )");
        
        $stmt->execute([
            ':name' => sanitizeInput($data['name']),
            ':email' => sanitizeInput($data['email']),
            ':phone' => sanitizeInput($data['phone'] ?? ''),
            ':subject' => sanitizeInput($data['subject'] ?? ''),
            ':message' => sanitizeInput($data['message'])
        ]);
        
        return ['success' => true, 'message' => 'Contact message submitted successfully', 'id' => $pdo->lastInsertId()];
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to submit contact message: ' . $e->getMessage()];
    }
}

// Handle book us now form submission
function handleBookUsNowSubmission($data) {
    $required = ['serviceType', 'clientName', 'clientEmail', 'clientPhone'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    // Create tables if they don't exist
    createTablesIfNotExist($pdo);

    try {
        $stmt = $pdo->prepare("INSERT INTO bookusnow_bookings (
            service_type, client_name, client_email, client_phone, business_name,
            preferred_date, additional_details
        ) VALUES (
            :type, :name, :email, :phone, :business, :date, :details
        )");
        
        $stmt->execute([
            ':type' => sanitizeInput($data['serviceType']),
            ':name' => sanitizeInput($data['clientName']),
            ':email' => sanitizeInput($data['clientEmail']),
            ':phone' => sanitizeInput($data['clientPhone']),
            ':business' => sanitizeInput($data['businessName'] ?? ''),
            ':date' => sanitizeInput($data['preferredDate'] ?? null),
            ':details' => sanitizeInput($data['additionalDetails'] ?? '')
        ]);
        
        return ['success' => true, 'message' => 'Booking request submitted successfully', 'id' => $pdo->lastInsertId()];
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to submit booking request: ' . $e->getMessage()];
    }
}

// Fetch all records from a table safely
function fetchRecords($tableName) {
    $allowedTables = ['contact_messages', 'training_bookings', 'service_bookings', 'training_schedule_bookings', 'services_page_bookings', 'services', 'training_venues', 'training_schedules', 'bookusnow_bookings'];
    if (!in_array($tableName, $allowedTables)) {
        return ['success' => false, 'message' => 'Invalid table name'];
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    // Create tables if they don't exist (including migration)
    createTablesIfNotExist($pdo);

    try {
        $stmt = $pdo->prepare("SELECT * FROM `$tableName` ORDER BY created_at DESC");
        $stmt->execute();
        $records = $stmt->fetchAll();
        return ['success' => true, 'data' => $records];
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to fetch records: ' . $e->getMessage()];
    }
}

// Get single record by ID safely
function getRecordById($tableName, $id) {
    $allowedTables = ['training_schedules', 'training_schedule_bookings', 'service_bookings', 'contact_messages', 'bookusnow_bookings', 'services', 'training_venues'];
    if (!in_array($tableName, $allowedTables)) {
        return ['success' => false, 'message' => 'Invalid table name'];
    }
    if (!is_numeric($id)) {
        return ['success' => false, 'message' => 'Invalid ID'];
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    try {
        $stmt = $pdo->prepare("SELECT * FROM `$tableName` WHERE id = :id");
        $stmt->execute([':id' => $id]);
        $record = $stmt->fetch();
        if ($record) {
            return ['success' => true, 'data' => $record];
        } else {
            return ['success' => false, 'message' => 'Record not found'];
        }
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to fetch record: ' . $e->getMessage()];
    }
}

// Delete record by ID safely
function deleteRecord($tableName, $id) {
    $allowedTables = ['training_schedules', 'training_schedule_bookings', 'service_bookings', 'contact_messages', 'bookusnow_bookings', 'services', 'training_venues'];
    if (!in_array($tableName, $allowedTables)) {
        return ['success' => false, 'message' => 'Invalid table name'];
    }
    if (!is_numeric($id)) {
        return ['success' => false, 'message' => 'Invalid ID'];
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    try {
        $stmt = $pdo->prepare("DELETE FROM `$tableName` WHERE id = :id");
        $stmt->execute([':id' => $id]);
        if ($stmt->rowCount() > 0) {
            return ['success' => true, 'message' => 'Record deleted successfully'];
        } else {
            return ['success' => false, 'message' => 'Record not found or already deleted'];
        }
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to delete record: ' . $e->getMessage()];
    }
}

// Create training schedule
function handleCreateSchedule($data) {
    $required = ['venue', 'date', 'time', 'slots'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }
    
    // Province is optional for backward compatibility
    $province = !empty($data['province']) ? sanitizeInput($data['province']) : 'Province TBD';

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    // Create tables if they don't exist (including migration)
    createTablesIfNotExist($pdo);

    try {
        $stmt = $pdo->prepare("INSERT INTO training_schedules (venue, province, date, time, slots, created_at) VALUES (:venue, :province, :date, :time, :slots, NOW())");
        $stmt->execute([
            ':venue' => sanitizeInput($data['venue']),
            ':province' => $province,
            ':date' => sanitizeInput($data['date']),
            ':time' => sanitizeInput($data['time']),
            ':slots' => (int)$data['slots']
        ]);
        return ['success' => true, 'message' => 'Training schedule created successfully'];
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to create schedule: ' . $e->getMessage()];
    }
}

// Update training schedule
function handleUpdateSchedule($data) {
    $required = ['id', 'venue', 'date', 'time', 'slots'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }
    if (!is_numeric($data['id'])) {
        return ['success' => false, 'message' => 'Invalid ID'];
    }
    
    // Province is optional for backward compatibility
    $province = !empty($data['province']) ? sanitizeInput($data['province']) : 'Province TBD';

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    // Create tables if they don't exist (including migration)
    createTablesIfNotExist($pdo);

    try {
        $stmt = $pdo->prepare("UPDATE training_schedules SET venue = :venue, province = :province, date = :date, time = :time, slots = :slots, updated_at = NOW() WHERE id = :id");
        $stmt->execute([
            ':id' => (int)$data['id'],
            ':venue' => sanitizeInput($data['venue']),
            ':province' => $province,
            ':date' => sanitizeInput($data['date']),
            ':time' => sanitizeInput($data['time']),
            ':slots' => (int)$data['slots']
        ]);
        if ($stmt->rowCount() > 0) {
            return ['success' => true, 'message' => 'Training schedule updated successfully'];
        } else {
            return ['success' => false, 'message' => 'No changes made or schedule not found'];
        }
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to update schedule: ' . $e->getMessage()];
    }
}



// Handle services CRUD operations
function handleCreateService($data) {
    $required = ['name', 'category', 'description', 'price'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    try {
        $stmt = $pdo->prepare("INSERT INTO services (name, category, description, price, is_active) VALUES (:name, :category, :description, :price, :is_active)");
        $stmt->execute([
            ':name' => sanitizeInput($data['name']),
            ':category' => sanitizeInput($data['category']),
            ':description' => sanitizeInput($data['description']),
            ':price' => (float)$data['price'],
            ':is_active' => isset($data['is_active']) ? 1 : 0
        ]);
        return ['success' => true, 'message' => 'Service created successfully'];
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to create service: ' . $e->getMessage()];
    }
}

function handleUpdateService($data) {
    $required = ['id', 'name', 'category', 'description', 'price'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    try {
        $stmt = $pdo->prepare("UPDATE services SET name = :name, category = :category, description = :description, price = :price, is_active = :is_active WHERE id = :id");
        $stmt->execute([
            ':id' => (int)$data['id'],
            ':name' => sanitizeInput($data['name']),
            ':category' => sanitizeInput($data['category']),
            ':description' => sanitizeInput($data['description']),
            ':price' => (float)$data['price'],
            ':is_active' => isset($data['is_active']) ? 1 : 0
        ]);
        if ($stmt->rowCount() > 0) {
            return ['success' => true, 'message' => 'Service updated successfully'];
        } else {
            return ['success' => false, 'message' => 'No changes made or service not found'];
        }
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to update service: ' . $e->getMessage()];
    }
}

// Handle training venues CRUD operations
function handleCreateVenue($data) {
    $required = ['name', 'location', 'province', 'capacity'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    try {
        $stmt = $pdo->prepare("INSERT INTO training_venues (name, location, province, capacity, is_active) VALUES (:name, :location, :province, :capacity, :is_active)");
        $stmt->execute([
            ':name' => sanitizeInput($data['name']),
            ':location' => sanitizeInput($data['location']),
            ':province' => sanitizeInput($data['province']),
            ':capacity' => (int)$data['capacity'],
            ':is_active' => isset($data['is_active']) ? 1 : 0
        ]);
        return ['success' => true, 'message' => 'Training venue created successfully'];
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to create venue: ' . $e->getMessage()];
    }
}

function handleUpdateVenue($data) {
    $required = ['id', 'name', 'location', 'province', 'capacity'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    try {
        $stmt = $pdo->prepare("UPDATE training_venues SET name = :name, location = :location, province = :province, capacity = :capacity, is_active = :is_active WHERE id = :id");
        $stmt->execute([
            ':id' => (int)$data['id'],
            ':name' => sanitizeInput($data['name']),
            ':location' => sanitizeInput($data['location']),
            ':province' => sanitizeInput($data['province']),
            ':capacity' => (int)$data['capacity'],
            ':is_active' => isset($data['is_active']) ? 1 : 0
        ]);
        if ($stmt->rowCount() > 0) {
            return ['success' => true, 'message' => 'Training venue updated successfully'];
        } else {
            return ['success' => false, 'message' => 'No changes made or venue not found'];
        }
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to update venue: ' . $e->getMessage()];
    }
}

// Handle contact message updates
function handleUpdateContactMessage($data) {
    $required = ['id', 'name', 'email', 'message'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    try {
        $stmt = $pdo->prepare("UPDATE contact_messages SET name = :name, email = :email, phone = :phone, subject = :subject, message = :message WHERE id = :id");
        $stmt->execute([
            ':id' => (int)$data['id'],
            ':name' => sanitizeInput($data['name']),
            ':email' => sanitizeInput($data['email']),
            ':phone' => sanitizeInput($data['phone'] ?? ''),
            ':subject' => sanitizeInput($data['subject'] ?? ''),
            ':message' => sanitizeInput($data['message'])
        ]);
        if ($stmt->rowCount() > 0) {
            return ['success' => true, 'message' => 'Contact message updated successfully'];
        } else {
            return ['success' => false, 'message' => 'No changes made or message not found'];
        }
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to update contact message: ' . $e->getMessage()];
    }
}

// Handle training booking updates
function handleUpdateTrainingBooking($data) {
    $required = ['id', 'training_venue', 'training_date', 'training_location', 'full_name', 'email', 'phone'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    try {
        $stmt = $pdo->prepare("UPDATE training_schedule_bookings SET 
            training_venue = :venue, training_date = :date, training_location = :location, 
            full_name = :fullName, email = :email, phone = :phone, business_name = :businessName, 
            number_of_participants = :participants, special_requirements = :specialRequirements 
            WHERE id = :id");
        $stmt->execute([
            ':id' => (int)$data['id'],
            ':venue' => sanitizeInput($data['training_venue']),
            ':date' => sanitizeInput($data['training_date']),
            ':location' => sanitizeInput($data['training_location']),
            ':fullName' => sanitizeInput($data['full_name']),
            ':email' => sanitizeInput($data['email']),
            ':phone' => sanitizeInput($data['phone']),
            ':businessName' => sanitizeInput($data['business_name'] ?? ''),
            ':participants' => (int)($data['number_of_participants'] ?? 1),
            ':specialRequirements' => sanitizeInput($data['special_requirements'] ?? '')
        ]);
        if ($stmt->rowCount() > 0) {
            return ['success' => true, 'message' => 'Training booking updated successfully'];
        } else {
            return ['success' => false, 'message' => 'No changes made or booking not found'];
        }
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to update training booking: ' . $e->getMessage()];
    }
}

// Handle service booking updates
function handleUpdateServiceBooking($data) {
    $required = ['id', 'service_category', 'selected_services', 'client_name', 'client_email', 'client_phone'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: $field"];
        }
    }

    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    try {
        $stmt = $pdo->prepare("UPDATE service_bookings SET 
            service_category = :category, selected_services = :services, client_name = :name, 
            client_email = :email, client_phone = :phone, business_name = :business, 
            preferred_date = :date, additional_requirements = :requirements 
            WHERE id = :id");
        $stmt->execute([
            ':id' => (int)$data['id'],
            ':category' => sanitizeInput($data['service_category']),
            ':services' => sanitizeInput($data['selected_services']),
            ':name' => sanitizeInput($data['client_name']),
            ':email' => sanitizeInput($data['client_email']),
            ':phone' => sanitizeInput($data['client_phone']),
            ':business' => sanitizeInput($data['business_name'] ?? ''),
            ':date' => sanitizeInput($data['preferred_date'] ?? null),
            ':requirements' => sanitizeInput($data['additional_requirements'] ?? '')
        ]);
        if ($stmt->rowCount() > 0) {
            return ['success' => true, 'message' => 'Service booking updated successfully'];
        } else {
            return ['success' => false, 'message' => 'No changes made or booking not found'];
        }
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to update service booking: ' . $e->getMessage()];
    }
}

// Get dashboard statistics
function getDashboardStats() {
    $dbResult = connectDatabase();
    if (!$dbResult['success']) {
        return ['success' => false, 'message' => $dbResult['error']];
    }
    $pdo = $dbResult['pdo'];

    try {
        $stats = [];
        
        // Total bookings (all types)
        $stmt = $pdo->query("SELECT 
            (SELECT COUNT(*) FROM training_schedule_bookings) as training_bookings,
            (SELECT COUNT(*) FROM service_bookings) as service_bookings,
            (SELECT COUNT(*) FROM bookusnow_bookings) as bookusnow_bookings,
            (SELECT COUNT(*) FROM contact_messages) as contact_messages,
            (SELECT COUNT(*) FROM training_schedules) as training_schedules,
            (SELECT COUNT(*) FROM services WHERE is_active = 1) as active_services,
            (SELECT COUNT(*) FROM training_venues WHERE is_active = 1) as active_venues");
        
        $result = $stmt->fetch();
        $stats = [
            'total_bookings' => $result['training_bookings'] + $result['service_bookings'] + $result['bookusnow_bookings'],
            'contact_messages' => $result['contact_messages'],
            'training_schedules' => $result['training_schedules'],
            'active_services' => $result['active_services'],
            'active_venues' => $result['active_venues']
        ];
        
        return ['success' => true, 'data' => $stats];
    } catch (PDOException $e) {
        return ['success' => false, 'message' => 'Failed to get statistics: ' . $e->getMessage()];
    }
}

// Main request handler
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        $input = $_POST;
    }

    switch ($action) {
        case 'submit-training-booking':
            echo json_encode(handleTrainingBooking($input));
            break;
        case 'submit-service-booking':
            echo json_encode(handleServiceBooking($input));
            break;
        case 'submit-contact':
            echo json_encode(handleContactSubmission($input));
            break;
        case 'submit-bookusnow':
            echo json_encode(handleBookUsNowSubmission($input));
            break;
        case 'create-schedule':
            echo json_encode(handleCreateSchedule($input));
            break;
        case 'update-schedule':
            echo json_encode(handleUpdateSchedule($input));
            break;
        case 'delete-schedule':
            $id = $input['id'] ?? null;
            if ($id) {
                echo json_encode(deleteRecord('training_schedules', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided for deletion']);
            }
            break;
        case 'create-service':
            echo json_encode(handleCreateService($input));
            break;
        case 'update-service':
            echo json_encode(handleUpdateService($input));
            break;
        case 'delete-service':
            $id = $input['id'] ?? null;
            if ($id) {
                echo json_encode(deleteRecord('services', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided for deletion']);
            }
            break;
        case 'create-venue':
            echo json_encode(handleCreateVenue($input));
            break;
        case 'update-venue':
            echo json_encode(handleUpdateVenue($input));
            break;
        case 'delete-venue':
            $id = $input['id'] ?? null;
            if ($id) {
                echo json_encode(deleteRecord('training_venues', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided for deletion']);
            }
            break;
        case 'delete-contact':
            $id = $input['id'] ?? null;
            if ($id) {
                echo json_encode(deleteRecord('contact_messages', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided for deletion']);
            }
            break;
        case 'delete-training-booking':
            $id = $input['id'] ?? null;
            if ($id) {
                echo json_encode(deleteRecord('training_schedule_bookings', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided for deletion']);
            }
            break;
        case 'delete-service-booking':
            $id = $input['id'] ?? null;
            if ($id) {
                echo json_encode(deleteRecord('service_bookings', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided for deletion']);
            }
            break;
        case 'delete-bookusnow-booking':
            $id = $input['id'] ?? null;
            if ($id) {
                echo json_encode(deleteRecord('bookusnow_bookings', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided for deletion']);
            }
            break;
        case 'update-contact-message':
            echo json_encode(handleUpdateContactMessage($input));
            break;
        case 'update-training-schedule-booking':
            echo json_encode(handleUpdateTrainingBooking($input));
            break;
        case 'update-service-booking':
            echo json_encode(handleUpdateServiceBooking($input));
            break;
        default:
            echo json_encode(['success' => false, 'message' => 'Invalid POST action']);
            break;
    }
} else {
    // GET requests
    switch ($action) {
        case 'training-schedules':
            echo json_encode(fetchRecords('training_schedules'));
            break;
        case 'training-bookings':
            echo json_encode(fetchRecords('training_schedule_bookings'));
            break;
        case 'training-schedule-bookings':
            echo json_encode(fetchRecords('training_schedule_bookings'));
            break;
        case 'service-bookings':
            echo json_encode(fetchRecords('service_bookings'));
            break;
        case 'services-page-bookings':
            echo json_encode(fetchRecords('service_bookings'));
            break;
        case 'contact-messages':
            echo json_encode(fetchRecords('contact_messages'));
            break;
        case 'bookusnow-bookings':
            echo json_encode(fetchRecords('bookusnow_bookings'));
            break;
        case 'services':
            echo json_encode(fetchRecords('services'));
            break;
        case 'training-venues':
            echo json_encode(fetchRecords('training_venues'));
            break;
        case 'dashboard-stats':
            echo json_encode(getDashboardStats());
            break;
        case 'get-schedule':
            $id = $_GET['id'] ?? null;
            if ($id) {
                echo json_encode(getRecordById('training_schedules', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided']);
            }
            break;
        case 'get-service':
            $id = $_GET['id'] ?? null;
            if ($id) {
                echo json_encode(getRecordById('services', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided']);
            }
            break;
        case 'get-venue':
            $id = $_GET['id'] ?? null;
            if ($id) {
                echo json_encode(getRecordById('training_venues', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided']);
            }
            break;
        case 'get-contact-message':
            $id = $_GET['id'] ?? null;
            if ($id) {
                echo json_encode(getRecordById('contact_messages', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided']);
            }
            break;
        case 'get-training-schedule-booking':
            $id = $_GET['id'] ?? null;
            if ($id) {
                echo json_encode(getRecordById('training_schedule_bookings', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided']);
            }
            break;
        case 'get-service-booking':
            $id = $_GET['id'] ?? null;
            if ($id) {
                echo json_encode(getRecordById('service_bookings', $id));
            } else {
                echo json_encode(['success' => false, 'message' => 'ID not provided']);
            }
            break;
        default:
            echo json_encode(['success' => true, 'message' => 'API is running']);
            break;
    }
}
?>