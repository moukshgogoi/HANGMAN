export class HangmanGame {
  constructor(word) {
    this.word = word;
    this.guessedLetters = [];
    this.wrongGuesses = 0;
    this.maxWrong = 10;
  }

  guess(letter) {
    if (this.guessedLetters.includes(letter)) return;

    this.guessedLetters.push(letter);

    if (!this.word.includes(letter)) {
      this.wrongGuesses++;
    }
  }

  isWon() {
    return this.word
      .split("")
      .every(l => this.guessedLetters.includes(l));
  }

  isLost() {
    return this.wrongGuesses >= this.maxWrong;
  }

  getDisplayWord() {
    return this.word
      .split("")
      .map(l => (this.guessedLetters.includes(l) ? l : "_"))
      .join(" ");
  }
}