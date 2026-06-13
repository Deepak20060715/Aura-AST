<?php

header("Content-Type: application/json");

// Python executable path
$pythonPath = "C:\\Users\\ARASU P\\AppData\\Local\\Python\\pythoncore-3.14-64\\python.exe";

// Aura-AST analyzer script
$scriptPath = realpath("../../python-engine/ast_analyzer.py");

// Test file in uploads folder
$filePath = realpath("../uploads/cnn_test.py");

// Check script exists
if (!$scriptPath) {
    die(json_encode([
        "status" => "error",
        "message" => "ast_analyzer.py not found"
    ], JSON_PRETTY_PRINT));
}

// Check uploaded file exists
if (!$filePath) {
    die(json_encode([
        "status" => "error",
        "message" => "cnn_test.py not found in uploads folder"
    ], JSON_PRETTY_PRINT));
}

// Build command
$command =
    "\"$pythonPath\" " .
    "\"$scriptPath\" " .
    "\"$filePath\" 2>&1";

// Execute Python script
$output = shell_exec($command);

// Return result
echo json_encode([
    "status" => "success",
    "python_path" => $pythonPath,
    "script_path" => $scriptPath,
    "file_path" => $filePath,
    "command" => $command,
    "result" => $output
], JSON_PRETTY_PRINT);

?>