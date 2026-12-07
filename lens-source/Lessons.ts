// Quarter Turn lesson library. Each lesson is plain JSON-shaped data on the same engine:
// adding a lesson is content, not code. All rigs and procedures are fictional and generic.

export type Part = "isolator" | "plug";

export interface LessonStep {
  part: Part;
  name: string;   // the instruction, at most ~32 characters
  hint: string;   // shown after a partial move
  from: number;   // 0 or 1: the part's start position
  to: number;     // 0 or 1: the part's end position
  done: string;   // short confirmation ("OFF")
  block: string;  // why the other part is blocked at this step (two short lines)
  curve?: number[]; // recorded progress samples 0..1 (Record a lesson); absent = smooth demo
  seconds?: number; // recorded move duration
}

export interface Lesson {
  id: string;
  title: string;
  tagline: string;
  names: Record<Part, string>;          // one label per part
  positions: Record<Part, [string, string]>; // labels for value 0 and value 1
  steps: LessonStep[];
  recorded?: boolean;
}

export const library: Lesson[] = [
  {
    "id": "isolate-reseat",
    "title": "Isolate & reseat",
    "tagline": "Isolate, unplug, reseat, restore",
    "names": { "isolator": "ISOLATOR", "plug": "COUPLER" },
    "positions": { "isolator": ["ON", "OFF"], "plug": ["IN", "OUT"] },
    "steps": [
      { "part": "isolator", "name": "Turn the isolator OFF", "hint": "Keep turning: line it up with OFF", "from": 0, "to": 1, "done": "OFF",
        "block": "Isolator is still ON.\nTurn it OFF before the plug." },
      { "part": "plug", "name": "Pull the plug out", "hint": "Keep sliding: out to the OUT mark", "from": 0, "to": 1, "done": "OUT",
        "block": "Plug comes out next.\nLeave the isolator OFF." },
      { "part": "plug", "name": "Push the plug back in", "hint": "Keep sliding: in to the IN mark", "from": 1, "to": 0, "done": "IN",
        "block": "Plug is still out.\nSeat it before switching ON." },
      { "part": "isolator", "name": "Turn the isolator ON", "hint": "Keep turning: back to ON", "from": 1, "to": 0, "done": "ON",
        "block": "Plug is seated.\nNow turn the isolator ON." }
    ]
  },
  {
    "id": "pump-valve",
    "title": "Pump valve & hose",
    "tagline": "Shut, release, reconnect, open",
    "names": { "isolator": "VALVE", "plug": "HOSE" },
    "positions": { "isolator": ["OPEN", "SHUT"], "plug": ["ON", "OFF"] },
    "steps": [
      { "part": "isolator", "name": "Shut the valve", "hint": "Keep turning: line it up with SHUT", "from": 0, "to": 1, "done": "SHUT",
        "block": "Valve is still OPEN.\nShut it before the hose." },
      { "part": "plug", "name": "Release the hose", "hint": "Keep sliding: out to OFF", "from": 0, "to": 1, "done": "OFF",
        "block": "Hose comes off next.\nLeave the valve SHUT." },
      { "part": "plug", "name": "Reconnect the hose", "hint": "Keep sliding: back to ON", "from": 1, "to": 0, "done": "ON",
        "block": "Hose is still off.\nReconnect it first." },
      { "part": "isolator", "name": "Open the valve", "hint": "Keep turning: back to OPEN", "from": 1, "to": 0, "done": "OPEN",
        "block": "Hose is back on.\nNow open the valve." }
    ]
  }
];

// Builds a lesson from moves an expert performed once (Record a lesson).
export function recordedLesson(base: Lesson, moves: { part: Part; from: number; to: number; curve: number[]; seconds: number }[]): Lesson {
  const verb = (part: Part, to: number) => {
    const where = base.positions[part][to];
    return part === "isolator" ? "Turn the " + base.names.isolator.toLowerCase() + " " + where
      : (to === 1 ? "Pull the " : "Push the ") + base.names.plug.toLowerCase() + " " + where;
  };
  return {
    id: "recorded",
    title: "Your recorded lesson",
    tagline: "Taught back by the ghost",
    names: base.names,
    positions: base.positions,
    recorded: true,
    steps: moves.map((move, index) => {
      // When the expert's move matches the base lesson's step at the same place, keep its wording.
      const known = base.steps[index];
      const same = known && known.part === move.part && known.from === move.from && known.to === move.to;
      return same ? { ...known, curve: move.curve, seconds: move.seconds } : {
      part: move.part,
      name: verb(move.part, move.to),
      hint: "Keep going: to " + base.positions[move.part][move.to],
      from: move.from,
      to: move.to,
      done: base.positions[move.part][move.to],
      block: "Recorded order:\nstep " + (index + 1) + " is the " + base.names[move.part].toLowerCase() + ".",
      curve: move.curve,
      seconds: move.seconds,
    };
    }),
  };
}
