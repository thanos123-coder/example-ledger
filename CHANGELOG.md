# Changes

## 0.2.0 · 15 December 2026

Added a source-preserving tokenizer for simple quoted literals and a per-option migration audit.

The command run --file="draft report.txt" becomes run --dest="draft report.txt". A quoted argument containing use --file stays unchanged.

Added first-error diagnostics with argument position, column, literal token and reason for unsupported command syntax.

A quoted value with spaces counts as one argument. The next pipe is reported at its exact column as argument three. Unclosed quotes and malformed options have separate reasons.

Added file column mapping, row-level comparisons, redo, sortable results, static HTML reports and CLI comparisons. The original workspace schema is unchanged.

## 0.1.0 · Initial local edition

Turn changes to CLI option vocabularies into a migration queue for published examples. Includes offline editing, example inputs, CLI, result exports and automated checks.
