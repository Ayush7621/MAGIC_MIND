// ======================================
// MAGIC MIND - GAME LOGIC
// ======================================

let cards = [];
let currentQuestion = 0;
let guessedNumber = 0;


// HTML ELEMENTS

const welcomeScreen = document.getElementById("welcome-screen");
const deckScreen = document.getElementById("deck-screen");
const questionScreen = document.getElementById("question-screen");
const resultScreen = document.getElementById("result-screen");

const startBtn = document.getElementById("start-btn");
const continueBtn = document.getElementById("continue-btn");
const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const restartBtn = document.getElementById("restart-btn");

const deckContainer = document.getElementById("deck-container");
const questionCards = document.getElementById("question-cards");

const questionTitle = document.getElementById("question-title");
const progressText = document.getElementById("progress-text");
const resultCard = document.getElementById("result-card");


// ======================================
// SHOW AND HIDE SCREENS
// ======================================

function showScreen(screen) {

    welcomeScreen.classList.add("hidden");
    deckScreen.classList.add("hidden");
    questionScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");

    screen.classList.remove("hidden");
}


// ======================================
// CREATE PLAYING CARD DESIGN
// ======================================

function createCardHTML(card) {

    const isRed = ["♥", "♦"].includes(card.suit);

    const colorClass = isRed ? "red" : "black";

    return `
        <div class="playing-card ${colorClass}">
            <span class="rank">${card.rank}</span>
            <span class="suit">${card.suit}</span>
        </div>
    `;
}


// ======================================
// START GAME
// ======================================

async function startGame() {

    try {

        startBtn.disabled = true;
        startBtn.textContent = "SHUFFLING...";

        const response = await fetch("/start");

        if (!response.ok) {
            throw new Error("Unable to start game.");
        }

        const data = await response.json();

        cards = data.cards;

        currentQuestion = 0;
        guessedNumber = 0;

        displayDeck();

        showScreen(deckScreen);

    }

    catch (error) {

        alert("Something went wrong: " + error.message);

    }

    finally {

        startBtn.disabled = false;
        startBtn.textContent = "START MAGIC";

    }
}


// ======================================
// DISPLAY ALL 52 CARDS
// ======================================

function displayDeck() {

    deckContainer.innerHTML = "";

    cards.forEach(card => {

        deckContainer.innerHTML += createCardHTML(card);

    });

}


// ======================================
// START MAGIC QUESTIONS
// ======================================

function startQuestions() {

    currentQuestion = 0;
    guessedNumber = 0;

    displayQuestion();

    showScreen(questionScreen);

}


// ======================================
// DISPLAY QUESTION CARDS
// ======================================

function displayQuestion() {

    const value = 2 ** currentQuestion;

    questionTitle.textContent =
        "CARD SET " + (currentQuestion + 1);

    progressText.textContent =
        "QUESTION " + (currentQuestion + 1) + " OF 6";

    questionCards.innerHTML = "";

    cards.forEach((card, index) => {

        const position = index + 1;

        if ((position & value) !== 0) {

            questionCards.innerHTML += createCardHTML(card);

        }

    });

}


// ======================================
// CHECK PLAYER ANSWER
// ======================================

function answerQuestion(answer) {

    if (answer === true) {

        guessedNumber += 2 ** currentQuestion;

    }

    currentQuestion++;

    if (currentQuestion < 6) {

        displayQuestion();

    }

    else {

        revealCard();

    }

}


// ======================================
// REVEAL THE SELECTED CARD
// ======================================

async function revealCard() {

    try {

        const response = await fetch("/reveal", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                number: guessedNumber
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to reveal card.");
        }

        const card = data.card;

        const isRed = ["♥", "♦"].includes(card.suit);

        const colorClass = isRed ? "red" : "black";

        resultCard.className = "result-card " + colorClass;

        resultCard.innerHTML = `
            <span class="rank">${card.rank}</span>
            <span class="suit">${card.suit}</span>
        `;

        showScreen(resultScreen);
        playMagicSound();

    }

    catch (error) {

        alert("Magic failed: " + error.message);

    }

}


// ======================================
// RESTART GAME
// ======================================

function restartGame() {

    cards = [];

    currentQuestion = 0;

    guessedNumber = 0;

    showScreen(welcomeScreen);

}


// ======================================
// BUTTON EVENTS
// ======================================

startBtn.addEventListener("click", startGame);

continueBtn.addEventListener("click", startQuestions);

yesBtn.addEventListener("click", () => {
    answerQuestion(true);
});

noBtn.addEventListener("click", () => {
    answerQuestion(false);
});

restartBtn.addEventListener("click", restartGame);
// ======================================
// MAGICAL SOUND EFFECT
// ======================================

function playMagicSound() {

    const audio = new AudioContext();

    const oscillator = audio.createOscillator();

    const gain = audio.createGain();

    oscillator.connect(gain);

    gain.connect(audio.destination);

    oscillator.type = "sine";

    oscillator.frequency.setValueAtTime(
        400,
        audio.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        1000,
        audio.currentTime + 0.5
    );

    gain.gain.setValueAtTime(
        0.3,
        audio.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.01,
        audio.currentTime + 1
    );

    oscillator.start();

    oscillator.stop(audio.currentTime + 1);

    oscillator.onended = () => audio.close();
}