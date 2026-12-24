"""Record where each part really starts when text printed above its letter introduces it.

"Consider the function g(x) = x + 4" printed between (b) and (c) belongs to (c), but a part's
anchor sits at its letter's line. The marks "[n]" in the right margin close a part, so the part
after them starts just below the last one printed above its own anchor. Where that is higher than
the anchor, "top": y (a share of the anchor's image) is written on the part; the question page and
the Question Dissector both use it. Where no marks are found the anchor is kept. Re-run after
recrop.py or part_anchors.py.

Usage: py scripts/part_tops.py [--check] data/crops.json [more manifests...]
Requires: pip install pillow numpy
"""
import json
import sys

import numpy as np
from PIL import Image

DARK = 140                   # grey level below which a pixel counts as ink (as in part_ends.py)
MARGIN = (0.935, 0.985)      # where the "[n]" of a part is printed, as shares of the width
LEAD = 0.012                 # a smaller gap above the anchor is line spacing, not a line of text


def ink(path, cache={}):
    if path not in cache:
        cache.clear()
        cache[path] = np.asarray(Image.open(path).convert("L")) < DARK
    return cache[path]


def top_of(images, prev, anchor):
    page = ink(images[anchor["image"]])
    h, w = page.shape
    y = int(anchor["y"] * h)
    same = prev["image"] == anchor["image"]
    lo = int(prev["y"] * h) if same else 0
    marks = np.nonzero(page[lo:max(lo, y - 2), int(MARGIN[0] * w):int(MARGIN[1] * w)].any(axis=1))[0]
    if marks.size:
        row = lo + int(marks[-1])
        while row < y and page[row].any():
            row += 1
    elif same:
        return None
    else:
        row = 0
    # Only text counts: an empty gap between the marks and the letter is not a lead-in.
    gap = page[row:max(row, int(y - LEAD * h / 2))]
    if y - row <= LEAD * h or not gap.any():
        return None
    return round((row + max(0, int(np.nonzero(gap.any(axis=1))[0][0]) - 8)) / h, 4)


def main(args):
    check = "--check" in args
    stale = 0
    for path in (a for a in args if a != "--check"):
        with open(path, encoding="utf-8") as f:
            before = f.read()
        crops = json.loads(before)
        found = 0
        for q in crops.values():
            parts = q.get("parts") or []
            for i, p in enumerate(parts):
                p.pop("top", None)
                if i and "anchor" in p and "anchor" in parts[i - 1]:
                    top = top_of(q["paperImages"], parts[i - 1]["anchor"], p["anchor"])
                    if top is not None:
                        p["top"] = top
                        found += 1
        after = json.dumps(crops, indent=1, ensure_ascii=False)
        print(f"{path}: {found} parts start above their letter")
        if check:
            stale += after.strip() != before.strip()
        else:
            with open(path, "w", encoding="utf-8", newline="\n") as f:
                f.write(after + ("\n" if before.endswith("\n") else ""))
    if stale:
        sys.exit("Out of date: run scripts/part_tops.py")


if __name__ == "__main__":
    main(sys.argv[1:])
