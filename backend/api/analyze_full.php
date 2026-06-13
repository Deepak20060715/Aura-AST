<?php

header("Content-Type: application/json");

require_once "../config/database.php";

/*
|--------------------------------------------------------------------------
| CONFIG
|--------------------------------------------------------------------------
*/

$pythonPath =
"C:\\Users\\ARASU P\\AppData\\Local\\Python\\pythoncore-3.14-64\\python.exe";

$pythonEngine =
realpath("../../python-engine");

$analyzer =
$pythonEngine . DIRECTORY_SEPARATOR . "ast_analyzer.py";

$compliance =
$pythonEngine . DIRECTORY_SEPARATOR . "compliance_engine.py";

$auditGenerator =
$pythonEngine . DIRECTORY_SEPARATOR . "audit_report_generator.py";

$inputFile =
realpath("../uploads/cnn_test.py");

/*
|--------------------------------------------------------------------------
| STEP 1 - AST ANALYSIS
|--------------------------------------------------------------------------
*/

$astCommand =
"cd /d \"$pythonEngine\" && " .
"\"$pythonPath\" ast_analyzer.py test-files/cnn_test.py > test-output.json";

shell_exec($astCommand);

/*
|--------------------------------------------------------------------------
| STEP 2 - COMPLIANCE
|--------------------------------------------------------------------------
*/

$complianceCommand =
"cd /d \"$pythonEngine\" && " .
"\"$pythonPath\" compliance_engine.py --input test-output.json > compliance_report.json";

shell_exec($complianceCommand);

/*
|--------------------------------------------------------------------------
| STEP 3 - AUDIT REPORT
|--------------------------------------------------------------------------
*/

$auditCommand =
"cd /d \"$pythonEngine\" && " .
"\"$pythonPath\" audit_report_generator.py --input compliance_report.json > final_report.json";

shell_exec($auditCommand);

/*
|--------------------------------------------------------------------------
| STEP 4 - READ FINAL REPORT
|--------------------------------------------------------------------------
*/

$reportFile =
$pythonEngine . DIRECTORY_SEPARATOR . "final_report.json";

if (!file_exists($reportFile))
{
    die(json_encode([
        "status" => "error",
        "message" => "final_report.json not generated"
    ]));
}

$reportJson =
file_get_contents($reportFile);

$report =
json_decode($reportJson, true);

if (!$report)
{
    echo json_encode([
        "status" => "debug",
        "json_error" => json_last_error_msg(),
        "final_report_contents" => $reportJson
    ], JSON_PRETTY_PRINT);

    exit;
}
/*
|--------------------------------------------------------------------------
| STEP 5 - SAVE TO DATABASE
|--------------------------------------------------------------------------
*/

$stmt = $conn->prepare("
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
");

$stmt->execute([
    ':submission_id' => 1,
    ':coverage_percentage' => $report['coverage_percentage'],
    ':compliance_score' => $report['compliance_score'],
    ':compliance_level' => $report['compliance_level'],
    ':audit_summary' => $report['audit_summary']
]);

/*
|--------------------------------------------------------------------------
| STEP 6 - RETURN RESPONSE
|--------------------------------------------------------------------------
*/

echo json_encode([
    "status" => "success",
    "saved_to_database" => true,
    "report" => $report
], JSON_PRETTY_PRINT);

?>