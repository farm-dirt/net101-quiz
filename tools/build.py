#!/usr/bin/env python3
"""Check the lesson files and rebuild index.html (from src/), data/index.json and sw.js.

Run from the repo folder:  python3 tools/build.py
It stops with a list of problems if a lesson file is broken.
"""
import glob, hashlib, json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
problems, notes = [], []


def norm(s):
    s = re.sub(r"\(.*?\)", " ", str(s).lower())
    return re.sub(r"[^a-z0-9]", "", s)


def load(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:  # noqa: BLE001
        problems.append(f"{path}: not valid JSON ({e})")
        return None


cfg = load("data/subjects.json") or {"subjects": []}
index = {"app": cfg.get("app", "Study Guide"), "subjects": []}
codes = set()
for s in cfg["subjects"]:
    for k in ("code", "teacher", "color", "folder"):
        if not s.get(k):
            problems.append(f"data/subjects.json: a class is missing '{k}'")
    if s["code"] in codes:
        problems.append(f"data/subjects.json: {s['code']} is listed twice")
    codes.add(s["code"])
    weeks, ids, forms = [], {}, {}
    for path in sorted(glob.glob(f"data/{s['folder']}/week-*.json")):
        d = load(path)
        if d is None:
            continue
        where = path
        if d.get("subject") != s["code"]:
            problems.append(f"{where}: 'subject' should be \"{s['code']}\"")
        wk = d.get("week")
        if not isinstance(wk, int) or wk < 1:
            problems.append(f"{where}: 'week' must be a whole number like 4")
        m = re.search(r"week-(\d+)\.json$", path)
        if m and isinstance(wk, int) and int(m.group(1)) != wk:
            problems.append(f"{where}: file name says week {int(m.group(1))} but 'week' is {wk}")
        if not d.get("title"):
            problems.append(f"{where}: missing 'title'")
        terms = d.get("terms") or []
        if not terms:
            problems.append(f"{where}: 'terms' is empty")
        local = set()
        for i, t in enumerate(terms):
            tw = f"{where} term {i + 1}"
            for k in ("id", "group", "term", "def", "gist"):
                if not isinstance(t.get(k), str) or not t.get(k).strip():
                    problems.append(f"{tw}: missing '{k}'")
            tid = t.get("id")
            if tid in ids:
                problems.append(f"{tw}: id '{tid}' is already used in {ids[tid]}")
            ids[tid] = path
            local.add(tid)
            acc = t.get("accept", [])
            if not isinstance(acc, list) or not all(isinstance(a, str) for a in acc):
                problems.append(f"{tw}: 'accept' must be a list of words")
                acc = []
            for f in {norm(x) for x in [t.get("term", ""), t.get("key", ""), *acc] if norm(x)}:
                if f in forms and forms[f] != tid:
                    problems.append(f"{tw}: answer '{f}' also belongs to term '{forms[f]}'")
                forms[f] = tid
            for im in t.get("img", []) or []:
                if not os.path.isfile(im.get("src", "")):
                    problems.append(f"{tw}: picture not found: {im.get('src')}")
                if not im.get("alt"):
                    problems.append(f"{tw}: picture needs 'alt' text")
                if im.get("when", "question") not in ("question", "after"):
                    problems.append(f"{tw}: picture 'when' must be \"question\" or \"after\"")
        fixed = {}
        for k, v in (d.get("pairs") or {}).items():
            a = k.split("|")
            if len(a) != 2 or not all(x in local for x in a):
                problems.append(f"{where}: pair '{k}' must name two term ids from this file")
                continue
            fixed["|".join(sorted(a))] = v
        if fixed != (d.get("pairs") or {}):
            d["pairs"] = fixed
            with open(path, "w", encoding="utf-8") as f:
                json.dump(d, f, ensure_ascii=False, indent=1)
                f.write("\n")
            notes.append(f"{path}: sorted the pair names")
        enum_pts = 0
        for i, e in enumerate(d.get("enum") or []):
            ew = f"{where} enum {i + 1}"
            if not isinstance(e.get("id"), str) or not e.get("prompt") or not isinstance(e.get("items"), list) or len(e["items"]) < 2:
                problems.append(f"{ew}: needs 'id', 'prompt' and at least 2 'items'")
                continue
            if e["id"] in ids:
                problems.append(f"{ew}: id '{e['id']}' is already used in {ids[e['id']]}")
            ids[e["id"]] = path
            for k in (e.get("accept") or {}):
                if k not in e["items"]:
                    problems.append(f"{ew}: accept key '{k}' is not one of its items")
            enum_pts += len(e["items"])
        weeks.append({"week": wk, "title": d.get("title", ""), "file": path,
                      "count": len(terms), "enum": enum_pts, "source": d.get("source", "")})
    weeks.sort(key=lambda w: w["week"] if isinstance(w["week"], int) else 0)
    seen = [w["week"] for w in weeks]
    if len(seen) != len(set(seen)):
        problems.append(f"{s['code']}: two files have the same week number")
    index["subjects"].append({k: s.get(k, "") for k in ("code", "name", "teacher", "color", "folder")} | ({"quiz": s["quiz"]} if s.get("quiz") else {}) | {"weeks": weeks})

if problems:
    print("Nothing was built. Fix these first:")
    for p in problems:
        print(" -", p)
    sys.exit(1)

def reviewer_pdfs(folder):
    """Reviewer PDFs in reviewers/<folder>/. Each is drawn into page pictures once, so the app can show it offline."""
    out = []
    for pdf in sorted(glob.glob(f"reviewers/{folder}/*.pdf")):
        stem = pdf[:-4]
        pages = sorted(glob.glob(f"{stem}/p-*.jpg"))
        stale = not pages or os.path.getmtime(pdf) > min(os.path.getmtime(x) for x in pages)
        if stale and shutil.which("pdftoppm"):
            shutil.rmtree(stem, ignore_errors=True); os.makedirs(stem)
            subprocess.run(["pdftoppm", "-jpeg", "-jpegopt", "quality=74", "-scale-to-x", "1300", "-scale-to-y", "-1", pdf, f"{stem}/p"], check=True)
            pages = sorted(glob.glob(f"{stem}/p-*.jpg"))
        if not pages:
            notes.append(f"{pdf}: install pdftoppm (poppler) so its pages can be drawn")
            continue
        title = os.path.basename(stem).replace("-", " ").capitalize()
        try:
            info = subprocess.run(["pdfinfo", pdf], capture_output=True, text=True).stdout
            m = re.search(r"^Title:\s*(.+)$", info, re.M)
            if m: title = m.group(1).strip()
        except Exception:
            pass
        wk = re.findall(r"\d+", os.path.basename(stem))
        label = ("Weeks " + " and ".join(str(int(x)) for x in wk)) if len(wk) > 1 else (f"Week {int(wk[0])}" if wk else title)
        out.append({"title": title, "label": label, "pdf": pdf, "pages": pages})
    return out


for sub in index["subjects"]:
    sub["reviewers"] = reviewer_pdfs(sub["folder"])

with open("data/index.json", "w", encoding="utf-8") as f:
    json.dump(index, f, ensure_ascii=False, indent=1)
    f.write("\n")

def join_app():
    """The app is written in src/ and served as one page: styles and scripts are joined into index.html in file-name order."""
    if not os.path.isfile("src/index.html"):
        return
    read = lambda p: open(p, encoding="utf-8").read().rstrip("\n")
    page = read("src/index.html")
    for mark, pat in (("/*{css}*/", "src/css/*.css"), ("/*{js}*/", "src/js/*.js")):
        page = page.replace(mark, "\n".join(read(p) for p in sorted(glob.glob(pat))))
    page = page.replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Made by tools/build.py from src/. Change the files in src/, not this one. -->", 1)
    with open("index.html", "w", encoding="utf-8") as f:
        f.write(page + "\n")


join_app()


def files(pats):
    out = []
    for pat in pats:
        out += sorted(p for p in glob.glob(pat, recursive=True) if os.path.isfile(p))
    return list(dict.fromkeys(out))


def fhash(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()[:10]


# the core is small and needed to open the app; media (pictures, reviewer pages, sounds) is saved in the background
core_files = ["index.html", "manifest.webmanifest"] + files(("data/*.json", "data/*/*.json", "img/ui/*.*", "icons/*.png", "fonts/*.woff2"))
media_files = [p for p in files(("img/**/*.*", "reviewers/*/*/p-*.jpg", "sfx/*.mp3")) if p not in core_files]
core = {p: fhash(p) for p in core_files}
media = {p: fhash(p) for p in media_files}
assets = core_files + media_files
h = hashlib.sha256(json.dumps([core, media], sort_keys=True).encode())
cache = "study-guide-" + h.hexdigest()[:10]
with open("tools/sw.template.js", encoding="utf-8") as f:
    sw = f.read()
sw = sw.replace("__CACHE__", cache).replace("__CORE__", json.dumps(core)).replace("__MEDIA__", json.dumps(media))
with open("sw.js", "w", encoding="utf-8") as f:
    f.write(sw)

for n in notes:
    print(n)
total = sum(w["count"] for s in index["subjects"] for w in s["weeks"])
print(f"Built {cache}: {len(index['subjects'])} classes, {total} questions, {len(assets)} files saved for offline use.")
for s in index["subjects"]:
    ws = ", ".join(f"week {w['week']} ({w['count']})" for w in s["weeks"]) or "no reviewer yet"
    print(f"  {s['code']}: {ws}")
