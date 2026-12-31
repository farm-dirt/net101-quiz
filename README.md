# Study Guide

Practice quizzes for every class, week by week, built from the class reviewers.
Each class has a card. Inside, pick one week or all weeks, then one question type or a shuffled mix of several.
Wrong answers explain why they are wrong and how the two terms differ.

It is a Progressive Web App: open it once, add it to the home screen, and it works without internet.

Live at https://farm-dirt.github.io/net101-quiz/

## Files

- `src/index.html`, `src/css/`, `src/js/`: the app itself. Change the app here.
  - `src/css/01-tokens.css` holds every color, text size, corner and speed. The files after it use only those.
  - `src/css/01b-paper.css` holds the cards and small marks. The look is plain: one sage page, cream cards, no pictures behind anything.
  - `src/js/03c-pets.js` puts the 3D animals together from their parts, and `src/js/26b-life.js` gives them small movements.
  - `tools/pets3d/` draws the animals and outfits. Run `python3 tools/pets3d/build.py`, then `python3 tools/build.py`. Needs numpy, scipy, numba, Pillow and Playwright.
  - `src/css/03-components.css` holds the shared parts: buttons, cards, lists, switches, sheets.
  - The app has two styles with the same features. `<html data-os="ios">` is for iPhone, iPad and Mac (`src/css/11-ios.css`), `<html data-os="oneui">` is for Samsung, other Android phones and all other computers (`src/css/12-oneui.css`). The small script in `src/index.html` picks one before the page is drawn; Settings > App style lets a person choose. In the code, `ios()` tells which one is on.
  - `src/js/04-sound.js` plays the sounds in `sfx/`, all made by `tools/make_sounds.py` (no recordings from other people), and the quiet background sound.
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
