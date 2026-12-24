"""Check recrop.py, part_ends.py and part_tops.py end to end on a made-up exam.

The real exam PDFs are not in the repository, so this draws a paper and a markscheme with the same
layout (margins, part labels, "[n]" marks, page furniture, answer boxes), crops them, and checks
that every part is anchored at its own letter's line. It cannot show how a real PDF's text layer
behaves; eyeball the crops after adding papers. No exam content is used or written.

Usage: py scripts/check-recrop.py      (writes only to a temporary folder)
Requires: pip install pymupdf pillow numpy
"""
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import pymupdf

SCRIPTS = Path(__file__).resolve().parent
GROUP, STEM = "aa-sl-2099-may-tz1-p1", "AA_SL_2099_May_TZ1_P1"
QX, LETTER, ROMAN, TEXT = 43, 71, 99, 127
MARK_RIGHT = 552


class Pdf:
    def __init__(self):
        self.doc = pymupdf.open()

    def page(self, code="9999 – 7101", footer=True):
        self.p = self.doc.new_page(width=595.32, height=842.04)
        self.at(290, 45, f"– {len(self.doc)} –")
        self.at(480, 45, code)
        if footer:
            self.at(500, 800, "Turn over")

    def at(self, x, y, text):
        self.p.insert_text((x, y), text, fontsize=11)

    def right(self, y, text):
        self.at(MARK_RIGHT - pymupdf.get_text_length(text, fontsize=11), y, text)

    def box(self, top, bottom):
        self.p.draw_rect(pymupdf.Rect(32, top, 564, bottom), width=1)
        for y in range(top + 30, bottom - 5, 25):
            self.at(45, y, ". " * 85)


def paper(path, q3_max=8):
    d = Pdf()
    d.page()
    d.at(250, 90, "Section A")
    # Q1: no parts
    d.at(QX, 120, "1."); d.at(LETTER, 120, "[Maximum mark: 3]")
    d.at(LETTER, 150, "Find the value of the first thing."); d.right(150, "[3]")
    d.box(190, 700)
    d.page()
    # Q2: a lead-in between (a) and (b); (b) has its own words, then (i) and (ii) with marks each
    d.at(QX, 100, "2."); d.at(LETTER, 100, "[Maximum mark: 7]")
    d.at(LETTER, 130, "A stem about a function.")
    d.at(LETTER, 160, "(a)"); d.at(ROMAN, 160, "Find the first result."); d.right(160, "[2]")
    d.at(LETTER, 200, "Consider a second function, introduced here.")
    d.at(LETTER, 240, "(b)"); d.at(ROMAN, 240, "For this function, find")
    d.at(ROMAN, 270, "(i)"); d.at(TEXT, 270, "one property;"); d.right(270, "[2]")
    d.at(ROMAN, 300, "(ii)"); d.at(TEXT, 300, "another property."); d.right(300, "[3]")
    d.box(340, 700)
    d.page()
    # Q3: (a)(i) and (a)(ii) share one [n]; (b) is on the next page
    d.at(250, 90, "Section B")
    d.at(QX, 120, "3."); d.at(LETTER, 120, f"[Maximum mark: {q3_max}]")
    d.at(LETTER, 150, "A stem about a model.")
    d.at(LETTER, 180, "(a)"); d.at(ROMAN, 180, "Write down")
    d.at(ROMAN, 210, "(i)"); d.at(TEXT, 210, "one value;")
    d.at(ROMAN, 240, "(ii)"); d.at(TEXT, 240, "another value."); d.right(240, "[4]")
    d.at(150, 300, "(This question continues on the following page)")
    d.page(footer=False)
    d.at(QX, 90, "(Question 3 continued)")
    d.at(LETTER, 130, "(b)"); d.at(ROMAN, 130, "Hence solve the problem."); d.right(130, "[4]")
    d.doc.save(path)


def markscheme(path):
    d = Pdf()
    d.page("9999 – 7101M")
    d.at(QX, 100, "1."); d.at(LETTER, 100, "A numbered item in the general instructions.")
    d.page("9999 – 7101M")
    y = 100
    for k, (parts, total) in enumerate([([3], 3), ([2, 2, 3], 7), ([4, 4], 8)], start=1):
        d.at(QX, y, f"{k}."); d.at(LETTER, y, "working for this question"); y += 25
        if len(parts) > 1:
            for m in parts:
                d.at(LETTER, y, "a step"); d.right(y, f"[{m} marks]"); y += 25
        d.right(y, f"Total [{total} marks]"); y += 45
    d.doc.save(path)


def run(work, name, *args):
    r = subprocess.run([sys.executable, str(SCRIPTS / name), *args], cwd=work, capture_output=True, text=True,
                       env={**os.environ, "PYTHONIOENCODING": "utf-8"})
    assert r.returncode == 0, f"{name} failed:\n{r.stdout}{r.stderr}"
    return r.stdout


def crop(work):
    run(work, "recrop.py", "--pdfs", ".", "--out", "assets", "--manifest", "crops.json", "--discover", "aa-sl-2099")
    run(work, "part_ends.py", "crops.json")
    run(work, "part_tops.py", "crops.json")
    return json.loads((Path(work) / "crops.json").read_text(encoding="utf-8"))


def main():
    from PIL import Image
    with tempfile.TemporaryDirectory() as work:
        paper(Path(work) / f"{STEM}_Paper.pdf")
        markscheme(Path(work) / f"{STEM}_Markscheme.pdf")
        got = crop(work)
        q1, q2, q3 = (got[f"{GROUP}-q0{k}"] for k in (1, 2, 3))
        for q in (q1, q2, q3):
            assert not q["warnings"] and not q["notes"], (q["id"], q["warnings"], q["notes"])
            assert q["markschemeImages"], q["id"]
        assert [q["section"] for q in (q1, q2, q3)] == ["A", "A", "B"]
        assert [(p["label"], p["marks"]) for p in q1["parts"]] == [("", 3)]
        assert [(p["label"], p["marks"]) for p in q2["parts"]] == [("a", 2), ("b(i)", 2), ("b(ii)", 3)]
        assert [(p["label"], p["marks"]) for p in q3["parts"]] == [("a", 4), ("b", 4)]
        assert len(q3["paperImages"]) == 2, "Q3 runs over two pages"

        # Anchors in px within the crop. 2.3 px per pt; Q's first line sits near the top of the crop.
        def px(q, y, image=0):
            return y * Image.open(Path(work) / q["paperImages"][image]).height / 2.3
        a, bi, bii = q2["parts"]
        # (b) is printed 80 pt under (a), and (ii) 60 pt under (b). An anchor left at the "(i)"
        # line would make these 110 and 30.
        assert abs(px(q2, bi["anchor"]["y"] - a["anchor"]["y"]) - 80) < 2, "b(i) is not anchored at the (b) line"
        assert abs(px(q2, bii["anchor"]["y"] - bi["anchor"]["y"]) - 60) < 2, "b(ii) is not at its own line"
        assert "top" not in a and "top" not in bii, "a part with no lead-in has a top"
        assert 20 < px(q2, bi["anchor"]["y"] - bi["top"]) < 45, "the lead-in does not belong to (b)"
        assert 25 < px(q2, q2["end"]["y"] - bii["anchor"]["y"]) < 60, "Q2 does not end at its answer box"
        # Q3 (a) sits 60 pt under the heading, not 90 (its "(i)" line).
        a, b = q3["parts"]
        assert abs(px(q3, a["anchor"]["y"]) - 60) < 15, "a shared [n] is not anchored at its letter's line"
        assert b["anchor"]["image"] == 1

        # Cropping the same papers again gives the same manifest.
        assert crop(work) == got, "a second run gives a different manifest"

        # Must not pass silently: a paper whose marks disagree with its parts and markscheme.
        paper(Path(work) / f"{STEM}_Paper.pdf", q3_max=9)
        warned = crop(work)[f"{GROUP}-q03"]["warnings"]
        assert any("part marks sum" in w for w in warned) and any("markscheme total" in w for w in warned), warned
        if len(sys.argv) > 2 and sys.argv[1] == "--keep":   # copy the crops somewhere to look at
            import shutil
            shutil.copytree(Path(work) / "assets", sys.argv[2], dirs_exist_ok=True)
    print("check-recrop: all checks passed")


if __name__ == "__main__":
    main()
