# Example Ledger

Engineering and data · Product report · Version 0.2.0 · 15 December 2026

**Turn changes to CLI option vocabularies into a migration queue for published examples.**

## Who would open it

A documentation maintainer is changing --out to --dest through an older intermediate name. Some examples already include the final option, so a bulk replacement would create duplicates.

## Review option changes by argument

A long-option migration routinely encounters examples such as run --file="draft report.txt". The first implementation rejected every quote and split arguments at spaces. A naïve relaxation could rewrite flag-like text inside a quoted value or produce a misleading preview for executable shell syntax.

Added a source-preserving tokenizer for simple quoted literals and a per-option migration audit.

Select `tokens` in **Results**. Find each long option with its one-based example and argument number. Inspect every line marked review in the queue before copying anything. Literal quoted values retain their original spacing.

**Worked example** — The command run --file="draft report.txt" becomes run --dest="draft report.txt". A quoted argument containing use --file stays unchanged.

## Research and comparison

* [Python · shlex](https://docs.python.org/3/library/shlex.html) — Shell-like lexical analysis can keep quoted strings together. The library distinguishes tokenization from the much broader job of interpreting a shell command.

* [Python · argparse](https://docs.python.org/3/library/argparse.html) — A double dash can end option processing. Tokens beginning with hyphens beyond that marker can be positional data and must be left alone.

The original graph correctly follows chained option renames and stops on cycles, removals and duplicate targets. Better source token boundaries let those checks handle common quoted literals while preserving a conservative preview policy.

## Design and verification for version 0.2

Support balanced, literal quoted values and preserve their original spacing and quoting in the preview. Add a token-level audit with argument position, original option, eventual destination and action. Keep unsupported syntax and ambiguous quoted switches on manual review.

Scan each line once, splitting only on unquoted spaces, maintaining the original source slices. Accept a restricted grammar for quoted values and simple standalone text. Reject unclosed quotes, escapes, substitutions, shell operators and suspicious option-name concatenation. Preserve the positional marker policy. Never execute commands.

**Check this case** — A chained --file="draft report.txt" must become --dest="draft report.txt" with the quoted part unchanged. A prose argument containing the words use --file stays literal. A pipeline, unclosed string or two switches resolving to --dest must withhold the proposed command.

Quotes are supported for simple literals only. Full shell grammars, platform-specific escapes, short option clusters and value arity remain outside the model. Check proposed commands against actual CLI documentation.

**Implementation limits** — The restricted grammar accepts simple text and spaces inside quotes. It withholds ambiguous forms, pipelines, escapes and shell expansion. Nothing is executed.

## Follow-up review

Added first-error diagnostics with argument position, column, literal token and reason for unsupported command syntax.

Use syntaxReview to find the first token that prevents a preview. Arguments count the command name as one. Column uses one-based UTF-16 positions. A blank command reports argument zero.

**Regression case** — A quoted value with spaces counts as one argument. The next pipe is reported at its exact column as argument three. Unclosed quotes and malformed options have separate reasons.

The diagnostic covers the first syntax problem per example. Rename conflicts and removed options stay in queue and tokens. No command is executed.

## Alternate example · The legacy option gets a replacement

Map --legacy to --compat. Old now gets the preview “run --compat”, while Help still has a duplicate --dest and no preview.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `queue` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Inspect commands containing a standalone double dash manually. Later words are positional arguments even if they resemble renamed options.

## Why build a separate tool

Track chained renames, conflicting switches and unsupported examples while previewing each suggested correction.

Try that task with [facebook/docusaurus](https://github.com/facebook/docusaurus) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`documentation examples stars:>=1000`](https://github.com/search?type=repositories&q=documentation+examples+stars%3A%3E%3D1000) returned 12 of up to 12 leads. [`docs migration stars:1..999`](https://github.com/search?type=repositories&q=docs+migration+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`rules`** — flag is an exact long option, next is its replacement or empty text for removal.

* **`examples`** — page is a source reference and command is one line containing space-separated tokens.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Trace replacement chains including equals-style values, detect cycles and removals, and flag duplicate resulting options. Preserve simple literal quoted values. Hold unsupported syntax such as substitutions, mixed quoting or pipelines for review. Preserve the old command and issue a preview only for supported unambiguous examples.

## What to do with the result

Review the page queue with the writer. Try another mapping and compare unresolved examples before copying any text.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`rules`** — `flag` (string), `next` (string)

* **`examples`** — `page` (string), `command` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`queue`** · 3 → 3 rows. `page`, `command`, `status`, `preview`.

* **`paths`** · 3 → 3 rows. `flag`, `target`, `chain`, `status`.

* **`tokens`** · 4 → 4 rows. `example`, `page`, `argument`, `option`, `destination`, `action`, `review`.

* **`syntaxReview`** · 0 → 0 rows. Empty in both examples.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

This deliberately limited tokenizer never executes a command. Option values, positional semantics and shell quoting need human review.

## Acceptance cases

A chained rename preserves an attached value. A removal blocks a preview. An existing replacement creates a duplicate warning.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Chained option
* Cycle
* Pipeline withheld
* The end-of-options marker prevents rewriting or checking later positional flags
* Renames preserve literal space and quoting
* Switches inside quoted prose are never inspected
* Unsupported syntax and conflicts stay on review
* Locate only the first unsupported token, counting quoted words as one
* Reject repeated very long rewrite targets before constructing a huge preview

## Pilot before broader release

Sample changed pages and compare reviewer time and missed conflicts with a global text replacement.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
