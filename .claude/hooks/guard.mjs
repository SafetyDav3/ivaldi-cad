#!/usr/bin/env node
// Rules that must never bend, as a hook (a CLAUDE.md line is followed about 4 times in 5; a hook every time):
// no --no-verify, no force push, and no edit to a golden file except goldens/KNOWN-DIFFERENCES.md (Dave's rule: never re-bless).
// PreToolUse: exit 2 blocks the call and sends the reason back to Claude. Plain Node, no dependencies.
//   node guard.mjs bash   on Bash    node guard.mjs edit   on Write|Edit|MultiEdit|NotebookEdit
import { readFileSync } from "node:fs";

/** The reason a shell command is refused, or null. */
export function refuseCommand(cmd) {
  if (/\bgit\b[^\n;&|]*\s--no-verify\b/.test(cmd) || /\bgit\s+commit\b[^\n;&|]*\s-n(\s|$)/.test(cmd)) return "git --no-verify skips the checks that keep main green. Fix what the hook or test says instead.";
  if (/\bgit\s+push\b[^\n;&|]*(\s--force(?!-with-lease)\b|\s-f\b|\s\+\S)/.test(cmd)) return "No force push. If a branch must restart, use --force-with-lease and say so in the PR.";
  return null;
}

/** The reason an edit of this path is refused, or null. */
export function refusePath(p) {
  const rel = String(p ?? "").replace(/\\/g, "/");
  if (/(^|\/)goldens\//.test(rel) && !/(^|\/)goldens\/KNOWN-DIFFERENCES\.md$/.test(rel)) return "Never re-bless a golden to make a test pass. Record the difference in goldens/KNOWN-DIFFERENCES.md with Dave's dated OK.";
  return null;
}

function input() { try { return JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { return {}; } }

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  const ti = input().tool_input ?? {};
  const why = process.argv[2] === "bash" ? refuseCommand(String(ti.command ?? "")) : refusePath(ti.file_path ?? ti.notebook_path);
  if (why) { process.stderr.write(why + "\n"); process.exit(2); }
}
