import React, { useState, useEffect } from 'react';
import { GameScreenState, Point } from './types';
import Button from './components/Button';
import CameraPreview from './components/CameraPreview';
import GameCanvas from './components/GameCanvas';
import RegistrationScreen from './components/RegistrationScreen';
import { createHandLandmarker } from './services/handTracking';

/* ---------------- TYPES ---------------- */
interface LeaderboardEntry {
  name: string;
  score: number;
}

/* ---------------- CONFIG ---------------- */
const GAME_TIME = 60;
const LOGO_SRC = "./logo.png";

/* ---------------- APP ---------------- */
const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameScreenState>(GameScreenState.MENU);
  const [score, setScore] = useState(0);
  const [finalScore, setFinalScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [fingerPos, setFingerPos] = useState<Point | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  /* -------- PRELOAD AI -------- */
  useEffect(() => {
    createHandLandmarker().catch(console.error);
  }, []);

  /* -------- LOAD LEADERBOARD -------- */
  useEffect(() => {
    const saved = localStorage.getItem('fingerSnakeLeaderboard');
    if (saved) setLeaderboard(JSON.parse(saved));
  }, []);

  /* -------- GAME OVER -------- */
  const handleGameOver = (final: number) => {
    setFinalScore(final);

    setLeaderboard(prev => {
      const updated = [...prev, { name: playerName, score: final }]
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);

      localStorage.setItem('fingerSnakeLeaderboard', JSON.stringify(updated));
      return updated;
    });

    setGameState(GameScreenState.RESULT);
  };

  /* -------- INPUT -------- */
  const handleFingerMove = (p: Point) => setFingerPos(p);

  /* ---------------- UI ---------------- */
  return (
    <div className="relative w-screen h-screen bg-slate-900 text-white overflow-hidden">

      {/* LOGO */}
      <div className="absolute top-4 left-4 z-50 flex items-center gap-3">
        <img
          src={LOGO_SRC}
          className="w-16 h-16"
          onError={(e) => (e.currentTarget.style.display = 'none')}
        />
        <span className="text-xl font-bold text-cyan-400 tracking-widest">
          MINTLABS
        </span>
      </div>

      {/* CAMERA */}
      {gameState === GameScreenState.PLAYING && (
        <CameraPreview onFingerMove={handleFingerMove} isActive />
      )}

      {/* ================= MENU ================= */}
      {gameState === GameScreenState.MENU && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70">
          <h1 className="text-7xl font-black bg-gradient-to-br from-cyan-400 to-blue-600 bg-clip-text text-transparent mb-8">
            FINGER SNAKE
          </h1>
          <Button onClick={() => setGameState(GameScreenState.Registration)}>

            START GAME
          </Button>
        </div>
      )}

      {/* ================= REGISTRATION ================= */}
      {gameState === GameScreenState.Registration && (
        <RegistrationScreen
          onSubmit={(name: string) => {
            setPlayerName(name);
            setScore(0);
            setTimeLeft(GAME_TIME);
            setGameState(GameScreenState.PLAYING);
          }}
        />
      )}

      {/* ================= GAME ================= */}
      {gameState === GameScreenState.PLAYING && (
        <>
          <div className="absolute top-4 left-0 right-0 z-40 flex justify-center gap-12 pointer-events-none">
            <div>
              <div className="text-xs text-slate-400">PLAYER</div>
              <div className="font-bold text-cyan-300">{playerName}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">TIME</div>
              <div className={`text-3xl font-mono ${timeLeft < 10 ? 'text-red-500 animate-pulse' : ''}`}>
                {timeLeft}
              </div>
            </div>
          </div>

          <GameCanvas
            fingerPos={fingerPos}
            onGameOver={handleGameOver}
            onScoreUpdate={setScore}
            onTimeUpdate={setTimeLeft}
          />
        </>
      )}

      {/* ================= RESULT ================= */}
      {gameState === GameScreenState.RESULT && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl">
          <div className="flex gap-12 w-[92%] max-w-6xl animate-[slideIn_0.6s_ease-out]">

            {/* SCORE CARD */}
           <div className="w-[380px] rounded-3xl p-8 bg-gradient-to-br from-cyan-900/60 to-slate-900/80 border border-cyan-400/30 shadow-[0_0_40px_rgba(34,211,238,0.25)]">

              <h2 className="text-5xl font-black text-cyan-400 mb-6">
                GAME OVER
              </h2>

              <p className="text-slate-300">PLAYER</p>
              <p className="text-3xl font-bold mb-6">{playerName}</p>

              <p className="text-slate-300 mb-2">FINAL SCORE</p>
              <div className="text-7xl font-mono font-black text-cyan-400 animate-[pop_0.6s_ease-out]">
                {finalScore}
              </div>

              <div className="mt-10 flex gap-6">
                <Button onClick={() => {
                  setScore(0);
                  setTimeLeft(GAME_TIME);
                  setGameState(GameScreenState.PLAYING);
                }}>
                  ▶ Play Again
                </Button>
                <Button variant="secondary" onClick={() => setGameState(GameScreenState.MENU)}>
                  ⬅ Home
                </Button>
              </div>
            </div>

            {/* LEADERBOARD */}
           <div className="flex-1 rounded-3xl p-10 bg-gradient-to-br from-cyan-900/60 to-slate-900/80 border border-cyan-400/30 shadow-[0_0_40px_rgba(34,211,238,0.25)]">

              <h3 className="text-2xl font-black text-violet-300 mb-6 text-center">
                🏆 TOP 10
              </h3>

              <ul className="space-y-3">
                {leaderboard.map((e, i) => {
                  const isCurrent = e.name === playerName && e.score === finalScore;
                  const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;

                  return (
                    <li
                      key={i}
                      className={`flex justify-between px-4 py-2 rounded-lg text-sm
                        ${i < 3 ? 'bg-yellow-400/10' : 'bg-white/5'}
                        ${isCurrent ? 'ring-2 ring-cyan-400 text-cyan-300 font-bold scale-105' : 'text-slate-200'}
                      `}
                    >
                      <span>{medal} {e.name}</span>
                      <span className="font-mono">{e.score}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default App;
