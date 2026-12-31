# How to add a new reviewer to the Study Guide app

The Study Guide app lives in the GitHub repo `farm-dirt/net101-quiz` and is published by GitHub Pages at
https://farm-dirt.github.io/net101-quiz/ . Every time a new reviewer PDF is made for a class, add its
questions here too, so the app stays in step with the reviewers.

## Rules for the questions

- Use only what is in that week's reviewer. Do not add outside facts.
- Each question is one **term** with its **meaning** (`def`). The app asks the meaning and the student
  picks (multiple choice) or types (identification) the term.
- Every term needs a short `gist`, written so that "**Term** gist." reads as a sentence. The app uses it
  to explain why a wrong answer is wrong.
- Add `pairs` for terms that students mix up. The app shows the pair text under "The difference".
- Add pictures for diagrams the reviewer has. Use `"when": "after"` if the picture has labels that
  would give the answer away; then it shows only after the student answers.
- Keep the student's real name out of every file.

## 1. Get the repo

The session needs the repo attached (`add_repo` with `farm-dirt/net101-quiz`), then:

```
git clone https://github.com/farm-dirt/net101-quiz.git
cd net101-quiz
```

## 2. Add the week file

Put one file per class per week in the class's folder under `data/`:

| Class | Folder |
| --- | --- |
| NET101 | `data/net101/` |
| CC105 | `data/cc105/` |
| IPT101 | `data/ipt101/` |
| GEC-STS | `data/gec-sts/` |
| GEC-CWORLD | `data/gec-cworld/` |
| GEC-ART | `data/gec-art/` |
| PATHFIT 4 | `data/pathfit-4/` |

The file name is `week-` plus a two-digit week number, for example `data/ipt101/week-04.json`.
Create the folder if it is not there yet. If a week file already exists, add the new terms to it.

```json
{
 "subject": "IPT101",
 "week": 4,
 "title": "Short title of the lesson",
 "source": "IPT101 Week 4 Reviewer",
 "terms": [
  {
   "id": "api",
   "group": "basics",
   "term": "Application Programming Interface",
   "key": "API",
   "accept": ["API"],
   "def": "The meaning exactly as the reviewer gives it.",
   "gist": "is what the reviewer says it is, in a few words",
   "img": [{"src": "img/ipt101/api.png", "alt": "Diagram from the Week 4 slides", "when": "question"}]
  }
 ],
 "pairs": {
  "api|sdk": "How the two differ, in the reviewer's own words."
 },
 "groupNotes": {
  "basics": "Optional one-line note shown when a student mixes up two terms in this group."
 }
}
```

What each field means:

- `subject`: the class code exactly as in `data/subjects.json`.
- `week`: the week number, the same as in the file name.
- `id`: short, unique inside the whole class (all weeks). Lowercase letters, numbers, `_` or `-`.
- `group`: terms in the same group are used as the wrong choices for each other first, so group
  similar terms together (for example all topologies).
- `term`: the answer as the student should learn it.
- `key` (optional): a shorter form. Words in `def` that match `term` or `key` are blanked out.
- `accept` (optional): other answers that count as right when typed (short forms, other spellings).
- `img` (optional): pictures. Save them under `img/<folder>/`.
- `pairs` (optional): the two ids joined with `|`. Order does not matter; the build sorts them.

### Enumeration lists (`enum`)

NET101 and CC105 (both A. Diego) use this long quiz format: **20 enumeration, 10 true or false and
30 identification**. True or false questions are made by the app from the terms. Enumeration needs
lists, so every week file for these classes should also get an `enum` list built only from lists that
the reviewer itself has (types, parts, examples, functions, steps):

```json
 "enum": [
  {"id": "e-area", "prompt": "List the 5 types of networks by coverage area.",
   "items": ["PAN", "LAN", "CAN", "MAN", "WAN"]},
  {"id": "e-rta", "prompt": "What does RTA stand for? Give the 3 words in order.",
   "items": ["Receive", "Think", "Answer"], "ordered": true,
   "accept": {"Receive": ["recieve"]}}
 ]
```

- `id`: unique in the class, like term ids. Start it with `e-`.
- `items`: each one is one point. Aim for at least 20 points per class so a full long quiz fits.
- `ordered` (optional): `true` when the order matters.
- `accept` (optional): other spellings for an item; the key must be one of the `items`.

A class gets the "Long quiz" button when `data/subjects.json` gives it a `quiz` entry:
`"quiz": {"name": "Long quiz", "parts": [["enum", 20], ["tf", 10], ["id", 30]]}`.

## 3. Add the class (only for a new class)

The seven classes are listed in `data/subjects.json` with code, name, teacher, color and folder.
A class with no week files shows "No reviewer yet". Only edit this file for a new class or a name fix.

## 4. Build and check

```
python3 tools/build.py
```

It checks every file and stops with a list of problems if something is wrong (a missing field, a
picture that is not there, an id used twice, or one answer that belongs to two terms).
When it works it rewrites `data/index.json` and `sw.js`. Both must be committed, because `sw.js`
tells installed phones that new lessons are ready.

## 5. Push

```
git add -A
git commit -m "Add IPT101 Week 4 questions"
git push origin main
```

GitHub Pages updates in about a minute. Installed apps pick up the new lessons the next time they
are opened with internet; if a practice is open, they show "A new version is ready." with a Refresh button.

## 6. Check it

Open https://farm-dirt.github.io/net101-quiz/ , open the class, pick the new week and answer a few
questions, including one wrong answer, to see the "Why it's wrong" and "The difference" notes.

## The reviewer PDF (the paper button at the top right of a class)

1. Save the finished reviewer PDF as `reviewers/<class folder>/week-NN.pdf`. For a reviewer that covers two weeks, use both numbers, like `reviewers/net101/week-02-03.pdf`.
2. Run `python3 tools/build.py`. It draws each PDF page into a picture once (it needs `pdftoppm`, from poppler) and lists the reviewer in `data/index.json`, so the app can show it offline.
3. If a newer reviewer replaces an older one for the same weeks, delete the old PDF and its folder of pictures, then build again.
4. Never put a student's real name in any file here. The repo is public.

## The daily Drive check

Once a day the app is brought in line with the reviewer folder in Google Drive, whoever put the files there.

1. List the folder (PDFs directly in it, not the QUIZ folder) and save title, modifiedTime and fileSize of each file as `list.json`, outside the repo.
2. Run `python3 tools/drive_sync.py check list.json`. It prints what is `NEW` or `CHANGED` and the file name to use. If it says `0 to do`, stop.
3. For each one, download the PDF from Drive to the path it prints, then read the whole PDF.
   - **NEW**: make the week file or files as described above: terms, pairs, pictures and, for NET101 and CC105, `enum` lists. A PDF that covers two weeks makes two week files.
   - **CHANGED**: make the week match the PDF. Add new terms, fix changed ones, and take out terms and lists the PDF no longer has.
     **Keep the `id` of every term that stays**, because students' saved mistakes use it.
   - If a new PDF covers weeks that an older PDF in the app also covers, the newer one replaces it: delete the old PDF and its folder of pictures.
4. Before pushing, search the PDF's text and properties for the student's real name. The repo is public. If it is there, do not push that file.
5. Run `python3 tools/build.py`, then `python3 tools/drive_sync.py mark list.json`. Compare every term with the PDF once more.
6. Commit everything, with `tools/drive-sync.json`, and push to `main`. If one file cannot be done, push the others and say which one was left out; it will show up again the next day.

A file that is gone from Drive stays in the app. Only mention it.
