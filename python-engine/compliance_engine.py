"""
compliance_engine.py
====================
Aura-AST: Curriculum-Aware Code Verification & AI Ethics Audit Engine
Compliance Scoring Engine

Accepts AST analyzer output (detected_topics) and scores it against
a configurable expected curriculum, producing coverage percentage,
missing topics, compliance score, and a human-readable compliance level.

Usage (CLI):
    python compliance_engine.py --detected '{"detected_topics": ["PyTorch", "CNN"]}'
    python compliance_engine.py --input ast_output.json
    python compliance_engine.py --input ast_output.json --curriculum custom_curriculum.json
    python compliance_engine.py --input ast_output.json --output report.json
"""

import argparse
import json
import sys
from pathlib import Path
from typing import Optional


# ---------------------------------------------------------------------------
# Default curriculum topics (can be overridden via --curriculum flag)
# ---------------------------------------------------------------------------
DEFAULT_CURRICULUM: list[str] = [
    "PyTorch",
    "CNN",
    "Transformers",
    "HuggingFace",
    "LoRA",
    "PEFT",
    "QLoRA",
    "Stable Diffusion",
    "SDXL",
    "CUDA",
]

# ---------------------------------------------------------------------------
# Compliance level thresholds (inclusive lower bound → label)
# Evaluated in descending order; first match wins.
# ---------------------------------------------------------------------------
COMPLIANCE_LEVELS: list[tuple[int, str]] = [
    (90, "Excellent"),
    (70, "Good"),
    (50, "Moderate"),
    (0,  "Needs Improvement"),
]


# ---------------------------------------------------------------------------
# Core scoring logic
# ---------------------------------------------------------------------------

def normalise(topics: list[str]) -> list[str]:
    """Return a deduplicated, whitespace-stripped copy of a topic list."""
    seen: set[str] = set()
    result: list[str] = []
    for t in topics:
        cleaned = t.strip()
        if cleaned and cleaned not in seen:
            seen.add(cleaned)
            result.append(cleaned)
    return result


def compute_coverage_percentage(
    detected: list[str],
    curriculum: list[str],
) -> float:
    """
    Calculate what percentage of curriculum topics appear in detected topics.

    Case-sensitive comparison (mirrors how AST analyzer reports names).
    Returns a float in [0.0, 100.0].
    """
    if not curriculum:
        return 0.0

    detected_set = set(normalise(detected))
    curriculum_set = set(normalise(curriculum))
    covered = detected_set & curriculum_set
    return round(len(covered) / len(curriculum_set) * 100, 2)


def resolve_compliance_level(score: float) -> str:
    """
    Map a numeric compliance score to a human-readable level string.

    Thresholds (inclusive):
        90–100 → Excellent
        70–89  → Good
        50–69  → Moderate
        0–49   → Needs Improvement
    """
    for threshold, label in COMPLIANCE_LEVELS:
        if score >= threshold:
            return label
    return "Needs Improvement"


def compute_missing_topics(
    detected: list[str],
    curriculum: list[str],
) -> list[str]:
    """Return curriculum topics that are absent from the detected list."""
    detected_set = set(normalise(detected))
    return [t for t in normalise(curriculum) if t not in detected_set]


def score(
    ast_output: dict,
    curriculum: Optional[list[str]] = None,
) -> dict:
    """
    Primary entry point for the compliance engine.

    Parameters
    ----------
    ast_output  : dict  — output from ast_analyzer.py; must contain
                          a "detected_topics" key.
    curriculum  : list  — expected topics; defaults to DEFAULT_CURRICULUM.

    Returns
    -------
    dict with keys:
        coverage_percentage, compliance_score, compliance_level,
        detected_topics, missing_topics
    """
    if curriculum is None:
        curriculum = DEFAULT_CURRICULUM

    # --- Validate input structure -------------------------------------------
    if "detected_topics" not in ast_output:
        raise ValueError(
            "AST output must contain a 'detected_topics' key. "
            f"Received keys: {list(ast_output.keys())}"
        )

    detected: list[str] = ast_output["detected_topics"]

    if not isinstance(detected, list):
        raise TypeError(
            f"'detected_topics' must be a list, got {type(detected).__name__}."
        )

    # --- Compute metrics ----------------------------------------------------
    coverage_pct = compute_coverage_percentage(detected, curriculum)

    # Compliance score mirrors coverage percentage (single source of truth).
    # Extend here to incorporate weighted penalties / bonuses as needed.
    compliance_score = coverage_pct

    compliance_level = resolve_compliance_level(compliance_score)
    missing = compute_missing_topics(detected, curriculum)

    return {
        "coverage_percentage": coverage_pct,
        "compliance_score": compliance_score,
        "compliance_level": compliance_level,
        "detected_topics": normalise(detected),
        "missing_topics": missing,
    }


# ---------------------------------------------------------------------------
# I/O helpers
# ---------------------------------------------------------------------------

def load_json_file(path: str) -> dict:
    """Read and parse a JSON file, raising clear errors on failure."""
    file = Path(path)
    if not file.exists():
        raise FileNotFoundError(f"File not found: {path}")
    with file.open("r", encoding="utf-8") as fh:
        try:
            return json.load(fh)
        except json.JSONDecodeError as exc:
            raise ValueError(f"Invalid JSON in '{path}': {exc}") from exc


def load_curriculum_file(path: str) -> list[str]:
    """
    Load a custom curriculum from a JSON file.

    Accepts two formats:
        - A plain list:  ["PyTorch", "CNN", ...]
        - A dict with a "topics" key:  {"topics": ["PyTorch", "CNN", ...]}
    """
    data = load_json_file(path)
    if isinstance(data, list):
        return data
    if isinstance(data, dict) and "topics" in data:
        return data["topics"]
    raise ValueError(
        "Curriculum JSON must be a list or a dict with a 'topics' key."
    )


def write_json_output(result: dict, path: str) -> None:
    """Serialise result dict to a JSON file."""
    out = Path(path)
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", encoding="utf-8") as fh:
        json.dump(result, fh, indent=2)
    print(f"[compliance_engine] Report saved → {out.resolve()}", file=sys.stderr)


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="compliance_engine",
        description=(
            "Aura-AST Compliance Scoring Engine — "
            "scores AST analyzer output against a curriculum."
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Inline JSON string
  python compliance_engine.py --detected '{"detected_topics": ["PyTorch", "CNN"]}'

  # From ast_analyzer output file
  python compliance_engine.py --input ast_output.json

  # Custom curriculum
  python compliance_engine.py --input ast_output.json --curriculum my_curriculum.json

  # Save report to file
  python compliance_engine.py --input ast_output.json --output compliance_report.json
        """,
    )

    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument(
        "--input", "-i",
        metavar="FILE",
        help="Path to a JSON file produced by ast_analyzer.py.",
    )
    source.add_argument(
        "--detected", "-d",
        metavar="JSON",
        help='Inline JSON string, e.g. \'{"detected_topics": ["PyTorch"]}\'.',
    )

    parser.add_argument(
        "--curriculum", "-c",
        metavar="FILE",
        help=(
            "Path to a custom curriculum JSON file "
            "(list of topic strings, or {\"topics\": [...]}). "
            "Defaults to the built-in 10-topic curriculum."
        ),
    )
    parser.add_argument(
        "--output", "-o",
        metavar="FILE",
        help="Write the compliance report to this JSON file (optional).",
    )
    parser.add_argument(
        "--pretty",
        action="store_true",
        default=True,
        help="Pretty-print JSON to stdout (default: true).",
    )
    return parser


def main(argv: Optional[list[str]] = None) -> int:
    """
    CLI entry point.

    Returns an exit code:
        0 — success
        1 — input / processing error
    """
    parser = build_arg_parser()
    args = parser.parse_args(argv)

    # --- Load AST output ----------------------------------------------------
    try:
        if args.input:
            ast_output = load_json_file(args.input)
        else:
            try:
                ast_output = json.loads(args.detected)
            except json.JSONDecodeError as exc:
                raise ValueError(f"Invalid inline JSON: {exc}") from exc
    except (FileNotFoundError, ValueError) as exc:
        print(f"[compliance_engine] ERROR loading input: {exc}", file=sys.stderr)
        return 1

    # --- Load optional custom curriculum ------------------------------------
    curriculum = None
    if args.curriculum:
        try:
            curriculum = load_curriculum_file(args.curriculum)
        except (FileNotFoundError, ValueError) as exc:
            print(
                f"[compliance_engine] ERROR loading curriculum: {exc}",
                file=sys.stderr,
            )
            return 1

    # --- Run scoring --------------------------------------------------------
    try:
        result = score(ast_output, curriculum=curriculum)
    except (ValueError, TypeError) as exc:
        print(f"[compliance_engine] ERROR during scoring: {exc}", file=sys.stderr)
        return 1

    # --- Emit output --------------------------------------------------------
    indent = 2 if args.pretty else None
    print(json.dumps(result, indent=indent))

    if args.output:
        try:
            write_json_output(result, args.output)
        except OSError as exc:
            print(
                f"[compliance_engine] ERROR writing output file: {exc}",
                file=sys.stderr,
            )
            return 1

    return 0


# ---------------------------------------------------------------------------
# Script entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    sys.exit(main())
