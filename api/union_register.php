<?php
require_once "config.php";

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);

$leader_name = trim($data["leader_name"] ?? "");
$union_name  = trim($data["union_name"] ?? "");
$email       = trim($data["email"] ?? "");
$phone       = trim($data["phone"] ?? "");
$address     = trim($data["address"] ?? "");
$notes       = trim($data["notes"] ?? "");

if ($leader_name === '' || $union_name === '' || $email === '' || $phone === '') {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Missing required fields"]);
    exit;
}

// Ensure table exists
$createSql = "CREATE TABLE IF NOT EXISTS union_registration (
    id INT AUTO_INCREMENT PRIMARY KEY,
    leader_name VARCHAR(255) NOT NULL,
    union_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    address TEXT,
    notes TEXT,
    status ENUM('pending','accepted','declined') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";

$conn->query($createSql);

$sql = "INSERT INTO union_registration (leader_name, union_name, email, phone, address, notes) VALUES (?, ?, ?, ?, ?, ?)";
$stmt = $conn->prepare($sql);
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $conn->error]);
    exit;
}

$stmt->bind_param("ssssss", $leader_name, $union_name, $email, $phone, $address, $notes);

if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Union registration submitted", "id" => $stmt->insert_id]);
} else {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Insert failed: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>