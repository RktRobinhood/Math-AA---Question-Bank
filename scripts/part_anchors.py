"""Move part anchors that sit below their part's own "(a)" line up to that line.

recrop.py used to anchor a part whose sub-parts share one [n] (and a part's first sub-part) at
the "(i)" line, not at the line carrying the letter. With the PDFs out of reach, this repairs a
manifest from the cropped images: Tesseract finds each "(a)", "(b)" label at the left margin,
and an anchor that sits below its letter's line is moved up to it. Anchors are only ever moved
up, never past the previous part, and only to a label that was read on the page.
part_ends.py need not be re-run afterwards: the last part's end does not move.

Usage: py scripts/part_anchors.py [--cache <dir>] data/crops.json [more manifests...]
Requires: Tesseract 5 on the PATH, pip install pillow
"""
import json
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

LABEL_X = 0.115     # a letter label starts left of this share of the width; "(i)" sits further in
LINE_UP = 7 / 1340  # the text line's box starts a little above the glyphs Tesseract reports
NEAR = 0.012        # an anchor this close to its label line is already right
LETTER = re.compile(r"^[\(\[{]([a-j])\)")


def tsv(image, cache):
    hit = cache / (image.replace("/", "_") + ".tsv") if cache else None
    if hit and hit.exists():
        return hit.read_text(encoding="utf-8")
    out = subprocess.run(["tesseract", image, "-", "--psm", "6", "tsv"], capture_output=True, text=True,
                         env={**os.environ, "OMP_THREAD_LIMIT": "1"}, timeout=180).stdout
    if hit:
        hit.write_text(out, encoding="utf-8")
    return out


def labels(image, cache):
    """[(letter, y)] for each line of the image that opens with a letter label at the margin."""
    rows = [r.split("\t") for r in tsv(image, cache).split("\n")[1:]]
    page = next((r for r in rows if r[0] == "1"), None)
    if not page:
        return []
    W, H = int(page[8]), int(page[9])
    first = {}
    for r in rows:
        if r[0] != "5" or len(r) < 12 or not r[11].strip():
            continue
        key = (r[2], r[3], r[4])
        if key not in first or int(r[6]) < int(first[key][6]):
            first[key] = r
    out = []
    for r in first.values():
        m = LETTER.match(r[11].strip())
        if m and int(r[6]) < LABEL_X * W:
            out.append((m.group(1), max(0.0, int(r[7]) / H - LINE_UP)))
    return sorted(out, key=lambda x: x[1])


def repair(q, cache):
    moved = []
    parts = q.get("parts") or []
    found = {}
    for k, p in enumerate(parts):
        a, label = p.get("anchor"), p.get("label") or ""
        if not a or not label:
            continue
        sub = re.match(r"^([a-z])\((\w+)\)$", label)
        if sub and sub.group(2) != "i":
            continue   # (ii), (iii) are anchored at their own line
        letter = label[0]
        prev = parts[k - 1].get("anchor") if k else None
        lo = prev["y"] + NEAR if prev and prev["image"] == a["image"] else -1
        if a["image"] not in found:
            found[a["image"]] = labels(q["paperImages"][a["image"]], cache)
        above = [y for l, y in found[a["image"]] if l == letter and lo < y <= a["y"] + NEAR]
        if above and a["y"] - above[-1] > NEAR:
            moved.append((label, a["y"], round(above[-1], 4)))
            a["y"] = round(above[-1], 4)
    return moved


def main(argv):
    cache = None
    if argv[:1] == ["--cache"]:
        cache = Path(argv[1]); cache.mkdir(parents=True, exist_ok=True); argv = argv[2:]
    for path in argv:
        crops = json.loads(Path(path).read_text(encoding="utf-8"))
        with ThreadPoolExecutor(os.cpu_count() or 2) as pool:
            results = list(pool.map(lambda q: (q["id"], repair(q, cache)), crops.values()))
        n = 0
        for qid, moved in results:
            for label, was, now in moved:
                n += 1
                print(f"{qid} ({label}) {was} -> {now}")
        Path(path).write_text(json.dumps(crops, indent=1, ensure_ascii=False), encoding="utf-8")
        print(f"{path}: {n} anchors moved up to their label line")


if __name__ == "__main__":
    main(sys.argv[1:])
