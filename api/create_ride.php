<?php
require_once "config.php";

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $data = json_decode(file_get_contents("php://input"), true);

    $name     = trim($data['name'] ?? '');
    $email    = trim($data['email'] ?? '');
    $contact  = trim($data['contact_number'] ?? ($data['contact'] ?? ''));
    $whatsapp = trim($data['whatsapp_number'] ?? ($data['whatsapp'] ?? ''));
    $vehicle  = trim($data['vehicle_number'] ?? ($data['vehicle'] ?? ''));
    $from     = trim($data['from_place'] ?? '');
    $to       = trim($data['to_place'] ?? '');
    $date     = trim($data['ride_date'] ?? '');
    $time     = trim($data['ride_time'] ?? '');

    if ($name && $email && $contact && $vehicle && $from && $to && $date && $time) {
        // Ensure table exists with email column
        $createSql = "CREATE TABLE IF NOT EXISTS rides (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL,
            from_place VARCHAR(255) NOT NULL,
            to_place VARCHAR(255) NOT NULL,
            ride_date DATE NOT NULL,
            ride_time TIME NOT NULL,
            contact_number VARCHAR(20) NOT NULL,
            whatsapp_number VARCHAR(20),
            vehicle_number VARCHAR(50) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_ride_date (ride_date),
            INDEX idx_email (email)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";
        $conn->query($createSql);

        $stmt = $conn->prepare("INSERT INTO rides 
            (name, email, from_place, to_place, ride_date, ride_time, contact_number, whatsapp_number, vehicle_number) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
        if (!$stmt) {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "Prepare failed: " . $conn->error]);
            exit;
        }
        $stmt->bind_param("sssssssss", $name, $email, $from, $to, $date, $time, $contact, $whatsapp, $vehicle);

        if ($stmt->execute()) {
            echo json_encode([
                "status" => "success",
                "ride" => [
                    "id" => $stmt->insert_id,
                    "name" => $name,
                    "contact_number" => $contact,
                    "whatsapp_number" => $whatsapp,
                    "vehicle_number" => $vehicle,
                    "from_place" => $from,
                    "to_place" => $to,
                    "ride_date" => $date,
                    "ride_time" => $time
                ]
            ]);
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "Insert failed: " . $stmt->error]);
        }
        $stmt->close();
    } else {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Required: name, email, contact_number, vehicle_number, from_place, to_place, ride_date, ride_time"]);
    }
}
$conn->close();
?>
