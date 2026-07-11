#!/usr/bin/env node

import { parseArgs } from "node:util";
import { install, restore, status } from "../src/patch.js";

const color = process.stdout.isTTY && !process.env.NO_COLOR;
const c = (code, text) => color ? `\x1b[${code}m${text}\x1b[0m` : text;
const reporter = event => {
  if (event.type === "info") console.log(`  ${c("2", event.label.padEnd(8))} ${event.value}`);
  if (event.type === "start") console.log(`  ${c("36", "◆")} ${event.label}…`);
  if (event.type === "done") console.log(`  ${c("32", "✓")} ${event.label} ${c("2", `(${(event.duration / 1000).toFixed(1)}s)`)}`);
  if (event.type === "fail") console.log(`  ${c("31", "✗")} ${event.label}`);
  if (event.type === "warning") console.log(`  ${c("33", "!")} ${event.label}`);
  if (event.type === "success") console.log(`\n${c("32;1", `  ✓ ${event.title}`)}\n  ${event.label}\n`);
};

const help = `codex-rtl — create a smart-RTL copy of ChatGPT/Codex

Usage:
  codex-rtl install [--in-place] [--source PATH] [--target PATH] [--force] [--no-launch]
  codex-rtl status  [--target PATH]
  codex-rtl restore [--in-place] [--target PATH]

The source app is found automatically. The RTL copy is created beside it.
`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    source: { type: "string" },
    target: { type: "string" },
    force: { type: "boolean", default: false },
    "in-place": { type: "boolean", default: false },
    "no-launch": { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false }
  }
});

if (values.help) {
  console.log(help);
  process.exit(0);
}

const command = positionals[0] ?? "install";
try {
  if (command === "install") {
    console.log(c("1", "\n  CODEX SMART RTL"));
    console.log(c("2", "  Safe macOS app patcher\n"));
    await install({ ...values, inPlace: values["in-place"], launch: !values["no-launch"], reporter });
  }
  else if (command === "status") await status({ ...values, inPlace: values["in-place"] });
  else if (command === "restore") await restore({ ...values, inPlace: values["in-place"] });
  else throw new Error(`Unknown command: ${command}\n\n${help}`);
} catch (error) {
  console.error(`\n${c("31;1", "  Patch failed")}\n  ${error.message}\n`);
  process.exitCode = 1;
}
