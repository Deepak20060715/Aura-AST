<?php

header('Content-Type: application/json');

require_once '../config/database.php';

$pythonPath =
'C:\\Users\\ARASU P\\AppData\\Local\\Python\\pythoncore-3.14-64\\python.exe';

$engineDir =
realpath('../../python-engine');

if (!isset($_GET['file']) || empty($_GET['file'])) {
    die(json_encode([
        "status" => "error",
        "message" => "File parameter is required"
    ]));
}

$uploadedFile = realpath('../uploads/' . basename($_GET['file']));

if (!$uploadedFile)
{
    die(json_encode([
        "status" => "error",
        "message" => "Uploaded file not found"
    ]));
}

/*
|--------------------------------------------------------------------------
| STEP 1 - CREATE SUBMISSION
|--------------------------------------------------------------------------
*/

$userId = 1;

$stmt = $conn->prepare("
    INSERT INTO submissions
    (user_id, filename, file_path)
    VALUES (?, ?, ?)
");

$filename = basename($uploadedFile);
$filePath = $uploadedFile;

$stmt->execute([
    $userId,
    $filename,
    $filePath
]);

$submissionId = $conn->lastInsertId();

/*
|--------------------------------------------------------------------------
| STEP 2 - AST ANALYSIS
|--------------------------------------------------------------------------
*/

$astOutput =
$engineDir . DIRECTORY_SEPARATOR . 'test-output.json';

$astCommand =
'"' . $pythonPath . '" "' .
$engineDir . DIRECTORY_SEPARATOR .
'ast_analyzer.py" "' .
$uploadedFile .
'" > "' .
$astOutput .
'"';

shell_exec($astCommand);

$analysis =
json_decode(
    file_get_contents($astOutput),
    true
);

if (!$analysis)
{
    die(json_encode([
        "status" => "error",
        "message" => "AST analysis failed"
    ]));
}

/*
|--------------------------------------------------------------------------
| STEP 3 - COMPLIANCE
|--------------------------------------------------------------------------
*/

$complianceOutput =
$engineDir . DIRECTORY_SEPARATOR .
'compliance_report.json';

$complianceCommand =
'"' . $pythonPath . '" "' .
$engineDir . DIRECTORY_SEPARATOR .
'compliance_engine.py" --input "' .
$astOutput .
'" > "' .
$complianceOutput .
'"';

shell_exec($complianceCommand);

/*
|--------------------------------------------------------------------------
| STEP 4 - FINAL REPORT
|--------------------------------------------------------------------------
*/

$finalOutput =
$engineDir . DIRECTORY_SEPARATOR .
'final_report.json';

$auditCommand =
'"' . $pythonPath . '" "' .
$engineDir . DIRECTORY_SEPARATOR .
'audit_report_generator.py" --input "' .
$complianceOutput .
'" > "' .
$finalOutput .
'"';

shell_exec($auditCommand);

$report =
json_decode(
    file_get_contents($finalOutput),
    true
);

if (!$report)
{
    die(json_encode([
        "status" => "error",
        "message" => "Final report generation failed"
    ]));
}

/*
|--------------------------------------------------------------------------
| STEP 5 - SAVE AUDIT REPORT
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
?,
?,
?,
?,
?
)
");

$stmt->execute([
    $submissionId,
    $report['coverage_percentage'],
    $report['compliance_score'],
    $report['compliance_level'],
    $report['audit_summary']
]);

$reportId = $conn->lastInsertId();

/*
|--------------------------------------------------------------------------
| STEP 6 - SAVE DETECTED TOPICS
|--------------------------------------------------------------------------
*/

if (isset($analysis['detected_topics']))
{
    foreach ($analysis['detected_topics'] as $topic)
    {
        $evidence = '';

        if (
            isset($analysis['evidence']) &&
            isset($analysis['evidence'][$topic])
        )
        {
            $evidence =
            implode(
                ', ',
                $analysis['evidence'][$topic]
            );
        }

        $stmt =
        $conn->prepare("
        INSERT INTO detected_topics
        (
        report_id,
        topic_name,
        evidence
        )
        VALUES
        (
        ?,
        ?,
        ?
        )
        ");

$stmt->execute([
    $reportId,
    $topic,
    $evidence
]);
    }
}

/*
|--------------------------------------------------------------------------
| DONE
|--------------------------------------------------------------------------
*/

echo json_encode([
    "status" => "success",
    "submission_id" => $submissionId,
    "report_id" => $reportId,
    "detected_topics_saved" =>
        count($analysis['detected_topics']),
    "report" => $report
], JSON_PRETTY_PRINT);