#!/usr/bin/env python3
"""Sole mutable experiment script.

UNCONFIGURED. Fail closed. This copy always exits 2 and records no metric.
Once a human approves research/program.md, an agent may edit this file and
only this file inside the lab. Until then, do not run an experiment.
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
        gate = "program.md gate is open, but train.py is still the UNCONFIGURED stub"
    else:
        gate = "program.md gate is not approved (DRAFT/BLOCKED)"
    print(
        "train.py: UNCONFIGURED\n"
        f"{gate}.\n"
        "Refusing to train, score, download sources, write raw/, "
        "edit locked provenance, invent a metric, or append results.tsv.\n"
        "prepare.py was not invoked.\n"
        "Exit 2.",
        file=sys.stderr,
    )
    return 2


if __name__ == "__main__":
    sys.exit(main())
