function check(ok, msg) {
  if (!ok) throw new Error(msg);
}
function unique(rows, k) {
  let m = new Map();
  for (const r of rows) {
    let id = r[k];
    check((typeof id !== "string" || id.trim()) && !m.has(id), "Blank or duplicate " + k + " " + id);
    m.set(id, r);
  }
  return m;
}
function label(a) {
  return a.join(", ");
}
export const example = {
  rules: [
    { flag: "--out", next: "--dest" },
    { flag: "--file", next: "--out" },
    { flag: "--legacy", next: "" },
  ],
  examples: [
    { page: "Intro", command: "run --file=data" },
    { page: "Help", command: "run --out a --dest b" },
    { page: "Old", command: "run --legacy" },
  ],
};
export function analyze({ rules, examples }) {
  let route = unique(rules, "flag");
  let flag = /^--[a-zA-Z0-9][a-zA-Z0-9-]*$/;
  for (let r of rules)
    check(flag.test(r.flag) && (!r.next || flag.test(r.next)), "Use exact long flag names");
  let steps = 0,
    remainingText = 10000000;
  function account(n) {
    check(
      (remainingText -= n) >= 0,
      "Expanded command details too large. Split the examples or shorten long names.",
    );
  }
  let paths = rules.map(({ flag }) => {
    let key = flag,
      seen = new Set();
    while (route.has(key) && !seen.has(key)) {
      check(++steps < 200000, "Too many renames");
      seen.add(key);
      key = route.get(key).next;
    }
    for (const id of seen) account(id.length + 3);
    account(key.length + 12);
    return {
      flag,
      target: key,
      chain: [...seen, key || "(removed)"].join(" → "),
      status: !key ? "removed" : seen.has(key) ? "cycle" : "rewrite",
    };
  });
  let index = unique(paths, "flag");
  const tokens = [],
    syntaxReview = [];
  const literal =
    /^(?:[a-zA-Z0-9_=./:+,@-]+|"[a-zA-Z0-9_ =./:+,@-]*"|'[a-zA-Z0-9_ =./:+,@-]*'|--[a-zA-Z0-9][a-zA-Z0-9-]*=(?:"[a-zA-Z0-9_ =./:+,@-]*"|'[a-zA-Z0-9_ =./:+,@-]*'))$/;
  function split(command) {
    const result = [];
    let start = 0,
      quote = "";
    for (let i = 0; i < command.length; i++) {
      const ch = command[i];
      if (quote) {
        if (quote === ch) quote = "";
      } else if (ch === "'" || ch === '"') quote = ch;
      else if (ch === " ") {
        result.push(command.slice(start, i));
        start = i + 1;
      }
    }
    result.push(command.slice(start));
    return result;
  }
  let queue = examples.map(({ page, command }, indexInFile) => {
    const issues = new Set(),
      seen = new Set();
    let reported = false,
      position = 0;
    function report(argument, start, token, reason) {
      if (reported) return;
      reported = true;
      syntaxReview.push({ example: indexInFile + 1, page, argument, column: start + 1, token, reason });
    }
    if (!command.trim()) {
      issues.add("unsupported syntax");
      report(0, 0, "", "blank command");
    }
    let positional = false,
      argument = 0;
    const start = tokens.length;
    const preview = split(command)
      .map((word) => {
        const column = position;
        position += word.length + 1;
        if (!word) return "";
        argument++;
        if (!literal.test(word) || /^["']--/.test(word)) {
          let open = "";
          for (const ch of word) {
            if (open) {
              if (open === ch) open = "";
            } else if (ch === '"' || ch === "'") open = ch;
          }
          report(
            argument,
            column,
            word,
            open
              ? "unfinished quote"
              : /^["']--/.test(word)
                ? "quoted option"
                : /[\t\r\n]/.test(word)
                  ? "unsupported whitespace"
                  : /["']/.test(word)
                    ? "unsupported quote or value"
                    : "unsupported literal character",
          );
          issues.add("unsupported syntax");
          return word;
        }
        if (positional || !word.startsWith("--")) return word;
        if (word === "--") {
          positional = true;
          issues.add("end of options (--), later arguments are positional");
          return word;
        }
        const key = word.split("=")[0],
          r = index.get(key);
        if (!flag.test(key)) {
          issues.add("unsupported option");
          report(argument, column, word, "invalid long option name");
        }
        if (r && r.status !== "rewrite") issues.add(key + " " + r.status);
        const dest = r?.target || key;
        account(page.length + dest.length * 3 + key.length);
        const duplicate = seen.has(dest);
        if (duplicate) issues.add("duplicate " + dest);
        seen.add(dest);
        check(tokens.length < 100000, "Over 100,000 option occurrences. Split the examples.");
        tokens.push({
          example: indexInFile + 1,
          page,
          argument,
          option: key,
          destination: r ? (r.status === "rewrite" ? dest : "") : dest,
          action: duplicate ? "duplicate" : (r?.status ?? "keep"),
          review: false,
        });
        return dest + word.slice(key.length);
      })
      .join(" ");
    if (issues.size) for (let i = start; i < tokens.length; i++) tokens[i].review = true;
    return {
      page,
      command,
      status: issues.size ? label([...issues]) : preview === command ? "unchanged" : "proposed",
      preview: issues.size ? "" : preview,
    };
  });
  return { queue, paths, tokens, syntaxReview };
}
