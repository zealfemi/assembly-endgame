import { useState } from "react";
import clsx from "clsx";
import { languages } from "./components/languages";
import { getFarewellText, getRandomWord } from "./components/utils";
import Confetti from "react-confetti";
import { SpeedInsights } from "@vercel/speed-insights/react";

function App() {
  // State values
  const [currentWord, setCurrentWord] = useState(() => getRandomWord());
  const [guessedLetters, setGuessedLetters] = useState([]);

  // Derived values
  const wrongGuessCount = guessedLetters.filter(
    (letter) => !currentWord.includes(letter),
  ).length;

  const gameLost = wrongGuessCount === languages.length - 1;
  const gameWon = currentWord
    .split("")
    .every((letter) => guessedLetters.includes(letter));
  const isGameOver = gameLost || gameWon;

  const lastLetterGuessed = guessedLetters[guessedLetters.length - 1];
  const isLastGuessedIncorrect =
    lastLetterGuessed && !currentWord.includes(lastLetterGuessed);
  const numGuessesLeft = languages.length - 1;

  // Static values
  const alphabet = "abcdefghijklmnopqrstuvwxyz";

  const languagesList = languages.map((language, index) => {
    const styles = {
      color: language.color,
      backgroundColor: language.backgroundColor,
    };
    const isLanguageLost = index < wrongGuessCount;
    const className = clsx("chip", { lost: isLanguageLost });

    return (
      <span style={styles} className={className} key={language.name}>
        {language.name}
      </span>
    );
  });

  const wordEl = currentWord.split("").map((letter, index) => {
    const revealLetters = gameLost || guessedLetters.includes(letter);
    const className = clsx(
      gameLost && !guessedLetters.includes(letter) && "missed-letter",
    );

    return (
      <span key={index} className={className}>
        {revealLetters ? letter : ""}
      </span>
    );
  });

  const keyboardEl = alphabet.split("").map((letter) => {
    const isGuessed = guessedLetters.includes(letter);
    const isCorrect = isGuessed && currentWord.includes(letter);
    const isWrong = isGuessed && !currentWord.includes(letter);
    const className = clsx({
      correct: isCorrect,
      wrong: isWrong,
    });

    return (
      <button
        key={letter}
        onClick={() => addGuessedLetter(letter)}
        className={className}
        aria-label={`Letter ${letter}`}
        disabled={isGameOver}
        aria-disabled={guessedLetters.includes(letter)}
      >
        {letter.toUpperCase()}
      </button>
    );
  });

  function addGuessedLetter(letter) {
    setGuessedLetters((prevLetters) =>
      prevLetters.includes(letter) ? prevLetters : [...prevLetters, letter],
    );
  }

  function renderGameStatus() {
    if (!isGameOver && isLastGuessedIncorrect) {
      return <p>{getFarewellText(languages[wrongGuessCount - 1].name)}</p>;
    }

    if (isGameOver) {
      if (gameWon) {
        return (
          <>
            <h2>You win!</h2>
            <p>Well done! 🎉</p>
          </>
        );
      } else {
        return (
          <>
            <h2>Game over!</h2>
            <p>You lose! Better start learning Assembly 😭</p>
          </>
        );
      }
    }
  }

  function startNewGame() {
    setCurrentWord(() => getRandomWord());
    setGuessedLetters([]);
  }

  return (
    <main>
      {gameWon && <Confetti recycle={false} numberOfPieces={1000} />}
      <SpeedInsights />
      <header>
        <h1>Assembly: Endgame</h1>
        <p>
          Guess the word within 8 attempts to keep the programming world safe
          from Assembly!
        </p>
      </header>

      <section
        className={clsx("game-status", {
          won: gameWon,
          lost: gameLost,
          farewell: !isGameOver && isLastGuessedIncorrect,
        })}
        aria-live="polite"
        role="status"
      >
        {renderGameStatus()}
      </section>
      {/* Combined visually-hidden aria-live region for status updates */}
      <section className="sr-only" aria-live="polite" role="status">
        <p>
          {currentWord.includes(lastLetterGuessed)
            ? `Correct! The letter ${lastLetterGuessed} is in the word.`
            : `Sorry, the letter ${lastLetterGuessed} is not in the word.`}
          You have {numGuessesLeft} attempts left.
        </p>
        <p>
          Current word:{" "}
          {currentWord
            .split("")
            .map((letter) =>
              guessedLetters.includes(letter) ? letter + "." : "blank.",
            )
            .join(" ")}
        </p>
      </section>
      <section className="language-chips">{languagesList}</section>
      <section className="word">{wordEl}</section>
      <section className="keyboard">{keyboardEl}</section>
      {isGameOver && (
        <button className="new-game" onClick={startNewGame}>
          New Game
        </button>
      )}
    </main>
  );
}

export default App;
