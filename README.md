# Example Ledger

Turn changes to CLI option vocabularies into a migration queue for published examples.

A documentation maintainer is changing --out to --dest through an older intermediate name. Some examples already include the final option, so a bulk replacement would create duplicates.

## Review option changes by argument

Added a source-preserving tokenizer for simple quoted literals and a per-option migration audit. The command run --file="draft report.txt" becomes run --dest="draft report.txt". A quoted argument containing use --file stays unchanged.

Added first-error diagnostics with argument position, column, literal token and reason for unsupported command syntax.

![Example Ledger offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `tokens` in Results. Find each long option with its one-based example and argument number. Inspect every line marked review in the queue before copying anything. Literal quoted values retain their original spacing.

Use syntaxReview to find the first token that prevents a preview. Arguments count the command name as one. Column uses one-based UTF-16 positions. A blank command reports argument zero.

The restricted grammar accepts simple text and spaces inside quotes. It withholds ambiguous forms, pipelines, escapes and shell expansion. Nothing is executed. The diagnostic covers the first syntax problem per example. Rename conflicts and removed options stay in queue and tokens. No command is executed.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**The legacy option gets a replacement** — Map --legacy to --compat. Old now gets the preview “run --compat”, while Help still has a duplicate --dest and no preview.

Choose **Compare examples** to load the second case and inspect `queue`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Inspect commands containing a standalone double dash manually. Later words are positional arguments even if they resemble renamed options.

## Input reference

- **`rules`** · flag is an exact long option, next is its replacement or empty text for removal.
  
  Headers — `flag`, `next`
- **`examples`** · page is a source reference and command is one line containing space-separated tokens.
  
  Headers — `page`, `command`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `queue` · 3 sample rows
- `paths` · 3 sample rows
- `tokens` · 4 sample rows
- `syntaxReview` · 0 sample rows

First row of `tokens` from the included example

```json
{
  "example": 1,
  "page": "Intro",
  "argument": 2,
  "option": "--file",
  "destination": "--dest",
  "action": "rewrite",
  "review": false
}
```

Review the page queue with the writer. Try another mapping and compare unresolved examples before copying any text.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv tokens
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace rules=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `example-ledger --demo`. Remove it with `npm uninstall --global example-ledger`.

## Method and limits

Trace replacement chains including equals-style values, detect cycles and removals, and flag duplicate resulting options. Preserve simple literal quoted values. Hold unsupported syntax such as substitutions, mixed quoting or pipelines for review. Preserve the old command and issue a preview only for supported unambiguous examples.

This deliberately limited tokenizer never executes a command. Option values, positional semantics and shell quoting need human review.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
