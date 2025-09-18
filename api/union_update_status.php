<?php
require_once "config.php";
require_once "admin_auth.php";

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Admin-Email");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Require admin access
require_admin_or_403();

$data = json_decode(file_get_contents("php://input"), true);
$id = intval($data['id'] ?? 0);
$status = trim($data['status'] ?? '');

if (!$id || !in_array($status, ['accepted','declined'])) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid id or status"]);
    exit;
}

$stmt = $conn->prepare("UPDATE union_registration SET status = ? WHERE id = ?");
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $conn->error]);
    exit;
}

$stmt->bind_param("si", $status, $id);
if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Status updated"]);
} else {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Update failed: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>


