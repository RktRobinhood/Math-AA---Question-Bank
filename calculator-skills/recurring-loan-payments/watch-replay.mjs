import {initial,press} from "./solver-keypad.mjs";

// Watch always rebuilds from the shared player's full, ordered crossed-key
// history, so seeking back does not retain a future field or answer.
const physicalKeys = Object.freeze({"Menu":"menu","Tab":"tab","Shift + Tab":"backtab","Enter":"enter"});
export function prepareWatch(definition) {
  const frames = [initial()];
  const ids = [];
  const seen = new Set();
  for (const beat of definition.beats) {
    for (const action of beat.keys ?? []) {
      const {id,label} = action;
      const key = physicalKeys[label] ?? (/^[0-9]$/.test(label) ? label : "");
      if (!id || seen.has(id) || !key) throw new Error("Invalid Finance Solver action: " + id);
      seen.add(id); ids.push(id);
      frames.push(press(frames.at(-1),key));
    }
  }
  return crossed => {
    if (!Array.isArray(crossed) || crossed.length > ids.length) throw new Error("Invalid Watch action history");
    if (crossed.some((action,i) => (typeof action === "string" ? action : action?.id) !== ids[i]))
      throw new Error("Out-of-order Watch action");
    const frame = frames[crossed.length];
    return {...frame,values:[...frame.values]};
  };
}
