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
$ids = $data["ids"] ?? [];
$email = trim($data["email"] ?? "");

if (!is_array($ids) || empty($ids) || empty($email)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "ids (array) and email are required"]);
    exit;
}

// Validate and sanitize IDs
$validIds = [];
foreach ($ids as $id) {
    $id = intval($id);
    if ($id > 0) {
        $validIds[] = $id;
    }
}

if (empty($validIds)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "No valid ride IDs provided"]);
    exit;
}

// First, check which rides exist and belong to the user
$placeholders = implode(",", array_fill(0, count($validIds), "?"));
$checkSql = "SELECT id FROM rides WHERE id IN ($placeholders) AND email = ?";
$checkStmt = $conn->prepare($checkSql);

if (!$checkStmt) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database prepare error: " . $conn->error]);
    exit;
}

// Build bind parameters for check query
$checkTypes = str_repeat("i", count($validIds)) . "s";
$checkBindValues = array_merge($validIds, [$email]);
$checkBindArgs = [&$checkTypes];
for ($i = 0; $i < count($checkBindValues); $i++) {
    $checkBindArgs[] = &$checkBindValues[$i];
}

if (!call_user_func_array([$checkStmt, 'bind_param'], $checkBindArgs)) {
    $checkStmt->close();
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Parameter binding failed for check query"]);
    exit;
}

$checkStmt->execute();
$result = $checkStmt->get_result();
$existingIds = [];
while ($row = $result->fetch_assoc()) {
    $existingIds[] = $row['id'];
}
$checkStmt->close();

if (empty($existingIds)) {
    http_response_code(404);
    echo json_encode(["status" => "error", "message" => "No rides found that belong to this email"]);
    exit;
}

// Now perform the bulk deletion
$deletePlaceholders = implode(",", array_fill(0, count($existingIds), "?"));
$deleteTypes = str_repeat("i", count($existingIds)) . "s";
$sql = "DELETE FROM rides WHERE id IN ($deletePlaceholders) AND email = ?";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database prepare error: " . $conn->error]);
    exit;
}

// Build bind parameters for delete query
$deleteBindValues = array_merge($existingIds, [$email]);
$deleteBindArgs = [&$deleteTypes];
for ($i = 0; $i < count($deleteBindValues); $i++) {
    $deleteBindArgs[] = &$deleteBindValues[$i];
}

if (!call_user_func_array([$stmt, 'bind_param'], $deleteBindArgs)) {
    $stmt->close();
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Parameter binding failed for delete query"]);
    exit;
}

if ($stmt->execute()) {
    $deletedCount = $stmt->affected_rows;
    echo json_encode([
        "status" => "success", 
        "message" => "Bulk delete completed successfully",
        "deleted_ids" => $existingIds,
        "deleted_count" => $deletedCount,
        "requested_count" => count($validIds),
        "found_count" => count($existingIds),
        "action" => "bulk_delete",
        "timestamp" => date('Y-m-d H:i:s')
    ]);
} else {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Bulk delete failed: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>


