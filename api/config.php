<?php
$host = "localhost"; // or actual DB host if remote
$username = "newlight_rahul_user";
$password = "R@#ul1078";
$database = "newlight_ride_app";

$conn = new mysqli($host, $username, $password, $database);

// Check connection
if ($conn->connect_error) {
    http_response_code(500);
    die(json_encode(["status" => "error", "message" => "DB Connection failed: " . $conn->connect_error]));
}
?>
