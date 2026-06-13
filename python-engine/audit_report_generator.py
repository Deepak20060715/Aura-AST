"""
audit_report_generator.py
=========================
Aura-AST: Curriculum-Aware Code Verification & AI Ethics Audit Engine
Audit Report Generator

Consumes the JSON output from compliance_engine.py and produces a
structured audit report containing a plain-English summary, all
compliance metrics, and actionable per-topic recommendations.

Usage (CLI):
    python audit_report_generator.py --input compliance_report.json
    python audit_report_generator.py --detected '{"coverage_percentage": 20, ...}'
    python audit_report_generator.py --input compliance_report.json --output audit.json
    python audit_report_generator.py --input compliance_report.json --no-pretty
"""

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional


# ---------------------------------------------------------------------------
# Recommendation catalogue
# Maps a missing topic (exact match first, fallback applied for unknowns)
# ---------------------------------------------------------------------------

TOPIC_RECOMMENDATIONS: dict[str, str] = {
    "Transformers":      "Implement Transformer-based architectures.",
    "LoRA":              "Include LoRA fine-tuning concepts.",
    "SDXL":              "Add SDXL pipeline implementation.",
    "HuggingFace":       "Integrate HuggingFace model hub and pipeline APIs.",
    "PEFT":              "Explore Parameter-Efficient Fine-Tuning (PEFT) techniques.",
    "QLoRA":             "Study quantised LoRA (QLoRA) for memory-efficient training.",
    "Stable Diffusion":  "Add Stable Diffusion inference and pipeline implementation.",
    "CUDA":              "Cover CUDA programming and GPU acceleration fundamentals.",
    "PyTorch":           "Introduce PyTorch tensors, autograd, and model training loops.",
    "CNN":               "Implement Convolutional Neural Network architectures.",
}

# Used for any missing topic not listed above
FALLBACK_RECOMMENDATION = "Review and implement curriculum concept."

# ---------------------------------------------------------------------------
# Audit summary templates keyed by compliance level
# ---------------------------------------------------------------------------

SUMMARY_TEMPLATES: dict[str, str] = {
    "Excellent": (
        "The submission demonstrates excellent curriculum coverage "
        "({coverage_percentage}% of required topics detected). "
        "All core concepts are addressed and the implementation is "
        "fully compliant with the expected curriculum."
    ),
    "Good": (
        "The submission shows good curriculum coverage "
        "({coverage_percentage}% of required topics detected). "
        "Most core concepts are present; minor gaps remain and should "
        "be addressed to reach full compliance."
    ),
    "Moderate": (
        "The submission achieves moderate curriculum coverage "
        "({coverage_percentage}% of required topics detected). "
        "Several important topics are missing. A focused review of the "
        "recommendations below is advised."
    ),
    "Needs Improvement": (
        "The submission has insufficient curriculum coverage "
        "({coverage_percentage}% of required topics detected). "
        "Significant curriculum gaps were found. Immediate attention to "
        "the missing topics and recommendations is strongly advised."
    ),
}

# Fallback if an unexpected compliance level arrives
SUMMARY_FALLBACK = (
    "Curriculum coverage stands at {coverage_percentage}%. "
    "Please review the missing topics and recommendations below."
)


# ---------------------------------------------------------------------------
# Core report-building logic
# ---------------------------------------------------------------------------

def build_recommendation(topic: str) -> dict[str, str]:
    """
    Return a recommendation dict for a single missing topic.

    Structure:
        { "topic": "<topic name>", "action": "<recommendation text>" }
    """
    action = TOPIC_RECOMMENDATIONS.get(topic, FALLBACK_RECOMMENDATION)
    return {"topic": topic, "action": action}


def build_recommendations(missing_topics: list[str]) -> list[dict[str, str]]:
    """
    Produce a recommendation entry for every missing topic.

    Returns an empty list when all curriculum topics are covered.
    """
    return [build_recommendation(t) for t in missing_topics]


def build_audit_summary(
    compliance_level: str,
    coverage_percentage: float,
    missing_topics: list[str],
) -> str:
    """
    Compose a plain-English audit summary from the compliance metrics.

    Interpolates coverage_percentage into the appropriate template and
    appends a missing-topic count sentence when gaps exist.
    """
    template = SUMMARY_TEMPLATES.get(compliance_level, SUMMARY_FALLBACK)
    summary = template.format(coverage_percentage=coverage_percentage)

    if missing_topics:
        count = len(missing_topics)
        noun = "topic" if count == 1 else "topics"
        summary += (
            f" {count} curriculum {noun} not detected: "
            + ", ".join(missing_topics) + "."
        )

    return summary


def generate_report(compliance_output: dict) -> dict:
    """
    Primary entry point — transforms compliance engine output into a
    full audit report.

    Parameters
    ----------
    compliance_output : dict
        JSON-parsed output from compliance_engine.py.  Required keys:
        coverage_percentage, compliance_score, compliance_level,
        detected_topics, missing_topics.

    Returns
    -------
    dict matching the canonical audit report schema.

    Raises
    ------
    ValueError  — if required keys are absent or types are wrong.
    """
    # --- Validate required keys -------------------------------------------
    required_keys = {
        "coverage_percentage": (int, float),
        "compliance_score":    (int, float),
        "compliance_level":    str,
        "detected_topics":     list,
        "missing_topics":      list,
    }

    for key, expected_types in required_keys.items():
        if key not in compliance_output:
            raise ValueError(
                f"Missing required key in compliance output: '{key}'. "
                f"Present keys: {list(compliance_output.keys())}"
            )
        if not isinstance(compliance_output[key], expected_types):
            raise TypeError(
                f"Key '{key}' must be {expected_types}, "
                f"got {type(compliance_output[key]).__name__}."
            )

    # --- Extract fields ------------------------------------------------------
    coverage_percentage: float = compliance_output["coverage_percentage"]
    compliance_score: float    = compliance_output["compliance_score"]
    compliance_level: str      = compliance_output["compliance_level"]
    detected_topics: list[str] = compliance_output["detected_topics"]
    missing_topics: list[str]  = compliance_output["missing_topics"]

    # --- Build report components --------------------------------------------
    audit_summary    = build_audit_summary(
        compliance_level, coverage_percentage, missing_topics
    )
    recommendations  = build_recommendations(missing_topics)

    # --- Assemble final report ----------------------------------------------
    return {
        "audit_summary":       audit_summary,
        "coverage_percentage": coverage_percentage,
        "compliance_score":    compliance_score,
        "compliance_level":    compliance_level,
        "detected_topics":     detected_topics,
        "missing_topics":      missing_topics,
        "recommendations":     recommendations,
        # ISO-8601 timestamp for traceability in CI/audit pipelines
        "generated_at":        datetime.now(timezone.utc).isoformat(),
    }


# ---------------------------------------------------------------------------
# I/O helpers
# ---------------------------------------------------------------------------

def load_json_file(path: str) -> dict:
    """Read and parse a JSON file with descriptive error messages."""
    file = Path(path)
    if not file.exists():
        raise FileNotFoundError(f"File not found: {path}")
    with file.open("r", encoding="utf-8") as fh:
        try:
            return json.load(fh)
        except json.JSONDecodeError as exc:
            raise ValueError(f"Invalid JSON in '{path}': {exc}") from exc


def write_json_file(data: dict, path: str) -> None:
    """Serialise a dict to a JSON file, creating parent directories."""
    out = Path(path)
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=2)
    print(
        f"[audit_report_generator] Report saved → {out.resolve()}",
        file=sys.stderr,
    )


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="audit_report_generator",
        description=(
            "Aura-AST Audit Report Generator — "
            "converts compliance engine output into a structured audit report."
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # From compliance_engine output file
  python audit_report_generator.py --input compliance_report.json

  # Inline JSON string
  python audit_report_generator.py --detected '{"coverage_percentage": 20, \
"compliance_score": 20, "compliance_level": "Needs Improvement", \
"detected_topics": ["PyTorch", "CNN"], "missing_topics": ["Transformers", "LoRA"]}'

  # Save audit report to file
  python audit_report_generator.py --input compliance_report.json --output audit.json

  # Compact (non-pretty) output
  python audit_report_generator.py --input compliance_report.json --no-pretty
        """,
    )

    # Mutually exclusive input sources
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument(
        "--input", "-i",
        metavar="FILE",
        help="Path to a JSON file produced by compliance_engine.py.",
    )
    source.add_argument(
        "--detected", "-d",
        metavar="JSON",
        help="Inline compliance engine JSON string.",
    )

    parser.add_argument(
        "--output", "-o",
        metavar="FILE",
        help="Write the audit report to this JSON file (optional).",
    )
    parser.add_argument(
        "--no-pretty",
        dest="pretty",
        action="store_false",
        default=True,
        help="Emit compact JSON instead of pretty-printed output.",
    )

    return parser


def main(argv: Optional[list[str]] = None) -> int:
    """
    CLI entry point.

    Exit codes:
        0 — success
        1 — input / processing error
    """
    parser = build_arg_parser()
    args = parser.parse_args(argv)

    # --- Load compliance output -------------------------------------------
    try:
        if args.input:
            compliance_output = load_json_file(args.input)
        else:
            try:
                compliance_output = json.loads(args.detected)
            except json.JSONDecodeError as exc:
                raise ValueError(f"Invalid inline JSON: {exc}") from exc
    except (FileNotFoundError, ValueError) as exc:
        print(
            f"[audit_report_generator] ERROR loading input: {exc}",
            file=sys.stderr,
        )
        return 1

    # --- Generate report --------------------------------------------------
    try:
        report = generate_report(compliance_output)
    except (ValueError, TypeError) as exc:
        print(
            f"[audit_report_generator] ERROR generating report: {exc}",
            file=sys.stderr,
        )
        return 1

    # --- Emit output ------------------------------------------------------
    indent = 2 if args.pretty else None
    print(json.dumps(report, indent=indent))

    if args.output:
        try:
            write_json_file(report, args.output)
        except OSError as exc:
            print(
                f"[audit_report_generator] ERROR writing output file: {exc}",
                file=sys.stderr,
            )
            return 1

    return 0


# ---------------------------------------------------------------------------
# Script entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    sys.exit(main())
