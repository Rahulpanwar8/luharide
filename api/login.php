<?php
// Set headers first

header("Access-Control-Allow-Origin: *"); // Allow all origins (for development)
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// For preflight (OPTIONS request)
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}


// Check if config.php exists
if (!file_exists("config.php")) {
    http_response_code(500);    
    echo json_encode(["status" => "error", "message" => "Configuration file missing"]);
    exit;
}

require_once "config.php";

// Handle OPTIONS preflight request
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// Parse input data
$data = json_decode(file_get_contents("php://input"), true);
$email = trim($data["email"] ?? "");
$password = trim($data["password"] ?? "");

// Validate input
if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Email and password are required"]);
    exit;
}

// Hardcoded credentials
$validCredentials = [
    "purolataxi@luharide.in" => "PuR0L@Union@107856",
    "techmcu@luharide.in" => "R@#ul1078",
    "uttarakhandtechnology@gmail.com" => "Sachin123",

    
];

// Check credentials
if (!isset($validCredentials[$email]) || $validCredentials[$email] !== $password) {
    http_response_code(401);
    echo json_encode(["status" => "error", "message" => "Invalid email or password"]);
    exit;
}

// Save email to users table
$sql = "INSERT INTO users (email, login_time) VALUES (?, NOW()) ON DUPLICATE KEY UPDATE login_time = NOW()";
$stmt = $conn->prepare($sql);
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $conn->error]);
    exit;
}

$stmt->bind_param("s", $email);
if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Login successful"]);
} else {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Failed to save user: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>