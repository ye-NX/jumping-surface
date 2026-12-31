// PreToolUse hook: blocks `git commit` until src/tinkercad is synced with source changes.
const { execSync } = require("child_process");

let input = "";
process.stdin.on("data", (c) => (input += c));
process.stdin.on("end", () => {
  let cmd = "";
  try {
    cmd = JSON.parse(input).tool_input?.command || "";
  } catch {
    process.exit(0);
  }
  if (!/(^|[;&|\n(]\s*)git(\s+-\S+(\s+\S+)?)*\s+commit\b/.test(cmd)) process.exit(0);

  const all = /\s(-a\w*|-\w*a|--all)\b/.test(cmd);
  let files = [];
  try {
    files = execSync(all ? "git diff HEAD --name-only" : "git diff --cached --name-only", {
      encoding: "utf8",
    })
      .split(/\r?\n/)
      .filter(Boolean);
  } catch {
    process.exit(0);
  }

  const sourceChanged = files.some(
    (f) => f === "jumping_surface.ino" || (f.startsWith("src/") && f !== "src/tinkercad")
  );
  let simStaged = false;
  try {
    simStaged = execSync("git diff --cached --name-only", { encoding: "utf8" })
      .split(/\r?\n/)
      .includes("src/tinkercad");
  } catch {}

  if (sourceChanged && !simStaged) {
    process.stderr.write(
      "Source files changed but src/tinkercad is not staged. " +
        "Run the tinkercad-sync agent first (it updates and stages src/tinkercad), then retry the commit. " +
        "If the agent reports no sync is needed, run `git add src/tinkercad` anyway or commit after confirming with the user."
    );
    process.exit(2);
  }
  process.exit(0);
});
