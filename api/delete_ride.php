<?php
require_once "config.php";

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-cache, no-store, must-revalidate");
header("Pragma: no-cache");
header("Expires: 0");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Check database connection first
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database connection failed: " . $conn->connect_error]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
$id = intval($data["id"] ?? 0);
$email = trim($data["email"] ?? "");

if ($id <= 0 || empty($email)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Ride id and email are required"]);
    exit;
}

// First, check if the ride exists and belongs to the user
$checkSql = "SELECT id, email FROM rides WHERE id = ? AND email = ?";
$checkStmt = $conn->prepare($checkSql);

if (!$checkStmt) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database prepare error: " . $conn->error]);
    exit;
}

$checkStmt->bind_param("is", $id, $email);
$checkStmt->execute();
$result = $checkStmt->get_result();

if ($result->num_rows === 0) {
    $checkStmt->close();
    http_response_code(404);
    echo json_encode(["status" => "error", "message" => "Ride not found or not owned by this email"]);
    exit;
}

$checkStmt->close();

// Now perform the deletion
$sql = "DELETE FROM rides WHERE id = ? AND email = ?";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database prepare error: " . $conn->error]);
    exit;
}

$stmt->bind_param("is", $id, $email);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        echo json_encode([
            "status" => "success", 
            "message" => "Ride deleted successfully",
            "deleted_id" => $id,
            "action" => "single_delete",
            "timestamp" => date('Y-m-d H:i:s')
        ]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Delete operation completed but no rows were affected"]);
    }
} else {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Delete failed: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>


