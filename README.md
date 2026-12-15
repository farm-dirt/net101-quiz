# Study Guide

Practice quizzes for every class, week by week, built from the class reviewers.
Each class has a card. Inside, pick one week or all weeks, then one question type or a shuffled mix of several.
Wrong answers explain why they are wrong and how the two terms differ.

It is a Progressive Web App: open it once, add it to the home screen, and it works without internet.

Live at https://farm-dirt.github.io/net101-quiz/

## Files

- `index.html`: the whole app (screens, styles and quiz logic).
- `data/subjects.json`: the list of classes.
- `data/<class>/week-NN.json`: the questions for one week of one class.
- `data/index.json` and `sw.js`: made by `tools/build.py`. Do not edit by hand.
- `img/<class>/`: pictures used by the questions.
- `tools/build.py`: checks the lesson files and rebuilds `data/index.json` and `sw.js`.

To add a new reviewer's questions, follow [docs/ADDING-A-REVIEWER.md](docs/ADDING-A-REVIEWER.md).
