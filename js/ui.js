export function updateWordDisplay(word) {
  const wordElement = document.getElementById("word");

  // ✅ FIX: robust splitting (prevents 1-letter bug)
  const letters = word.trim().split(/\s+/);
  const currentLetters = wordElement.dataset.wordState
    ? wordElement.dataset.wordState.trim().split(/\s+/)
    : [];

  // Prevent unnecessary DOM updates
  if (
    currentLetters.length === letters.length &&
    currentLetters.every((letter, index) => letter === letters[index])
  ) {
    return;
  }

  const fragment = document.createDocumentFragment();

  wordElement.replaceChildren();
  wordElement.setAttribute(
    "aria-label",
    letters.map(letter => (letter === "_" ? "blank" : letter)).join(", ")
  );

  // Keep original string (safe now because parsing is fixed)
  wordElement.dataset.wordState = word;

  letters.forEach(letter => {
    const slot = document.createElement("span");
    slot.className = "word-slot";

    if (letter === "_") {
      slot.classList.add("is-hidden");
      slot.textContent = " ";
    } else {
      slot.textContent = letter;
    }

    fragment.appendChild(slot);
  });

  wordElement.appendChild(fragment);
}

export function updateHangman(stage, maxStage) {
  const frame = document.querySelector(".hangman-frame");
  const parts = document.querySelectorAll("#hangman-svg .draw");
  let revealedUnits = 0;

  parts.forEach(part => {
    const revealAt = Number(part.dataset.stage);
    const shouldShow = revealAt <= stage;
    const wasShown = part.classList.contains("show");

    if (shouldShow && !wasShown) {
      const units = [...part.querySelectorAll("[data-beep]")];
      units.forEach((unit, index) => {
        unit.style.setProperty("--draw-delay", String(index));
      });
      revealedUnits += units.length || 1;
    }

    if (!shouldShow) {
      part.querySelectorAll("[data-beep]").forEach(unit => {
        unit.style.removeProperty("--draw-delay");
      });
    }

    part.classList.toggle("show", shouldShow);
  });

  if (frame) {
    frame.dataset.stage = String(stage);
  }

  updateDangerMeter(stage, maxStage);
  return revealedUnits;
}

function updateDangerMeter(stage, maxStage) {
  const count = document.getElementById("mistake-count");
  const fill = document.getElementById("meter-fill");
  const copy = document.getElementById("meter-copy");
  const percent = Math.min((stage / maxStage) * 100, 100);

  if (count) {
    count.textContent = `${stage} / ${maxStage}`;
  }

  if (fill) {
    fill.style.width = `${percent}%`;
  }

  if (!copy) return;

  if (stage === 0) {
    copy.textContent = "Stage clear. No parts locked in yet.";
    return;
  }

  if (stage < maxStage / 2) {
    copy.textContent = "The chamber is warming up. Stay sharp.";
    return;
  }

  if (stage < maxStage) {
    copy.textContent = "Pressure rising. One more bad streak and it gets tense.";
    return;
  }

  copy.textContent = "Full lock-in. The mascot is fully built.";
}

export function updateStatusBanner(state, word = "") {
  const banner = document.getElementById("status-banner");
  const title = document.getElementById("status-title");
  const text = document.getElementById("status-text");

  banner.classList.remove("is-win", "is-lose");

  if (state === "correct") {
    title.textContent = "Nice hit.";
    text.textContent = "That letter landed. Keep chaining the good guesses.";
    return;
  }

  if (state === "wrong") {
    title.textContent = "Wrong guess.";
    text.textContent = "The chamber added another piece. Pull it back with a smart pick.";
    return;
  }

  if (state === "win") {
    banner.classList.add("is-win");
    title.textContent = "You won!";
    text.textContent = "Clean rescue. You solved the word before the mascot fully locked in.";
    return;
  }

  if (state === "lose") {
    banner.classList.add("is-lose");
    title.textContent = `You lost. The correct word was ${word.toUpperCase()}.`;
    text.textContent = "Hit restart for another round.";
    return;
  }

  title.textContent = "Pick letters carefully.";
  text.textContent = "Each miss locks another part of the mascot into place.";
}

function getFallbackPhoto(label) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 380">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1f355c" />
          <stop offset="100%" stop-color="#0b1425" />
        </linearGradient>
      </defs>
      <rect width="320" height="380" rx="28" fill="url(#bg)" />
      <circle cx="160" cy="130" r="58" fill="#5bc0ff" fill-opacity="0.28" />
      <path d="M78 314c16-58 58-92 82-92s66 34 82 92" fill="#2be4b8" fill-opacity="0.18" />
      <text x="160" y="348" text-anchor="middle" fill="#f8fbff" font-size="28" font-family="Arial, sans-serif">${label}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function updateFriendMood(state, wrongGuesses = 0) {
  const photo = document.getElementById("friend-photo");
  const mood = document.getElementById("friend-mood");

  let selectedMood = {
    src: "assets/friend/neutral.jpg",
    label: "Calm... for now",
    alt: "Your friend looking calm while the game begins"
  };

  if (state === "win") {
    selectedMood = {
      src: "assets/friend/happy.jpg",
      label: "Big victory grin",
      alt: "Your friend smiling after you win the game"
    };
  } else if (state === "lose") {
    selectedMood = {
      src: "assets/friend/upset.jpg",
      label: "Not impressed",
      alt: "Your friend looking upset after too many wrong guesses"
    };
  } else if (wrongGuesses >= 4) {
    selectedMood = {
      src: "assets/friend/upset.jpg",
      label: "Very worried now",
      alt: "Your friend looking nervous as the round gets risky"
    };
  } else if (wrongGuesses >= 2) {
    selectedMood = {
      src: "assets/friend/neutral.jpg",
      label: "Side-eye activated",
      alt: "Your friend watching closely after a few mistakes"
    };
  }

  photo.onerror = () => {
    photo.onerror = null;
    photo.src = getFallbackPhoto(selectedMood.label);
  };
  photo.src = selectedMood.src;
  photo.alt = selectedMood.alt;

  if (mood) {
    mood.textContent = selectedMood.label;
  }
}

export function createKeyboard(onClick) {
  const keyboard = document.getElementById("keyboard");
  keyboard.innerHTML = "";

  "abcdefghijklmnopqrstuvwxyz".split("").forEach(letter => {
    const btn = document.createElement("button");
    btn.textContent = letter;
    btn.classList.add("key");
    btn.type = "button";
    btn.setAttribute("aria-label", `Guess ${letter}`);

    btn.addEventListener("click", () => {
      btn.disabled = true;
      onClick(letter, btn);
    });

    keyboard.appendChild(btn);
  });
}
