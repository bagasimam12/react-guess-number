import React, { useState, useCallback } from "react";
import {
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Target,
  Zap,
  Volume2,
  VolumeX,
} from "lucide-react";

const NumberGuessingGame = () => {
  const [targetNumber, setTargetNumber] = useState(
    () => Math.floor(Math.random() * 100) + 1,
  );
  const [guess, setGuess] = useState("");
  const [guesses, setGuesses] = useState([]);
  const [message, setMessage] = useState("Tebak angka antara 1 dan 100!");
  const [messageType, setMessageType] = useState("neutral"); // neutral, success, error, warning
  const [gameWon, setGameWon] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [bestScore, setBestScore] = useState(() => {
    const saved = localStorage.getItem("bestScore");
    return saved ? parseInt(saved) : null;
  });
  const [shake, setShake] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Sound effect simulation using visual feedback
  const playSound = useCallback(
    (type) => {
      if (!soundEnabled) return;
      // Visual feedback acts as sound indicator
      const indicator = document.getElementById("sound-indicator");
      if (indicator) {
        indicator.classList.add("animate-ping");
        setTimeout(() => indicator.classList.remove("animate-ping"), 300);
      }
    },
    [soundEnabled],
  );

  const handleGuess = (e) => {
    e.preventDefault();

    if (gameWon) return;

    const numGuess = parseInt(guess);

    if (isNaN(numGuess) || numGuess < 1 || numGuess > 100) {
      setMessage("Masukkan angka valid antara 1-100!");
      setMessageType("error");
      setShake(true);
      playSound("error");
      setTimeout(() => setShake(false), 500);
      return;
    }

    if (guesses.includes(numGuess)) {
      setMessage("Anda sudah menebak angka ini!");
      setMessageType("warning");
      setShake(true);
      playSound("error");
      setTimeout(() => setShake(false), 500);
      return;
    }

    const newGuesses = [...guesses, numGuess];
    setGuesses(newGuesses);
    setAttempts(attempts + 1);
    setGuess("");

    if (numGuess === targetNumber) {
      setGameWon(true);
      setMessage(`🎉 Selamat! Angkanya adalah ${targetNumber}!`);
      setMessageType("success");
      playSound("success");

      if (!bestScore || attempts + 1 < bestScore) {
        setBestScore(attempts + 1);
        localStorage.setItem("bestScore", attempts + 1);
      }
    } else if (numGuess < targetNumber) {
      setMessage("📈 Terlalu rendah! Coba angka lebih tinggi.");
      setMessageType("warning");
      playSound("wrong");
    } else {
      setMessage("📉 Terlalu tinggi! Coba angka lebih rendah.");
      setMessageType("warning");
      playSound("wrong");
    }
  };

  const resetGame = () => {
    setTargetNumber(Math.floor(Math.random() * 100) + 1);
    setGuess("");
    setGuesses([]);
    setMessage("Tebak angka antara 1 dan 100!");
    setMessageType("neutral");
    setGameWon(false);
    setAttempts(0);
    setShake(false);
  };

  const getMessageColor = () => {
    switch (messageType) {
      case "success":
        return "bg-green-500/20 text-green-400 border-green-500/50";
      case "error":
        return "bg-red-500/20 text-red-400 border-red-500/50";
      case "warning":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
      default:
        return "bg-blue-500/20 text-blue-400 border-blue-500/50";
    }
  };

  const getHintIcon = (g) => {
    if (g < targetNumber) return <ArrowUp className="w-4 h-4 text-red-400" />;
    if (g > targetNumber)
      return <ArrowDown className="w-4 h-4 text-blue-400" />;
    return <Target className="w-4 h-4 text-green-400" />;
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-600/30">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Tebak Angka</h1>
          <p className="text-slate-400">Tebak angka rahasia antara 1-100</p>
        </div>

        {/* Game Card */}
        <div className="bg-slate-800 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
          {/* Stats Bar */}
          <div className="bg-slate-700/50 px-6 py-4 flex justify-between items-center border-b border-slate-700">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-sm">Percobaan:</span>
              <span className="text-white font-bold text-lg">{attempts}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-sm">Rekor:</span>
              <span className="text-yellow-400 font-bold text-lg">
                {bestScore || "-"}
              </span>
            </div>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="text-slate-400 hover:text-white transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="w-5 h-5" />
              ) : (
                <VolumeX className="w-5 h-5" />
              )}
            </button>
          </div>

          <div className="p-6">
            {/* Message Display */}
            <div
              className={`rounded-xl border p-4 mb-6 text-center font-medium transition-all duration-300 ${getMessageColor()} ${shake ? "animate-bounce" : ""}`}
            >
              <p className="text-sm md:text-base">{message}</p>
            </div>

            {/* Input Section */}
            {!gameWon ? (
              <form onSubmit={handleGuess} className="space-y-4">
                <div className="relative">
                  <input
                    type="number"
                    value={guess}
                    onChange={(e) => setGuess(e.target.value)}
                    placeholder="Masukkan angka..."
                    min="1"
                    max="100"
                    className="w-full bg-slate-900 border border-slate-600 rounded-xl px-4 py-4 text-white text-center text-2xl font-bold placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-600/25"
                >
                  TEBAK ANGKA
                </button>
              </form>
            ) : (
              <div className="text-center space-y-4">
                <div className="text-6xl mb-4">🎉</div>
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                  <p className="text-yellow-400 font-bold text-lg">
                    Skor: {attempts} percobaan
                  </p>
                  {bestScore === attempts && (
                    <p className="text-yellow-300 text-sm mt-1">
                      🏆 Rekor Baru!
                    </p>
                  )}
                </div>
                <button
                  onClick={resetGame}
                  className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-green-600/25"
                >
                  <RotateCcw className="w-5 h-5" />
                  MAIN LAGI
                </button>
              </div>
            )}

            {/* History */}
            {guesses.length > 0 && (
              <div className="mt-6">
                <h3 className="text-slate-400 text-sm font-semibold mb-3 uppercase tracking-wider">
                  Riwayat Tebakan
                </h3>
                <div className="flex flex-wrap gap-2">
                  {guesses.map((g, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-bold ${
                        g === targetNumber
                          ? "bg-green-500/20 text-green-400 border border-green-500/30"
                          : "bg-slate-700 text-slate-300 border border-slate-600"
                      }`}
                    >
                      {g}
                      {g !== targetNumber && getHintIcon(g)}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Progress Bar */}
            <div className="mt-6">
              <div className="flex justify-between text-xs text-slate-500 mb-2">
                <span>1</span>
                <span>50</span>
                <span>100</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 transition-all duration-500"
                  style={{ width: `${Math.min((attempts / 10) * 100, 100)}%` }}
                />
              </div>
              <p className="text-center text-xs text-slate-500 mt-2">
                {gameWon
                  ? "Game Selesai!"
                  : `${10 - attempts} nyawa tersisa (optimal)`}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-slate-600 text-sm mt-6">
          Gunakan strategi biner untuk menang lebih cepat!
        </p>
      </div>

      {/* Sound Indicator */}
      <div
        id="sound-indicator"
        className="fixed top-4 right-4 w-3 h-3 bg-indigo-500 rounded-full opacity-0"
      />
    </div>
  );
};

export default NumberGuessingGame;
