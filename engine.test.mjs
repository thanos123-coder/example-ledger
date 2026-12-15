import test from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";
test("chained option", () => {
  const x = structuredClone(example);
  let y = analyze(x);
  assert.equal(y.queue[0].preview, "run --dest=data");
  assert.match(y.queue[1].status, /duplicate/);
});
test("cycle", () => {
  const x = structuredClone(example);
  x.rules[0].next = "--file";
  assert.match(analyze(x).queue[0].status, /cycle/);
});
test("pipeline withheld", () => {
  const x = structuredClone(example);
  x.examples[0].command = "run --out | cat";
  assert.equal(analyze(x).queue[0].preview, "");
});

test("The end-of-options marker prevents rewriting or checking later positional flags", () => {
  const x = structuredClone(example);
  x.examples[0].command = "run --dest -- --out --legacy";
  const y = analyze(x).queue[0];
  assert.equal(y.preview, "");
  assert.match(y.status, /positional/);
  assert.doesNotMatch(y.status, /duplicate|removed|unsupported/);
});

test("renames preserve literal space and quoting", () => {
  const x = structuredClone(example);
  x.examples[0].command = 'run  --file="draft report.txt"   ';
  const y = analyze(x);
  assert.equal(y.queue[0].preview, 'run  --dest="draft report.txt"   ');
  assert.equal(y.tokens[0].argument, 2);
});
test("switches inside quoted prose are never inspected", () => {
  const x = structuredClone(example);
  x.examples = [{ page: "p", command: "run 'use --file here' --out 'a b'" }];
  const y = analyze(x);
  assert.equal(y.queue[0].preview, "run 'use --file here' --dest 'a b'");
  assert.equal(y.tokens.length, 1);
});
test("unsupported syntax and conflicts stay on review", () => {
  for (const command of [
    'run --out="test',
    'run "--out"',
    'run --out="a" --dest b',
    'run --out="x|y"',
    'run --out="$(echo)"',
    "run --o'ut'",
  ]) {
    const y = analyze({ rules: example.rules, examples: [{ page: "p", command }] });
    assert.equal(y.queue[0].preview, "");
    assert.ok(y.tokens.every((t) => t.review));
  }
});

test("locate only the first unsupported token, counting quoted words as one", () => {
  const x = structuredClone(example);
  x.examples = [
    { page: "Doc", command: 'run  --file="a b"  |  --file=two' },
    { page: "Doc", command: "run --broken=value 'open" },
    { page: "Doc", command: "   " },
    { page: "Doc", command: "run --=bad" },
  ];
  const y = analyze(x);
  assert.deepEqual(
    y.syntaxReview.map((r) => [r.example, r.argument, r.reason]),
    [
      [1, 3, "unsupported literal character"],
      [2, 3, "unfinished quote"],
      [3, 0, "blank command"],
      [4, 2, "invalid long option name"],
    ],
  );
  assert.equal(y.syntaxReview[0].column, x.examples[0].command.indexOf("|") + 1);
  assert.ok(y.queue.every((r) => r.preview === ""));
});
test("reject repeated very long rewrite targets before constructing a huge preview", () => {
  const x = {
    rules: [{ flag: "--x", next: "--" + "y".repeat(9000) }],
    examples: [{ page: "Page", command: "run" + " --x".repeat(500) }],
  };
  assert.throws(() => analyze(x), /Expanded command/);
});
