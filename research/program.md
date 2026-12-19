# Program

gate: BLOCKED
status: DRAFT

This file is human read-only. Agents do not edit it. The autoresearch loop stays shut until a human approves every unset item below and opens the gate using the line defined in `AGENTS.md`. This file does not contain that approval line.

`lab/prepare.py` and `lab/train.py` are UNCONFIGURED. They exit 2. They do not download data, write `raw/`, edit the locked provenance files, invent a metric, or append `lab/results.tsv`.

## Objective

UNSET.

Context a human may adopt or reject, not an approval: `research-brief.md` scopes a survey of the history of religion and the present religious landscape. That brief is locked provenance for a later writing pass. It is not an experiment objective, and its questions are not a metric.

## Metric

UNSET.

No metric is defined. Do not invent one, and do not borrow a metric from another project. The `metric` column in `lab/results.tsv` stays empty until this section names the metric and the gate is open.

## Dataset

UNSET.

`raw/` holds no source documents. Only a human places originals there. Agents do not download, scrape, or copy sources into `raw/`.

## Harness

UNSET.

`lab/prepare.py` is the human read-only harness. It is UNCONFIGURED. Agents do not modify it.

## Time

UNSET.

No time budget is set.

## Memory

UNSET.

No memory budget is set. Nothing in this lab has measured `memory_gb`.

## Required before any run

The gate stays BLOCKED until the human has approved all of these:

- objective
- metric
- dataset
- harness
- time
- memory
