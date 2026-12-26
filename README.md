# Implant Lab

Orthopaedic implant-placement simulator game. Don't penetrate the joint.

- Level 1: Distal radius volar plate screws
- Level 2: Medial malleolar lag screws

Education only, not surgical training.

## Structure

```
implant-lab/
  index.html        page shell
  css/style.css     all styles
  js/levels.js      level data & shared constants
  js/engine.js      aiming, fluoro drawing, scoring
  js/main.js        state, UI wiring, debriefs + MCQs
  data/mcqs.json    MCQ mirror (not fetched; keeps file:// working)
  assets/           future images/sounds (none yet, Canvas-drawn)
  PLAN.md           product plan
```

Plain scripts with relative paths — no build step, no external assets.
Works on GitHub Pages and by opening `index.html` locally.

## Test locally

```sh
cd implant-lab
python3 -m http.server 8000
# open http://localhost:8000
```
