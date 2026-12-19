#!/usr/bin/env python3
"""Human read-only data harness for the autoresearch lab.

UNCONFIGURED. Fail closed. This file always exits 2.
Agents do not edit it. A human may replace it after approving research/program.md.
"""

from __future__ import annotations

import sys
from pathlib import Path

PROGRAM = Path(__file__).resolve().parent.parent / "program.md"
APPROVAL_LINE = "gate: APPROVED"


def program_gate_approved(program_path: Path = PROGRAM) -> bool:
    """True only when program.md contains the exact approval line."""
    if not program_path.is_file():
        return False
    text = program_path.read_text(encoding="utf-8")
    return any(line.strip() == APPROVAL_LINE for line in text.splitlines())


def main() -> int:
    if program_gate_approved():
        gate = "program.md gate is open, but this harness still has no dataset wiring"
    else:
        gate = "program.md gate is not approved (DRAFT/BLOCKED)"
    print(
        "prepare.py: UNCONFIGURED\n"
        f"{gate}.\n"
        "Refusing to download sources, write raw/, edit locked provenance, "
        "invent a metric, or append results.tsv.\n"
        "Exit 2.",
        file=sys.stderr,
    )
    return 2


if __name__ == "__main__":
    sys.exit(main())
