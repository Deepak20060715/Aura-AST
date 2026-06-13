"""
ast_analyzer.py
---------------
Aura-AST: Curriculum-Aware Code Verification & AI Ethics Audit Engine

Parses a Python source file using the `ast` module (no regex), extracts
imported modules, class references, and function/attribute calls, then
cross-references every finding against curriculum_signatures.json to
produce a structured JSON report with coverage score and per-topic evidence.

Usage:
    python ast_analyzer.py <source_file.py> [--signatures curriculum_signatures.json]

Author:  Senior Python Static Analysis Engineer
"""

from __future__ import annotations

import ast
import json
import logging
import sys
from argparse import ArgumentParser, Namespace
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s | %(name)s | %(message)s",
    stream=sys.stderr,
)
logger = logging.getLogger("aura_ast")


# ---------------------------------------------------------------------------
# Data structures
# ---------------------------------------------------------------------------


@dataclass
class ExtractedSymbols:
    """All symbol categories extracted from a single Python source file."""

    # Raw module names found in `import X` and `from X import Y` statements.
    imports: list[str] = field(default_factory=list)

    # Names referenced in class-definition bases, decorator lists, and
    # standalone Name/Attribute nodes that look like type annotations or
    # class instantiations  (e.g. `nn.Module`, `Dataset`).
    classes: list[str] = field(default_factory=list)

    # Names referenced in Call nodes — both bare calls (`relu(x)`) and
    # attribute calls (`torch.sigmoid(x)` → recorded as `sigmoid`).
    functions: list[str] = field(default_factory=list)

    # String literals and Name identifiers used as keyword arguments or
    # inside subscripts — captures DSL-style keywords such as
    # `loss="cross_entropy"` or `activation="gelu"`.
    keywords: list[str] = field(default_factory=list)


@dataclass
class AnalysisReport:
    """Final output structure serialised to JSON."""

    detected_topics: list[str] = field(default_factory=list)
    coverage_score: float = 0.0
    evidence: dict[str, list[str]] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {
            "detected_topics": self.detected_topics,
            "coverage_score": round(self.coverage_score, 4),
            "evidence": self.evidence,
        }


# ---------------------------------------------------------------------------
# AST visitor — symbol extraction
# ---------------------------------------------------------------------------


class SymbolExtractor(ast.NodeVisitor):
    """
    Single-pass AST visitor that populates an ExtractedSymbols instance.

    Design principles
    -----------------
    * Every category is populated independently so callers can use whichever
      subsets they need.
    * Only the `ast` module is used — no regex, no string manipulation of
      source text.
    * Dotted names (e.g. `torch.nn.Linear`) are expanded so both the root
      (`torch`) and the leaf (`Linear`) are recorded.
    """

    def __init__(self) -> None:
        self.symbols = ExtractedSymbols()
        # Track aliases introduced by `import X as Y` so we can resolve
        # `Y.foo` back to `X.foo` later if needed.
        self._alias_map: dict[str, str] = {}

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    def _dotted_name(self, node: ast.expr) -> str:
        """
        Recursively reconstruct a dotted name from an Attribute or Name node.
        Returns an empty string when the node shape is unexpected.
        """
        if isinstance(node, ast.Name):
            return node.id
        if isinstance(node, ast.Attribute):
            prefix = self._dotted_name(node.value)
            return f"{prefix}.{node.attr}" if prefix else node.attr
        return ""

    def _leaf_name(self, node: ast.expr) -> str:
        """Return only the rightmost component of a dotted expression."""
        full = self._dotted_name(node)
        return full.split(".")[-1] if full else ""

    def _record_call_name(self, node: ast.expr) -> None:
        """
        Extract and store the callable name from the `func` sub-node of a
        Call node, covering bare names and attribute accesses.
        """
        if isinstance(node, ast.Name):
            self.symbols.functions.append(node.id)
        elif isinstance(node, ast.Attribute):
            # Record the attribute itself (e.g. `Linear` from `nn.Linear(…)`)
            self.symbols.functions.append(node.attr)
            # Also record full dotted form for richer matching
            full = self._dotted_name(node)
            if full:
                self.symbols.functions.append(full)

    # ------------------------------------------------------------------
    # Import visitors
    # ------------------------------------------------------------------

    def visit_Import(self, node: ast.Import) -> None:  # noqa: N802
        """Handle `import X`, `import X as Y`, `import X.Y.Z`."""
        for alias in node.names:
            # Record the top-level package and the full dotted name.
            top_level = alias.name.split(".")[0]
            self.symbols.imports.append(alias.name)
            if top_level != alias.name:
                self.symbols.imports.append(top_level)
            # Track alias → real name mapping.
            if alias.asname:
                self._alias_map[alias.asname] = alias.name
        self.generic_visit(node)

    def visit_ImportFrom(self, node: ast.ImportFrom) -> None:  # noqa: N802
        """Handle `from X import Y`, `from X import Y as Z`."""
        module = node.module or ""
        if module:
            self.symbols.imports.append(module)
            self.symbols.imports.append(module.split(".")[0])
        for alias in node.names:
            # The imported name itself may be a class or function.
            self.symbols.classes.append(alias.name)
            self.symbols.functions.append(alias.name)
            if alias.asname:
                self._alias_map[alias.asname] = alias.name
        self.generic_visit(node)

    # ------------------------------------------------------------------
    # Class definition visitor
    # ------------------------------------------------------------------

    def visit_ClassDef(self, node: ast.ClassDef) -> None:  # noqa: N802
        """
        Capture base classes of every class definition, e.g.:
            class MyNet(nn.Module): …  →  records `Module`, `nn.Module`
        """
        self.symbols.classes.append(node.name)
        for base in node.bases:
            leaf = self._leaf_name(base)
            full = self._dotted_name(base)
            if leaf:
                self.symbols.classes.append(leaf)
            if full and full != leaf:
                self.symbols.classes.append(full)
        # Decorators on class definitions
        for dec in node.decorator_list:
            leaf = self._leaf_name(dec)
            if leaf:
                self.symbols.classes.append(leaf)
        self.generic_visit(node)

    # ------------------------------------------------------------------
    # Call visitor
    # ------------------------------------------------------------------

    def visit_Call(self, node: ast.Call) -> None:  # noqa: N802
        """
        Record every function/constructor call.
        Keyword argument values that are string literals or names are
        captured as 'keywords' (DSL patterns like `loss='cross_entropy'`).
        """
        self._record_call_name(node.func)

        for kw in node.keywords:
            val = kw.value
            if isinstance(val, ast.Constant) and isinstance(val.value, str):
                self.symbols.keywords.append(val.value)
            elif isinstance(val, ast.Name):
                self.symbols.keywords.append(val.id)

        self.generic_visit(node)

    # ------------------------------------------------------------------
    # Subscript / Attribute visitors — pick up type-annotation patterns
    # ------------------------------------------------------------------

    def visit_Attribute(self, node: ast.Attribute) -> None:  # noqa: N802
        """
        Records attribute references that aren't part of calls, e.g.
        `model.training`, `torch.float32`.
        """
        self.symbols.functions.append(node.attr)
        self.generic_visit(node)

    def visit_Name(self, node: ast.Name) -> None:  # noqa: N802
        """
        Records bare name references for class/type annotations and
        standalone usage like `criterion = CrossEntropyLoss()`.
        """
        # Only Load context is meaningful for references (not assignments).
        if isinstance(node.ctx, ast.Load):
            self.symbols.classes.append(node.id)
        self.generic_visit(node)

    # ------------------------------------------------------------------
    # String constants used as keyword / config values
    # ------------------------------------------------------------------

    def visit_Constant(self, node: ast.Constant) -> None:  # noqa: N802
        """Capture string constants that may match signature keywords."""
        if isinstance(node.value, str):
            self.symbols.keywords.append(node.value)
        self.generic_visit(node)


# ---------------------------------------------------------------------------
# Source parsing
# ---------------------------------------------------------------------------


def parse_source(source_path: Path) -> ast.Module | None:
    """
    Read and parse a Python source file.

    Returns the AST module on success, or None if the file cannot be read or
    contains a syntax error (error is logged but not re-raised so callers can
    produce a graceful partial result).
    """
    try:
        source_code = source_path.read_text(encoding="utf-8")
    except OSError as exc:
        logger.error("Cannot read source file '%s': %s", source_path, exc)
        return None

    try:
        tree = ast.parse(source_code, filename=str(source_path))
        logger.info("Parsed '%s' successfully.", source_path.name)
        return tree
    except SyntaxError as exc:
        logger.error(
            "Syntax error in '%s' at line %s: %s",
            source_path.name,
            exc.lineno,
            exc.msg,
        )
        return None


def extract_symbols(tree: ast.Module) -> ExtractedSymbols:
    """Run the SymbolExtractor visitor over a parsed AST and return results."""
    visitor = SymbolExtractor()
    visitor.visit(tree)

    # Deduplicate while preserving order (Python 3.7+ dict insertion order).
    symbols = visitor.symbols
    symbols.imports = list(dict.fromkeys(symbols.imports))
    symbols.classes = list(dict.fromkeys(symbols.classes))
    symbols.functions = list(dict.fromkeys(symbols.functions))
    symbols.keywords = list(dict.fromkeys(symbols.keywords))

    logger.debug(
        "Extracted — imports: %d, classes: %d, functions: %d, keywords: %d",
        len(symbols.imports),
        len(symbols.classes),
        len(symbols.functions),
        len(symbols.keywords),
    )
    return symbols


# ---------------------------------------------------------------------------
# Signature loading
# ---------------------------------------------------------------------------


def load_signatures(sig_path: Path) -> dict[str, dict[str, list[str]]]:
    """
    Load and validate curriculum_signatures.json.

    Expected shape:
        {
          "signatures": {
            "<TopicName>": {
              "imports":   [...],
              "classes":   [...],
              "functions": [...],
              "keywords":  [...]
            }
          }
        }

    Returns the inner `signatures` dict, or an empty dict on failure.
    """
    try:
        raw = json.loads(sig_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        logger.error("Cannot load signatures from '%s': %s", sig_path, exc)
        return {}

    signatures = raw.get("signatures", {})
    if not isinstance(signatures, dict):
        logger.error("'signatures' key must map to an object in '%s'.", sig_path)
        return {}

    logger.info("Loaded %d curriculum topic(s) from '%s'.", len(signatures), sig_path.name)
    return signatures


# ---------------------------------------------------------------------------
# Matching engine
# ---------------------------------------------------------------------------


def _match_category(
    detected: list[str],
    signature_items: list[str],
) -> list[str]:
    """
    Return the subset of `signature_items` that appear in `detected`.

    Matching is case-sensitive and exact (no substring or fuzzy logic) so
    that false positives are minimised.  Both lists are converted to sets for
    O(1) lookup.
    """
    detected_set = set(detected)
    return [item for item in signature_items if item in detected_set]


def match_topics(
    symbols: ExtractedSymbols,
    signatures: dict[str, dict[str, list[str]]],
) -> tuple[list[str], dict[str, list[str]]]:
    """
    Compare extracted symbols against every curriculum topic.

    Returns
    -------
    detected_topics : list[str]
        Names of topics for which at least one evidence item was found.
    evidence : dict[str, list[str]]
        Maps each detected topic to the list of matching symbol names that
        justify the detection.
    """
    detected_topics: list[str] = []
    evidence: dict[str, list[str]] = {}

    category_map = {
        "imports": symbols.imports,
        "classes": symbols.classes,
        "functions": symbols.functions,
        "keywords": symbols.keywords,
    }

    for topic, sig in signatures.items():
        topic_evidence: list[str] = []

        for category, detected_list in category_map.items():
            sig_items: list[str] = sig.get(category, [])
            matches = _match_category(detected_list, sig_items)
            topic_evidence.extend(matches)

        # Deduplicate evidence items while preserving order.
        topic_evidence = list(dict.fromkeys(topic_evidence))

        if topic_evidence:
            detected_topics.append(topic)
            evidence[topic] = topic_evidence
            logger.debug("Topic '%s' matched — evidence: %s", topic, topic_evidence)

    return detected_topics, evidence


# ---------------------------------------------------------------------------
# Coverage score
# ---------------------------------------------------------------------------


def compute_coverage_score(
    detected_topics: list[str],
    signatures: dict[str, dict[str, list[str]]],
) -> float:
    """
    Compute a normalised coverage score in [0.0, 1.0].

    Score = detected_topic_count / total_topic_count

    Returns 0.0 when the signature set is empty to avoid division by zero.
    """
    total = len(signatures)
    if total == 0:
        return 0.0
    return len(detected_topics) / total


# ---------------------------------------------------------------------------
# Orchestrator
# ---------------------------------------------------------------------------


def analyze(
    source_path: Path,
    signatures_path: Path,
) -> AnalysisReport:
    """
    End-to-end analysis pipeline.

    1. Parse the Python source file into an AST.
    2. Extract symbols via AST visitor.
    3. Load curriculum signatures.
    4. Match symbols against signatures.
    5. Compute coverage score.
    6. Return a structured AnalysisReport.

    Syntax errors or missing files produce a report with empty/zero fields
    rather than an unhandled exception — the caller decides how to surface
    those failures.
    """
    report = AnalysisReport()

    # Step 1 — parse
    tree = parse_source(source_path)
    if tree is None:
        logger.warning("Analysis aborted due to parse failure.")
        return report

    # Step 2 — extract
    symbols = extract_symbols(tree)

    # Step 3 — load signatures
    signatures = load_signatures(signatures_path)
    if not signatures:
        logger.warning("No signatures loaded; report will be empty.")
        return report

    # Step 4 — match
    detected_topics, evidence = match_topics(symbols, signatures)

    # Step 5 — score
    coverage_score = compute_coverage_score(detected_topics, signatures)

    # Step 6 — assemble report
    report.detected_topics = detected_topics
    report.coverage_score = coverage_score
    report.evidence = evidence

    return report


# ---------------------------------------------------------------------------
# CLI entry point
# ---------------------------------------------------------------------------


def build_arg_parser() -> ArgumentParser:
    parser = ArgumentParser(
        prog="ast_analyzer",
        description=(
            "Aura-AST: Curriculum-Aware Code Verification & AI Ethics Audit Engine.\n"
            "Parses a Python source file and scores it against curriculum signatures."
        ),
    )
    parser.add_argument(
        "source",
        type=Path,
        help="Path to the Python source file (.py) to analyse.",
    )
    parser.add_argument(
        "--signatures",
        type=Path,
        default=Path("curriculum_signatures.json"),
        metavar="PATH",
        help="Path to curriculum_signatures.json (default: ./curriculum_signatures.json).",
    )
    parser.add_argument(
        "--indent",
        type=int,
        default=2,
        metavar="N",
        help="JSON indentation level for output (default: 2).",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=None,
        metavar="PATH",
        help="Write JSON report to this file instead of stdout.",
    )
    parser.add_argument(
        "--verbose",
        action="store_true",
        help="Enable DEBUG-level logging.",
    )
    return parser


def run(args: Namespace) -> int:
    """
    Execute the CLI workflow.  Returns an exit code (0 = success, 1 = error).
    """
    if args.verbose:
        logging.getLogger().setLevel(logging.DEBUG)

    source_path: Path = args.source
    sig_path: Path = args.signatures

    if not source_path.exists():
        logger.error("Source file not found: '%s'", source_path)
        return 1
    if not sig_path.exists():
        logger.error("Signatures file not found: '%s'", sig_path)
        return 1

    report = analyze(source_path, sig_path)
    output_json = json.dumps(report.to_dict(), indent=args.indent)

    if args.output:
        try:
            args.output.write_text(output_json, encoding="utf-8")
            logger.info("Report written to '%s'.", args.output)
        except OSError as exc:
            logger.error("Cannot write output file: %s", exc)
            return 1
    else:
        print(output_json)

    return 0


def main() -> None:
    parser = build_arg_parser()
    args = parser.parse_args()
    sys.exit(run(args))


if __name__ == "__main__":
    main()
