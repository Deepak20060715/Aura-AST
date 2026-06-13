<?php

header("Content-Type: application/json");

$uploadDir = "../uploads/";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode([
        "status" => "error",
        "message" => "POST request required"
    ]);
    exit;
}

if (!isset($_FILES["code_file"])) {
    echo json_encode([
        "status" => "error",
        "message" => "No file uploaded"
    ]);
    exit;
}

$fileName = basename($_FILES["code_file"]["name"]);
$targetPath = $uploadDir . $fileName;

if (move_uploaded_file($_FILES["code_file"]["tmp_name"], $targetPath)) {
    echo json_encode([
        "status" => "success",
        "file" => $fileName,
        "message" => "File uploaded successfully"
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Upload failed"
    ]);
}

?>