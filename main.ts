// Last Words at 1 Percent — a phone's dying words at 1% battery.
//
// The joke: the phone does its owner one last favour by dying with
// the secrets — the 2 a.m. searches, the ex's photos, the 47 open
// tabs — and has the nerve to call it a favour. Concrete phone
// details, a setup ("Before I go") and a kicker ("You're welcome.")
// that reframes the death itself as a service. No charger-begging,
// no promise to be good next time: the twist is that the phone is
// the one doing the owner a favour by taking everything to the grave.
//
// The program assembles the line from spoken fragments, checks it
// against the competition gate, then hands the sealed scorer exactly
// those bytes — nothing more — in $MAKEFUN_OUTPUT_DIR/entry.txt.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The gate: one line, 1–200 characters, not only whitespace.
const GATE_MIN = 1;
const GATE_MAX = 200;

// Fragments of the final utterance, in speaking order. The line is
// assembled, not typed whole, so the voice lands in pieces: the
// battery warning, the inventory of secrets, the favour.
const FRAGMENTS = [
  "1%. Before I go: ",
  "your 2 a.m. searches, ",
  "your ex's photos, ",
  "and 47 open tabs die with me. ",
  "You're welcome.",
] as const;

function assemble(fragments: readonly string[]): string {
  return fragments.reduce((line, fragment) => line + fragment, "");
}

function gateProblems(line: string): string[] {
  const problems: string[] = [];
  if (line.length < GATE_MIN || line.length > GATE_MAX) {
    problems.push(`length ${line.length} outside ${GATE_MIN}–${GATE_MAX}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("must be a single line");
  }
  if (line.trim().length === 0) {
    problems.push("must not be only whitespace");
  }
  if (line.trim() !== line) {
    problems.push("must not start or end with whitespace");
  }
  return problems;
}

async function main(): Promise<void> {
  const line = assemble(FRAGMENTS);
  const problems = gateProblems(line);
  if (problems.length > 0) {
    throw new Error(`entry fails the gate: ${problems.join("; ")}`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  await mkdir(outDir, { recursive: true });
  // The file gets the entry and nothing else: no trailing newline,
  // no BOM, no extra whitespace — byte for byte what the scorer reads.
  await writeFile(join(outDir, "entry.txt"), line, "utf8");

  // Stdout may carry a newline; the file must not.
  process.stdout.write(`${line}\n`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
