# Timed Typing Test App

A browser-based typing speed test built with HTML, CSS, and JavaScript.

**GitHub Pages:** https://jared-connorbrinas.github.io/comp484-proj3-JB/

## Features
- Minute, second, and hundredths timer that starts on input and stops on an exact match.
- Grey, blue, red, and green border feedback.
- Six randomized practice paragraphs.
- Live words per minute and cumulative typing errors.
- Top three completed scores ranked by WPM and saved in LocalStorage.
- Start Over resets the current test without deleting saved scores.

## How to run
Open `index.html` in a browser, or serve the folder with a local web server. Type the displayed paragraph exactly. Use Start Over for a new paragraph. Paste and drop are disabled to keep the test focused on typing.

## Files
- `index.html`: Page structure
- `style.css`: Layout and visual feedback
- `script.js`: Timer, validation, metrics, randomization, and score persistence
