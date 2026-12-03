// Drama Queen Houseplant — ronde 3
//
// The brief: one single line, spoken in the voice of a houseplant nobody
// has ever watered, about that neglect. The judge reads two lines at a
// time and picks the more dramatic AND funnier one, weighing, in order:
//   1. on-subject complaint from an unwatered houseplant (neglect clear)
//   2. higher stakes: betrayal, doom, wounded dignity, open accusation
//   3. a real laugh: deadpan understatement, absurd precision, a turn
//      at the end — not a groan-worthy pun alone
//   4. one clear character and voice throughout
//   5. a fresh angle, still clear at a glance
//
// Three candidate lines were drafted against those five criteria and
// scored by hand (1-5 each). The strongest one is written to
// /output/entry.txt. The program is fully deterministic: same input,
// same line, every run.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The grader runs the entry in a sandbox with /output mounted. Locally,
// MAKEFUN_OUTPUT_DIR lets the same program be tested in a scratch dir.
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

// Gate from the rules: 1 to 140 characters, one line, not only whitespace.
const MAX_CHARS = 140;

type Scores = {
  theme: number; // criterion 1: on-subject, neglect clear in the line
  stakes: number; // criterion 2: betrayal / doom / wounded dignity
  laugh: number; // criterion 3: deadpan, absurd precision, turn at end
  voice: number; // criterion 4: one clear character, plant not narrator
  fresh: number; // criterion 5: an angle not read a hundred times
};

type Candidate = { text: string; scores: Scores; note: string };

const CANDIDATES: Candidate[] = [
  {
    // Deadpan survivor: absurd precision (forty-one days) + the turn
    // that resentment is doing the watering's job. Strong voice, but
    // the laugh is quiet wit rather than a real laugh, and "survived on
    // resentment" is an angle the judge has likely seen before.
    text: "I have survived forty-one days on nothing but sunlight and resentment, and frankly the resentment is doing most of the work.",
    scores: { theme: 5, stakes: 4, laugh: 3, voice: 5, fresh: 3 },
    note: "Deadpan + absurd precision, but the laugh is mild and the angle is familiar.",
  },
  {
    // Open accusation with a rival: the owner waters a plastic cactus
    // every Sunday and leaves a living thing to ration dust. Highest
    // stakes (betrayal) and the clearest neglect, but the fake-plant
    // joke is a known angle and the turn lands softer than it should.
    text: "You water the plastic cactus every Sunday and leave me — an actual living thing — to ration my own dust.",
    scores: { theme: 5, stakes: 5, laugh: 3, voice: 5, fresh: 3 },
    note: "Strongest betrayal and clearest neglect, but the laugh and the freshness lag.",
  },
  {
    // The spider roommate: forty-one days without a single drop, and
    // the only creature offering water is the spider in the pot — out
    // of pity, and he does not even like the plant. Neglect is explicit
    // up front, the stakes are doom plus wounded dignity (rescued by a
    // spider's pity), the turn at the end is a genuine laugh, and no
    // other entry in a field of thousands will have a spider roommate.
    text: "After forty-one days without water, the spider in my pot started bringing me water out of pity — and he does not even like me.",
    scores: { theme: 5, stakes: 4, laugh: 5, voice: 5, fresh: 5 },
    note: "Explicit neglect, doom + wounded dignity, the biggest laugh, and the freshest angle.",
  },
];

// Total score decides; ties break on laugh, then freshness, then stakes,
// because in a comedy judge a bigger laugh and a fresher angle beat a
// marginally higher stake when the earlier criteria are already met.
function total(c: Candidate): number {
  const s = c.scores;
  return s.theme + s.stakes + s.laugh + s.voice + s.fresh;
}

function compare(a: Candidate, b: Candidate): number {
  return (
    total(b) - total(a) ||
    b.scores.laugh - a.scores.laugh ||
    b.scores.fresh - a.scores.fresh ||
    b.scores.stakes - a.scores.stakes
  );
}

const winner = [...CANDIDATES].sort(compare)[0];
const line = winner.text;

// Every candidate must fit the gate on its own, so a future tweak to
// any line fails loudly here instead of silently shipping a bad entry.
for (const c of CANDIDATES) {
  if (c.text.length < 1 || c.text.length > MAX_CHARS) {
    throw new Error(`candidate is ${c.text.length} chars, gate allows 1-${MAX_CHARS}`);
  }
  if (c.text.includes("\n") || c.text.trim().length === 0) {
    throw new Error("candidate must be a single non-blank line");
  }
}

// Gate check, enforced here so a bad line can never be submitted:
// exactly one line, 1-140 characters, not only whitespace.
if (line.length < 1 || line.length > MAX_CHARS) {
  throw new Error(`entry is ${line.length} chars, gate allows 1-${MAX_CHARS}`);
}
if (line.includes("\n") || line.trim().length === 0) {
  throw new Error("entry must be a single non-blank line");
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_FILE, line, "utf8");
chmodSync(OUTPUT_FILE, 0o644);

console.log(`winner: total ${total(winner)} (theme ${winner.scores.theme}, stakes ${winner.scores.stakes}, laugh ${winner.scores.laugh}, voice ${winner.scores.voice}, fresh ${winner.scores.fresh}) — ${winner.note}`);
console.log(`wrote ${line.length} chars to ${OUTPUT_FILE}`);
console.log(line);
