<?php

header("Content-Type: application/json");

// Python executable
$pythonPath = "C:\\Users\\ARASU P\\AppData\\Local\\Python\\pythoncore-3.14-64\\python.exe";

// Analyzer script
$scriptPath = realpath("../../python-engine/ast_analyzer.py");

// Test file
$filePath = realpath("../uploads/cnn_test.py");

// Validation
if (!$scriptPath) {
    die(json_encode([
        "status" => "error",
        "message" => "Analyzer script not found"
    ]));
}

if (!$filePath) {
    die(json_encode([
        "status" => "error",
        "message" => "Input file not found"
    ]));
}

// Execute analyzer
$command =
    "\"$pythonPath\" " .
    "\"$scriptPath\" " .
    "\"$filePath\" 2>&1";

$output = shell_exec($command);

// Extract JSON part only
$jsonStart = strpos($output, "{");

if ($jsonStart === false) {
    echo json_encode([
        "status" => "error",
        "message" => "No JSON found in analyzer output",
        "raw_output" => $output
    ], JSON_PRETTY_PRINT);
    exit;
}

$jsonOutput = substr($output, $jsonStart);

// Validate JSON
$decoded = json_decode($jsonOutput, true);

if (json_last_error() !== JSON_ERROR_NONE) {
    echo json_encode([
        "status" => "error",
        "message" => "Invalid JSON returned by analyzer",
        "raw_output" => $output
    ], JSON_PRETTY_PRINT);
    exit;
}

// Return clean JSON
echo json_encode([
    "status" => "success",
    "analysis" => $decoded
], JSON_PRETTY_PRINT);

?>