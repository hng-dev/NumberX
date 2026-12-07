// Sprachen
const lang = (navigator.language || "en").toLowerCase();
const isGerman = lang.startsWith("de");

const texts = {
    de: {
        closeButton: "Schließen",
        startButton: "Starten",
        easyButton: "Leicht",
        mediumButton: "Mittel",
        hardButton: "Schwer",
        guessButton: "Raten",
        deleteButton: "Löschen",
        againButton: "Nochmal",
        guessPlaceholder: "Deine Zahl...",
        intro: (min, max) => `Finde die Zahl zwischen ${min} und ${max}! Schaffst du es?`,
        win: "Du hast gewonnen!",
        higher: (left) => `Die gesuchte Zahl ist größer! Verbleibende Versuche: ${left}`,
        lower: (left) => `Die gesuchte Zahl ist kleiner! Verbleibende Versuche: ${left}`,
        outOfTries: (num) => `Keine Versuche mehr! Die Zahl war ${num}.`,
        rotateInfo: "Bitte drehe dein Gerät!"
    },
    en: {
        closeButton: "Close",
        startButton: "Start",
        easyButton: "Easy",
        mediumButton: "Medium",
        hardButton: "Hard",
        guessButton: "Guess",
        deleteButton: "Delete",
        againButton: "Again",
        guessPlaceholder: "Your number...",
        intro: (min, max) => `Find the number between ${min} and ${max}! Can you do it?`,
        win: "You win!",
        higher: (left) => `The target number is higher! Tries left: ${left}`,
        lower: (left) => `The target number is lower! Tries left: ${left}`,
        outOfTries: (num) => `Out of tries! The number was ${num}.`,
        rotateInfo: "Please rotate your device!"
    }
};

const t = isGerman ? texts.de : texts.en;
document.documentElement.lang = isGerman ? "de" : "en";

// Konstanten
const canvas = document.getElementById("confettiAnimation");
const ctx = canvas.getContext("2d");
const game = document.getElementById("game");
const gamePlay = document.getElementById("gamePlay");
const infoOverlay = document.getElementById("infoOverlay");
const infoButton = document.getElementById("infoButton");
const closeButton = document.getElementById("closeButton");
const startGame = document.getElementById("startGame");
const startButton = document.getElementById("startButton");
const difficultyButtons = document.getElementById("difficultyButtons");
const easyButton = document.getElementById("easyButton");
const mediumButton = document.getElementById("mediumButton");
const hardButton = document.getElementById("hardButton");
const guessInput = document.getElementById("guessInput");
const guessButton = document.getElementById("guessButton");
const deleteButton = document.getElementById("deleteButton");
const againButton = document.getElementById("againButton");
const instructionText = document.getElementById("instructionText");
const digitButtons = keyboard.querySelectorAll("button");
const rotateInfo = document.getElementById("rotateInfo");

// Variablen
let particles = [];
let confettiRunning = false;
let minNumber = 1;
let maxNumber = 100;
let randomNumber = generateRandomNumber(maxNumber);
let guessesCount = 0;
let maxGuesses = 10;
let lastDigitClick = 0;

// Sprachenzuweisung
closeButton.textContent = t.closeButton;
startButton.textContent = t.startButton;
easyButton.textContent = t.easyButton;
mediumButton.textContent = t.mediumButton;
hardButton.textContent = t.hardButton;
guessButton.textContent = t.guessButton;
deleteButton.textContent = t.deleteButton;
againButton.textContent = t.againButton;
guessInput.placeholder = t.guessPlaceholder;
rotateInfo.textContent = t.rotateInfo;

// Fenstergröße für Konfetti ermitteln
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Event Listener
infoButton.addEventListener("click", function () {
    game.style.display = 'none';
    infoOverlay.style.display = 'flex';
});

closeButton.addEventListener("click", function () {
    game.style.display = 'flex';
    infoOverlay.style.display = 'none';
});

startButton.addEventListener("click", function () {
    difficultyButtons.style.display = 'flex';
    startGame.style.display = 'none';
});

guessButton.addEventListener("click", function () {
    const now = Date.now();
    if (now - lastDigitClick < 80) return;
    lastDigitClick = now;

    result();
});

deleteButton.addEventListener("click", () => {
    const now = Date.now();
    if (now - lastDigitClick < 80) return;
    lastDigitClick = now;

    guessInput.value = guessInput.value.slice(0, -1);
});

againButton.addEventListener("click", function () {
    gamePlay.style.display = "none";
    difficultyButtons.style.display = 'flex';
});

easyButton.addEventListener("click", () => difficulty(10, 100));
mediumButton.addEventListener("click", () => difficulty(15, 1000));
hardButton.addEventListener("click", () => difficulty(20, 10000));

// Tastatur
digitButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        const now = Date.now();
        if (now - lastDigitClick < 80) return;
        lastDigitClick = now;

        const nextValue = `${guessInput.value}${btn.textContent.trim()}`;
        const inputMax = typeof maxNumber !== 'undefined' ? maxNumber : 10000;

        if (nextValue !== "" && Number(nextValue) > inputMax) {
            guessInput.value = String(inputMax);
        } else {
            guessInput.value = nextValue;
        }
    });
});

// Schwierigkeit
function difficulty(attempts, maxRange) {
    maxGuesses = attempts;
    maxNumber = maxRange;

    difficultyButtons.style.display = "none";
    gamePlay.style.display = "flex";

    init();
}

// Spielzug auswerten und Meldung ausgeben
function result() {
    const guess = parseInt(guessInput.value);
    guessesCount++;
    const remainingGuesses = maxGuesses - guessesCount;

    if (guess === randomNumber) {
        instructionText.textContent = t.win;
        guessInput.disabled = true;
        document.getElementById("guessButton").disabled = true;
        triggerWin();
        return;
    } else if (guess < randomNumber) {
        instructionText.textContent = t.higher(remainingGuesses);
    } else {
        instructionText.textContent = t.lower(remainingGuesses);
    }

    guessInput.value = "";

    if (guessesCount === maxGuesses && guess !== randomNumber) {
        instructionText.textContent = t.outOfTries(randomNumber);
        digitButtons.forEach((btn) => {
            btn.disabled = true;
        });
        document.getElementById("guessButton").disabled = true;
    }
};

// Spielrunde initialisieren
function init() {
    guessInput.value = "";
    digitButtons.forEach((btn) => {
        btn.disabled = false;
    });
    document.getElementById("guessButton").disabled = false;
    instructionText.textContent = t.intro(minNumber, maxNumber);
    randomNumber = generateRandomNumber(maxNumber);
    guessesCount = 0;
};

// Zufallszahl generieren
function generateRandomNumber(max) {
    if (max === 100) {
        return Math.floor(Math.random() * 100) + 1;
    }

    if (max === 1000) {
        const categories = [
            Math.floor(Math.random() * 9) + 1,
            Math.floor(Math.random() * 90) + 10,
            Math.floor(Math.random() * 901) + 100
        ];
        return categories[Math.floor(Math.random() * categories.length)];
    }

    if (max === 10000) {
        const categories = [
            Math.floor(Math.random() * 9) + 1,
            Math.floor(Math.random() * 90) + 10,
            Math.floor(Math.random() * 900) + 100,
            Math.floor(Math.random() * 9001) + 1000
        ];
        return categories[Math.floor(Math.random() * categories.length)];
    }
}

// Konfetti erzeugen
function createConfettiBurst(count = 120) {
    const colors = ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#ff924c", "#ffffff"];

    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: -20 - Math.random() * 120,
            w: 6 + Math.random() * 8,
            h: 4 + Math.random() * 6,
            color: colors[Math.floor(Math.random() * colors.length)],
            vx: (Math.random() - 0.5) * 4,
            vy: 2 + Math.random() * 4,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.2,
            alpha: 1
        });
    }
}

// Animation berechnen
function updateAndDrawConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.angle += p.spin;

        if (p.y > canvas.height * 0.75) {
            p.alpha -= 0.025;
        }

        if (p.alpha <= 0 || p.y > canvas.height + 30) {
            particles.splice(i, 1);
            continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
    }

    if (particles.length > 0) {
        requestAnimationFrame(updateAndDrawConfetti);
    } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiRunning = false;
    }
}

// Konfetti auslösen
function triggerWin() {
    createConfettiBurst();

    if (!confettiRunning) {
        confettiRunning = true;
        requestAnimationFrame(updateAndDrawConfetti);
    }
}

// Initialisierung
init();