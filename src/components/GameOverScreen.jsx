"use client";

import { motion } from "framer-motion";
import { Trophy, RefreshCw, Home, Sparkles } from "lucide-react";
import { Confetti } from "./Confetti";

export function GameOverScreen({ gameState, mode, playerNum, onRestart, onBackToMenu }) {
  const { winner, scores, reason } = gameState;
  const winnerName = winner === 1 ? "Player Satu" : mode === "ai" ? "Komputer" : "Player Dua";
  const youWon = winner === playerNum;

  return (
    <div className="relative mx-auto flex w-full max-w-xl flex-col items-center px-4 py-10">
      <Confetti active={!!winner} />

      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 18 }}
        className="mb-8 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.15, type: "spring", stiffness: 250 }}
          className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-rose-500 shadow-2xl shadow-amber-500/40"
        >
          <Trophy className="h-12 w-12 text-white" />
        </motion.div>

        <h1 className="font-jp-serif bg-gradient-to-br from-amber-200 via-rose-300 to-rose-500 bg-clip-text text-5xl font-bold tracking-tight text-transparent sm:text-6xl">
          {youWon ? "Kamu Menang!" : `${winnerName} Menang`}
        </h1>
        <p className="mt-2 text-sm text-white/50 sm:text-base">{reason}</p>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="mb-8 w-full rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/40"
      >
        <h3 className="mb-4 text-center text-xs font-semibold uppercase tracking-wider text-white/40">Skor Akhir</h3>
        <div className="flex items-center justify-center gap-8">
          <ScoreItem label="P1" value={scores.p1} highlight={winner === 1} />
          <div className="h-10 w-px bg-white/10" />
          <ScoreItem label={mode === "ai" ? "COMP" : "P2"} value={scores.p2} highlight={winner === 2} />
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="flex w-full flex-col gap-3 sm:flex-row"
      >
        <button
          onClick={onRestart}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-amber-500 to-rose-500 py-3.5 text-base font-semibold text-white shadow-lg shadow-rose-500/30 transition-all hover:shadow-rose-500/50"
        >
          <RefreshCw className="h-4 w-4" />
          Main Lagi
        </button>
        <button
          onClick={onBackToMenu}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] py-3.5 text-base font-semibold text-white/80 transition-colors hover:bg-white/[0.08]"
        >
          <Home className="h-4 w-4" />
          Menu Utama
        </button>
      </motion.div>
    </div>
  );
}

function ScoreItem({ label, value, highlight }) {
  return (
    <div className="flex flex-col items-center">
      <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-white/40">
        {highlight && <Sparkles className="h-3 w-3 text-amber-300" />}
        {label}
      </p>
      <p className={`text-3xl font-bold tabular-nums ${highlight ? "text-amber-300" : "text-white/70"}`}>{value}</p>
    </div>
  );
}
