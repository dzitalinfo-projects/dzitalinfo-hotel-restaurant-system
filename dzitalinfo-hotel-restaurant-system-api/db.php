<?php
$servername = "localhost";
$username = "torque_e3_veerababu";
$password = "Hibujji@123";

// 🔹 Fallback default database name
//$dbname = "torque_e3_dzitalinfo_restaurant"; 




// Extract client_code from GET query parameters
$client_code = isset($_GET['client_code']) ? trim($_GET['client_code']) : '';

// If client_code isn't in GET parameters, look inside raw JSON request payloads
if (empty($client_code)) {
    $raw_input = file_get_contents('php://input');
    if (!empty($raw_input)) {
        $decoded_input = json_decode($raw_input, true);
        if (isset($decoded_input['client_code'])) {
            $client_code = trim($decoded_input['client_code']);
        }
    }
}

// 🔹 Map or alter the targeted DB schema according to client context rules
// Example: if client code is 'restaurant2', $dbname becomes 'torque_e3_dzitalinfo_restaurant2'
if (!empty($client_code)) {
    $dbname =  $client_code;
}

date_default_timezone_set('Asia/Kolkata'); 				
$date_time = date('Y-m-d H:i:s');
$date = date('Y-m-d');
$time = date('H:i:s');
	
error_reporting(0);	

// Create connection dynamically based on evaluated client criteria
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    header('Content-Type: application/json');
    echo json_encode(["status" => "error", "message" => "Database connection failed for environment: " . $client_code]);
    exit;
}
?>