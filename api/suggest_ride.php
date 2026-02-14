<?php
require_once "config.php";

// CORS: allow production domain and localhost
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed_origins = [
    'https://luharide.in',
    'http://luharide.in',
    'http://localhost',
    'http://127.0.0.1',
    'http://localhost:5173',
    'http://127.0.0.1:5173'
];
if ($origin && in_array($origin, $allowed_origins, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header("Vary: Origin");
} else {
    header("Access-Control-Allow-Origin: *");
}
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Max-Age: 86400");
header("Content-Type: application/json; charset=utf-8");

// For preflight (OPTIONS request)
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}


$input  = json_decode(file_get_contents("php://input"), true);
$search = trim($input['search'] ?? '');
$field  = trim($input['field'] ?? 'from_place');

// Allow only safe columns
$allowed_fields = ['from_place', 'to_place', 'name', 'vehicle_number'];
if (!in_array($field, $allowed_fields, true)) {
    echo json_encode([]);
    exit;
}

if ($search === '' || mb_strlen($search) < 2) {
    echo json_encode([]);
    exit;
}

$conn->set_charset('utf8mb4');

// Use prefix match for efficient index usage where possible
$sql = "SELECT DISTINCT $field AS v 
        FROM rides 
        WHERE $field LIKE CONCAT(?, '%')
        ORDER BY v 
        LIMIT 8";

$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $search);
$stmt->execute();
$res = $stmt->get_result();

$out = [];
while ($row = $res->fetch_assoc()) {
    $out[] = $row['v'];
}

echo json_encode($out, JSON_UNESCAPED_UNICODE);

$stmt->close();
$conn->close();
