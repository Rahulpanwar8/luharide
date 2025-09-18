<?php
header("Content-Type: application/json; charset=UTF-8");

// --- CORS ---
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = ["https://luharide.in", "https://www.luharide.in", "http://localhost:3000"];
if (in_array($origin, $allowed)) {
    header("Access-Control-Allow-Origin: $origin");
    header("Access-Control-Allow-Credentials: true");
}
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// --- DB Connection ---
$servername = "localhost";
$username   = "newlight_rahul_user";
$password   = "R@#ul1078";
$dbname     = "newlight_ride_app";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "DB Connection failed"]);
    exit;
}

// --- Always parse JSON ---
$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

// Debug (you can comment this later)
if (!$data) {
    echo json_encode(["status" => "error", "message" => "Invalid JSON", "raw" => $raw]);
    exit;
}

// --- Extract fields safely ---
$name      = trim($data['name'] ?? '');
$email     = trim($data['email'] ?? '');
$from      = trim($data['from_place'] ?? $data['from'] ?? '');
$to        = trim($data['to_place'] ?? $data['to'] ?? '');
$ride_date = trim($data['ride_date'] ?? $data['date'] ?? '');
$ride_time = trim($data['ride_time'] ?? $data['time'] ?? '');
$contact   = trim($data['contact_number'] ?? $data['contact'] ?? '');
$whatsapp  = trim($data['whatsapp_number'] ?? $data['whatsapp'] ?? '');
$vehicle   = trim($data['vehicle_number'] ?? $data['vehicle'] ?? '');


// --- Validation ---
if (!$name || !$email || !$from || !$to || !$ride_date || !$ride_time || !$contact || !$vehicle) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Missing required fields",
        "received" => $data // debug: see what frontend actually sent
    ]);
    exit;
}

// --- Normalize date ---
if (strpos($ride_date, "/") !== false) {
    $parts = explode("/", $ride_date);
    if (count($parts) === 3) {
        $ride_date = $parts[2] . "-" . $parts[1] . "-" . $parts[0];
    }
}

// --- Normalize time ---
if (stripos($ride_time, "AM") !== false || stripos($ride_time, "PM") !== false) {
    $ride_time = date("H:i:s", strtotime($ride_time));
} elseif (preg_match("/^\d{1,2}:\d{2}$/", $ride_time)) {
    $ride_time .= ":00";
}

// --- Insert ---
$stmt = $conn->prepare("INSERT INTO rides (name, email, from_place, to_place, ride_date, ride_time, contact_number, whatsapp_number, vehicle_number) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param("sssssssss", $name, $email, $from, $to, $ride_date, $ride_time, $contact, $whatsapp, $vehicle);

if ($stmt->execute()) {
    echo json_encode([
        "status" => "success",
        "message" => "Ride created successfully",
        "id" => $stmt->insert_id
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "DB Error: " . $stmt->error
    ]);
}

$stmt->close();
$conn->close();
?>
