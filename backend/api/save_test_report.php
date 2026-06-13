<?php

require_once "../config/database.php";

try {

    $coverage_percentage = 20.0;
    $compliance_score = 20.0;
    $compliance_level = "Needs Improvement";

    $audit_summary =
        "Test report generated successfully from Aura-AST.";

    $submission_id = 1;

    $sql = "
    INSERT INTO audit_reports
    (
        submission_id,
        coverage_percentage,
        compliance_score,
        compliance_level,
        audit_summary
    )
    VALUES
    (
        :submission_id,
        :coverage_percentage,
        :compliance_score,
        :compliance_level,
        :audit_summary
    )
    ";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ':submission_id' => $submission_id,
        ':coverage_percentage' => $coverage_percentage,
        ':compliance_score' => $compliance_score,
        ':compliance_level' => $compliance_level,
        ':audit_summary' => $audit_summary
    ]);

    echo json_encode([
        "status" => "success",
        "message" => "Report inserted successfully"
    ]);

}
catch(Exception $e)
{
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}

?>