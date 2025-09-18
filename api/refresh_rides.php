<?php
require_once "config.php";

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-cache, no-store, must-revalidate");
header("Pragma: no-cache");
header("Expires: 0");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Get email from GET or POST
$email = "";
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $email = trim($_GET["email"] ?? "");
} else {
    $data = json_decode(file_get_contents("php://input"), true);
    $email = trim($data["email"] ?? "");
}

if (empty($email)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Email is required"]);
    exit;
}

// Force fresh data by adding a small delay and clearing any potential cache
usleep(100000); // 0.1 second delay to ensure database consistency

$sql = "SELECT id, name, contact_number, whatsapp_number, vehicle_number, from_place, to_place, ride_date, ride_time, created_at, updated_at
        FROM rides WHERE email = ? ORDER BY id DESC";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $conn->error]);
    exit;
}

$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

$rides = [];
while ($row = $result->fetch_assoc()) {
    $rides[] = $row;
}

// Return fresh data with additional metadata
echo json_encode([
    "status" => "success", 
    "rides" => $rides,
    "count" => count($rides),
    "timestamp" => date('Y-m-d H:i:s'),
    "cache_bust" => time(),
    "fresh_data" => true,
    "action" => "refresh"
]);

$stmt->close();
$conn->close();
?>
