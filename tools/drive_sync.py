#!/usr/bin/env python3
"""Find which reviewer PDFs in the Google Drive folder are new or changed since the app was last updated.

  python3 tools/drive_sync.py check list.json   show what to add or update
  python3 tools/drive_sync.py mark  list.json   remember the files as done (only those whose PDF is in the app)

list.json holds the folder listing: [{"title": "...pdf", "modifiedTime": "...", "fileSize": "123"}, ...]
The record is tools/drive-sync.json. It keeps file names, times and sizes only: no links, no owner, no email.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOG = os.path.join(ROOT, "tools", "drive-sync.json")
CLASSES = [("net101", r"NET\s*-?101"), ("cc105", r"CC\s*-?105"), ("ipt101", r"IPT\s*-?101"), ("gec-sts", r"STS"),
           ("gec-cworld", r"C\s*-?WORLD"), ("gec-art", r"\bART\b"), ("pathfit-4", r"PATH\s*-?FIT")]


def place(title):
    """Class folder and week numbers from a name like 'NET101 Week 2 & 3 Reviewer.pdf'."""
    folder = next((f for f, pat in CLASSES if re.search(pat, title, re.I)), None)
    m = re.search(r"weeks?\s*(\d+(?:\s*(?:&|and|,|-|to)\s*(?:weeks?\s*)?\d+)*)", title, re.I)
    if not folder or not m:
        return None
    n = [int(x) for x in re.findall(r"\d+", m.group(1))]
    if len(n) == 2 and re.search(r"-|to", m.group(1), re.I):
        n = list(range(n[0], n[1] + 1))
    return folder, n


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ("check", "mark"):
        sys.exit(__doc__)
    with open(sys.argv[2], encoding="utf-8") as f:
        files = json.load(f)
    if isinstance(files, dict):
        files = files.get("files", [])
    log = {}
    if os.path.exists(LOG):
        with open(LOG, encoding="utf-8") as f:
            log = json.load(f)
    newest, unknown = {}, []
    for x in files:
        if not x["title"].lower().endswith(".pdf"):
            continue
        p = place(x["title"])
        if not p or "reviewer" not in x["title"].lower():
            unknown.append(x["title"])
            continue
        pdf = f"reviewers/{p[0]}/week-" + "-".join(f"{w:02d}" for w in p[1]) + ".pdf"
        if pdf not in newest or x["modifiedTime"] > newest[pdf]["modified"]:  # two copies of one reviewer: the newest wins
            newest[pdf] = {"title": x["title"], "modified": x["modifiedTime"], "size": int(x.get("fileSize") or 0)}
    if sys.argv[1] == "check":
        todo = [(pdf, v) for pdf, v in sorted(newest.items()) if log.get(pdf) != v]
        for pdf, v in todo:
            print(f"{'CHANGED' if pdf in log else 'NEW'}: {v['title']} (modified {v['modified']}, {v['size']} bytes) -> {pdf}")
        for pdf in sorted(set(log) - set(newest)):
            print(f"GONE FROM DRIVE (leave it in the app, only mention it): {pdf}")
        for t in unknown:
            print(f"SKIPPED, the name has no class and week, or is not a reviewer: {t}")
        print(f"{len(todo)} to do.")
        return
    for pdf, v in newest.items():
        here = os.path.join(ROOT, pdf)
        if os.path.exists(here) and os.path.getsize(here) == v["size"]:
            log[pdf] = v
        else:
            print(f"Not marked: {pdf} is not the same file as the one in Drive")
    with open(LOG, "w", encoding="utf-8") as f:
        json.dump(log, f, ensure_ascii=False, indent=1, sort_keys=True)
        f.write("\n")
    print(f"Remembered {len(log)} reviewers.")


main()
