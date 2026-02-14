<?php
require_once "config.php";
require_once "admin_auth.php";

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Admin-Email");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Require admin access
require_admin_or_403();

$status = isset($_GET['status']) ? $_GET['status'] : null;

// Pick correct table name (singular vs plural) based on what exists
$table = 'union_registration';
$chk = $conn->prepare("SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ? LIMIT 1");
if ($chk) {
    $chk->bind_param("s", $table);
    $chk->execute();
    $exists = $chk->get_result()->num_rows > 0;
    $chk->close();
    if (!$exists) {
        $table = 'union_registrations';
    }
}

// Detect missing columns and map gracefully
$hasStatus = false;
$hasCreatedAt = false;
$colSql = $conn->prepare("SELECT COLUMN_NAME FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ?");
if ($colSql) {
    $colSql->bind_param("s", $table);
    $colSql->execute();
    $colsRes = $colSql->get_result();
    while ($c = $colsRes->fetch_assoc()) {
        if (strcasecmp($c['COLUMN_NAME'], 'status') === 0) $hasStatus = true;
        if (strcasecmp($c['COLUMN_NAME'], 'created_at') === 0) $hasCreatedAt = true;
    }
    $colSql->close();
}

$statusExpr = $hasStatus ? "COALESCE(status,'pending') AS status" : "'pending' AS status";
$createdAtExpr = $hasCreatedAt ? "created_at" : "NOW() AS created_at";
$sql = "SELECT id, leader_name, union_name, email, phone, address, notes, $statusExpr, $createdAtExpr FROM `{$table}`";
if ($status && in_array($status, ['pending','accepted','declined'])) {
    $safe = $conn->real_escape_string($status);
    $sql .= " WHERE COALESCE(status,'pending') = '" . $safe . "'";
}
$sql .= " ORDER BY created_at DESC";

$result = $conn->query($sql);
if (!$result) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Query failed: " . $conn->error, "sql" => $sql]);
    exit;
}
$rows = [];
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $rows[] = $row;
    }
}

echo json_encode(["status" => "success", "registrations" => $rows]);
$conn->close();
?>


