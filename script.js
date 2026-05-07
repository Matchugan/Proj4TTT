const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originTextElement = document.querySelector("#origin-text p");
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");


const wpmDisplay = document.querySelector("#wpm");
const errorsDisplay = document.querySelector("#errors");
const scoreList = document.querySelector("#score-list");

const paragraphs = [
    "The text to test.",
    "Hello World!",
    "This is the typing test.",
    "I like cereal.",
    "My assignment is due in 5 minutes, can I do it?",
    "May the force be with you."
];

let originText = originTextElement.innerHTML;

let timer = [0, 0, 0, 0];
let interval;
let timerIsRunning = false;

let errors = 0;
let hasError = false;
let testIsFinished = false;

const STORAGE_KEY = "topTypingScores";


// Add leading zero to numbers 9 or below (purely for aesthetics):
function addLeadingZero(time) {
    if (time <= 9) {
        time = "0" + time;
    }

    return time;
}


// Run a standard minute/second/hundredths timer:

function standardTimer() {
    let currentTime = 
        addLeadingZero(timer[0]) + ":" + 
        addLeadingZero(timer[1]) + ":" + 
        addLeadingZero(timer[2]);

    theTimer.innerHTML = currentTime;

    timer[3]++;


    // minutes : seconds : hundreths respectively
    timer[0] = Math.floor((timer[3] / 100) / 60); 
    timer[1] = Math.floor((timer[3] / 100) - (timer[0] * 60)); 
    timer[2] = Math.floor(timer[3] - (timer[1] * 100) - (timer[0] * 6000));
    updateWPM();
}



// Match the text entered with the provided text on the page:

function spellCheck() {
    let textEntered = testArea.value;
    let originTextMatch = originText.substring(0, textEntered.length);

    if (textEntered === originText && !testIsFinished) {
        clearInterval(interval);
        testWrapper.style.borderColor = "green";
        timerIsRunning = false;
        testIsFinished = true;
        testArea.disabled = true;

        saveScore();
        displayScores();
    } else {
        if (textEntered === originTextMatch) {
            testWrapper.style.borderColor = "blue";
            hasError = false;
        } else {
            testWrapper.style.borderColor = "orangered";

            if (!hasError) {
                errors++;
                errorsDisplay.innerHTML = errors;
                hasError = true;
            }
        }
    }
}


// Start the timer:

function startTimer() {
    let textEnteredLength = testArea.value.length;

    if (textEnteredLength === 0 && !timerIsRunning && !testIsFinished) {
        timerIsRunning = true;
        interval = setInterval(standardTimer, 10);
    }
}


// Reset everything:
function reset() {
    clearInterval(interval);

    timer = [0, 0, 0, 0];
    timerIsRunning = false;
    testIsFinished = false;

    errors = 0;
    hasError = false;

    testArea.value = "";
    testArea.disabled = false;

    theTimer.innerHTML = "00:00:00";
    wpmDisplay.innerHTML = "0";
    errorsDisplay.innerHTML = "0";

    testWrapper.style.borderColor = "gray";

    originText = getRandomParagraph();
    originTextElement.innerHTML = originText;

    testArea.focus();
}

// Calculate and display WPM
function updateWPM() {
    let totalCharacters = testArea.value.length;
    let totalSeconds = timer[3] / 100;

    if (totalSeconds === 0) {
        wpmDisplay.innerHTML = 0;
        return;
    }

    let wpm = Math.round((totalCharacters / 5) / (totalSeconds / 60));
    wpmDisplay.innerHTML = wpm;
}

// Get a random paragraph
function getRandomParagraph() {
    let randomIndex = Math.floor(Math.random() * paragraphs.length);
    return paragraphs[randomIndex];
}

// Save score to localStorage
function saveScore() {
    let scores = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

    let finalTime = 
        addLeadingZero(timer[0]) + ":" + 
        addLeadingZero(timer[1]) + ":" + 
        addLeadingZero(timer[2]);

    let score = {
        timeValue: timer[3],
        displayTime: finalTime,
        wpm: wpmDisplay.innerHTML,
        errors: errors
    };

    scores.push(score);

    scores.sort(function(a, b) {
        return a.timeValue - b.timeValue;
    });

    scores = scores.slice(0, 3);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
}


// Display top three scores
function displayScores() {
    let scores = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

    scoreList.innerHTML = "";

    if (scores.length === 0) {
        let listItem = document.createElement("li");
        listItem.innerHTML = "No scores yet.";
        scoreList.appendChild(listItem);
        return;
    }

    scores.forEach(function(score) {
        let listItem = document.createElement("li");
        listItem.innerHTML = 
            score.displayTime + 
            " | " + score.wpm + " WPM" + 
            " | " + score.errors + " errors";

        scoreList.appendChild(listItem);
    });
}


// Event listeners for keyboard input and the reset button:

testArea.addEventListener("keypress", startTimer);
testArea.addEventListener("keyup", spellCheck);
resetButton.addEventListener("click", reset);

displayScores();
