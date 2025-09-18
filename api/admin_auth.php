<?php
// Simple header-based admin authentication using allowed emails

header("Access-Control-Expose-Headers: X-Admin-Allowed");

function is_admin_email_allowed($email) {
    $allowed = [
        'purolataxi@luharide.in',
        'techmcu@luharide.in',
        'uttarakhandtechnology@gmail.com',
    ];
    return in_array(strtolower(trim($email)), $allowed, true);
}

function require_admin_or_403() {
    $headers = function_exists('getallheaders') ? getallheaders() : [];
    $email = '';
    if (isset($headers['X-Admin-Email'])) {
        $email = $headers['X-Admin-Email'];
    } elseif (isset($_SERVER['HTTP_X_ADMIN_EMAIL'])) {
        $email = $_SERVER['HTTP_X_ADMIN_EMAIL'];
    } elseif (isset($_GET['admin_email'])) {
        $email = $_GET['admin_email'];
    }

    if (!is_admin_email_allowed($email)) {
        header('X-Admin-Allowed: false');
        http_response_code(403);
        echo json_encode(["status" => "error", "message" => "Forbidden: admin only"]);
        exit;
    }
    header('X-Admin-Allowed: true');
}

