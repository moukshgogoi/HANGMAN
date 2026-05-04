import { categories } from "./words.js";
import { getRandomWord } from "./utils.js";
import { HangmanGame } from "./game.js";
import { playCorrectCheer, playStrokeBeeps, playWrongFall, primeAudio } from "./audio.js";
import {
  updateWordDisplay,
  updateHangman,
  createKeyboard,
  updateStatusBanner,
  updateFriendMood
} from "./ui.js";

let game;
let currentCategory = "";

const categoryScreen = document.getElementById("category-screen");
const gameScreen = document.getElementById("game-screen");
const restartBtn = document.getElementById("restart");
const mainMenuBtn = document.getElementById("main-menu");

function getNextWord(category, previousWord = "") {
  const rawWords = categories[category];

  // 🚫 HARD FAIL if category is wrong
  if (!rawWords) {
    console.error("Invalid category:", category);
    return "error";
  }

  // ✅ Clean + validate words
  const words = rawWords
    .map(w => (w || "").trim().toLowerCase())
    .filter(w => w.length > 1);

  // 🚫 If nothing valid, stop silently breaking game
  if (!words.length) {
    console.error("No valid words in category:", category);
    return "fallback";
  }

  if (words.length === 1) {
    return words[0];
  }

  let nextWord = getRandomWord(words);

  // Avoid repetition
  let safety = 10;
  while (nextWord === previousWord && safety--) {
    nextWord = getRandomWord(words);
  }

  return nextWord;
}

function startGame(category) {
  
  primeAudio();
  currentCategory = category;

  const word = getNextWord(category);

  
  game = new HangmanGame(word);
  console.log("WORD:", word, "| length:", word.length);

  categoryScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  updateWordDisplay(game.getDisplayWord());
  updateHangman(0, game.maxWrong);
  updateStatusBanner("playing");
  updateFriendMood("playing", 0);

  createKeyboard(handleGuess);
}

function restartGame() {
  if (!currentCategory) return;

  primeAudio();

  game = new HangmanGame(getNextWord(currentCategory, game?.word));

  updateWordDisplay(game.getDisplayWord());
  updateHangman(0, game.maxWrong);
  updateStatusBanner("playing");
  updateFriendMood("playing", 0);

  createKeyboard(handleGuess);
}

function returnToMainMenu() {
  currentCategory = "";
  game = undefined;

  gameScreen.classList.add("hidden");
  categoryScreen.classList.remove("hidden");
}

function handleGuess(letter, keyButton) {
  primeAudio();

  const wrongBefore = game.wrongGuesses;
  game.guess(letter);
  const isCorrect = game.wrongGuesses === wrongBefore;

  if (keyButton) {
    keyButton.classList.add(isCorrect ? "correct" : "wrong");
  }

  updateWordDisplay(game.getDisplayWord());
  const revealedUnits = updateHangman(game.wrongGuesses, game.maxWrong);
  updateFriendMood("playing", game.wrongGuesses);

  if (isCorrect) {
    playCorrectCheer(game.isWon());

    if (game.isWon()) {
      lockKeyboard();
      updateStatusBanner("win");
      updateFriendMood("win");
      return;
    }

    updateStatusBanner("correct");
    return;
  }

  if (revealedUnits > 0) {
    playStrokeBeeps(revealedUnits);
  }
  playWrongFall();

  if (game.isLost()) {
    lockKeyboard();
    updateStatusBanner("lose", game.word);
    updateFriendMood("lose");
    return;
  }

  updateStatusBanner("wrong");
}

function lockKeyboard() {
  document.querySelectorAll("#keyboard .key").forEach(button => {
    button.disabled = true;
  });
}

// Category buttons
document.querySelectorAll(".category-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    startGame(btn.dataset.category);
  });
});

// Restart
if (restartBtn) {
  restartBtn.addEventListener("click", restartGame);
}

// Main menu (SAFE)
if (mainMenuBtn) {
  mainMenuBtn.addEventListener("click", returnToMainMenu);
}