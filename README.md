# Study Guide

Practice quizzes for every class, week by week, built from the class reviewers.
Each class has a card. Inside, pick one week or all weeks, then one question type or a shuffled mix of several.
Wrong answers explain why they are wrong and how the two terms differ.

It is a Progressive Web App: open it once, add it to the home screen, and it works without internet.

Live at https://farm-dirt.github.io/net101-quiz/

## Files

- `src/index.html`, `src/css/`, `src/js/`: the app itself. Change the app here.
  - `src/css/01-tokens.css` holds every color, text size, corner and speed. The files after it use only those.
  - `src/css/03-components.css` holds the shared parts: buttons, cards, lists, switches, sheets.
  - `src/js/` is joined in file-name order. `06-router.js` has the pages, the top bar and the one way to open a sheet.
- `index.html`: the finished app, joined from `src/` by `tools/build.py`. Do not edit by hand.
  It is one file on purpose: a phone always gets the page, styles and code of the same version together.
- `data/subjects.json`: the list of classes.
- `data/<class>/week-NN.json`: the questions for one week of one class.
- `data/index.json` and `sw.js`: made by `tools/build.py`. Do not edit by hand.
- `img/<class>/`: pictures used by the questions.
- `tools/build.py`: checks the lesson files and rebuilds `index.html`, `data/index.json` and `sw.js`.

New keys on the device start with `studyguide:`. Never rename an old one: that is where XP, streaks, pets and stamps live.

To add a new reviewer's questions, follow [docs/ADDING-A-REVIEWER.md](docs/ADDING-A-REVIEWER.md).
