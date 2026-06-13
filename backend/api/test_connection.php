<?php

require_once "../config/database.php";

try {
    $stmt = $conn->query("SELECT DATABASE()");
    $database = $stmt->fetchColumn();

    echo json_encode([
        "status" => "success",
        "database" => $database,
        "message" => "Aura-AST database connection successful"
    ]);
} catch (Exception $e) {
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}

?>