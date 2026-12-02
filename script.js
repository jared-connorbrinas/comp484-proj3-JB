const testWrapper = document.querySelector('.test-wrapper');
const testArea = document.querySelector('#test-area');
const origin = document.querySelector('#origin-text p');
const resetButton = document.querySelector('#reset');
const theTimer = document.querySelector('.timer');
const wpmDisplay = document.querySelector('#wpm');
const errorDisplay = document.querySelector('#errors');
const statusDisplay = document.querySelector('#status');
const scoreList = document.querySelector('#scores');
const paragraphs = [
    'A quiet morning is a great time to enjoy a cup of coffee and plan the day ahead.',
    'Learning a new skill takes patience, practice, and the courage to make mistakes.',
    'The ocean waves rolled gently toward the shore as the sun began to rise.',
    'Technology helps people share ideas and solve problems in creative new ways.',
    'Small steps toward a meaningful goal can lead to big changes over time.',
    'A good book can take you to places you have never imagined before.'
];
const storageKey = 'typing-test-top-scores-v1';
let scores = [];
try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) scores = saved.filter(s => s && Number.isFinite(s.wpm) && Number.isFinite(s.ms) && s.ms > 0);
} catch (error) { console.warn('Scores could not be loaded.', error); }
let startTime = null, interval = null, errors = 0, previous = '', completed = false;
let paragraphIndex = -1;

// Format elapsed time as minutes, seconds and hundredths.
function formatTime(ms) {
    const pad = n => String(n).padStart(2, '0');
    return `${pad(Math.floor(ms / 60000))}:${pad(Math.floor(ms / 1000) % 60)}:${pad(Math.floor(ms / 10) % 100)}`;
}
function calculateWPM(ms) {
    return ms > 0 ? (testArea.value.length / 5) / (ms / 60000) : 0;
}
function updateTimer(ms = performance.now() - startTime) {
    theTimer.textContent = formatTime(ms);
    wpmDisplay.textContent = Math.round(calculateWPM(ms));
}
function renderScores() {
    scores.sort((a, b) => b.wpm - a.wpm || a.ms - b.ms);
    scores = scores.slice(0, 3);
    scoreList.replaceChildren();
    if (!scores.length) {
        const item = document.createElement('li');
        item.textContent = 'No completed tests yet.';
        scoreList.append(item);
    }
    scores.forEach(score => {
        const item = document.createElement('li');
        item.textContent = `${Math.round(score.wpm)} WPM — ${formatTime(score.ms)} (${score.errors} errors)`;
        scoreList.append(item);
    });
}
function saveScore(ms) {
    scores.push({ wpm: calculateWPM(ms), ms, errors });
    renderScores();
    try { localStorage.setItem(storageKey, JSON.stringify(scores)); }
    catch (error) { statusDisplay.textContent += ' Scores could not be saved in this browser.'; }
}
// Count newly inserted incorrect characters, not existing errors or deletions.
function countErrors(value, target) {
    let prefix = 0, suffix = 0;
    while (prefix < previous.length && prefix < value.length && previous[prefix] === value[prefix]) prefix++;
    while (suffix < previous.length - prefix && suffix < value.length - prefix && previous[previous.length - 1 - suffix] === value[value.length - 1 - suffix]) suffix++;
    for (let i = prefix; i < value.length - suffix; i++) {
        if (value[i] !== target[i]) errors++;
    }
    previous = value;
    errorDisplay.textContent = errors;
}
function checkInput() {
    if (completed) return;
    const value = testArea.value, target = origin.textContent;
    if (startTime === null && value.length === 0) return;
    if (startTime === null) {
        startTime = performance.now();
        interval = setInterval(() => updateTimer(), 10);
    }
    countErrors(value, target);
    if (value === target) {
        const ms = Math.max(1, performance.now() - startTime);
        clearInterval(interval);
        completed = true;
        testArea.readOnly = true;
        updateTimer(ms);
        testWrapper.dataset.state = 'complete';
        statusDisplay.textContent = 'Completed! Great job.';
        saveScore(ms);
    } else {
        const correct = target.startsWith(value);
        testWrapper.dataset.state = correct ? 'correct' : 'incorrect';
        statusDisplay.textContent = correct ? 'Keep going!' : 'Typo detected. Check your text.';
        updateTimer();
    }
}
function resetTest(focus = true) {
    clearInterval(interval);
    startTime = null; interval = null; errors = 0; previous = ''; completed = false;
    testArea.readOnly = false;
    testArea.value = '';
    theTimer.textContent = '00:00:00';
    wpmDisplay.textContent = errorDisplay.textContent = '0';
    testWrapper.dataset.state = 'ready';
    statusDisplay.textContent = 'Ready to type.';
    // Select a random paragraph different from the previous one.
    const choices = paragraphs.map((_, i) => i).filter(i => i !== paragraphIndex);
    paragraphIndex = choices[Math.floor(Math.random() * choices.length)];
    origin.textContent = paragraphs[paragraphIndex];
    if (focus) testArea.focus();
}
testArea.addEventListener('input', checkInput);
testArea.addEventListener('paste', event => event.preventDefault());
testArea.addEventListener('drop', event => event.preventDefault());
resetButton.addEventListener('click', () => resetTest());
renderScores();
resetTest(false);
