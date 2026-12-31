"use client";

import { motion } from "framer-motion";
import { Send, Flag } from "lucide-react";
import { PlayerCard } from "./PlayerCard";
import { WordHistory } from "./WordHistory";

export function GameScreen({
  gameState,
  mode,
  playerNum,
  roomId,
  timeLeft,
  inputValue,
  setInputValue,
  isError,
  isSuccess,
  isValidating,
  notice,
  inputRef,
  onSubmit,
  onQuit,
}) {
  const isMyTurn = playerNum === gameState.currentPlayer;
  const timerColor = timeLeft <= 10 ? "text-rose-400" : timeLeft <= 20 ? "text-amber-400" : "text-emerald-400";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 sm:px-6 sm:py-6"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={onQuit}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/60 transition-colors hover:bg-white/[0.08]"
        >
          <Flag className="h-3.5 w-3.5" />
          Keluar
        </button>
        <div className={`text-2xl font-bold tabular-nums ${timerColor} transition-colors`}>{timeLeft}s</div>
      </div>

      {/* Player cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <PlayerCard
          name={mode === "ai" ? "COMP (AI)" : `P2${playerNum === 2 ? " (YOU)" : ""}`}
          lives={gameState.chances.p2}
          maxLives={5}
          score={gameState.scores.p2}
          isAI={mode === "ai"}
          isActive={gameState.currentPlayer === 2}
          side="right"
        />
        <PlayerCard
          name={`P1${playerNum === 1 ? " (YOU)" : ""}`}
          lives={gameState.chances.p1}
          maxLives={5}
          score={gameState.scores.p1}
          isActive={gameState.currentPlayer === 1}
          side="left"
        />
      </div>

      {/* Main play area */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <motion.div
          animate={isError ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : isSuccess ? { scale: [1, 1.03, 1] } : {}}
          transition={{ duration: isError ? 0.5 : 0.4 }}
          className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 shadow-xl shadow-black/40 sm:p-6"
        >
          <div className="mb-4 text-center sm:mb-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.25em] text-white/40">Kata terakhir</p>
            <p className="font-jp-serif mb-1 text-4xl font-bold text-white sm:text-5xl">{gameState.lastWord}</p>
            <p className="mb-5 text-sm text-white/50">{gameState.lastMeaning}</p>

            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-amber-400/60 bg-gradient-to-br from-amber-500/20 to-rose-500/15 shadow-2xl shadow-amber-500/20 sm:h-28 sm:w-28">
              <span className="font-jp-serif text-6xl font-bold text-amber-200 sm:text-7xl">{gameState.targetChar || "?"}</span>
            </div>
            <p className="mt-2 text-[11px] uppercase tracking-widest text-white/30">Awalan</p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit();
            }}
            className="space-y-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={isMyTurn ? "Ketik kata..." : "Tunggu giliran..."}
              disabled={!isMyTurn || isValidating}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className={`font-jp-serif w-full rounded-xl border-2 bg-black/40 px-4 py-4 text-2xl text-white outline-none transition-colors sm:text-3xl ${
                isMyTurn ? "border-white/15 placeholder:text-white/30 focus:border-amber-400/70" : "border-white/5 placeholder:text-white/20"
              }`}
            />
            {notice && (
              <p role="alert" className="text-center text-sm text-amber-300">
                {notice}
              </p>
            )}
            <button
              type="submit"
              disabled={!isMyTurn || isValidating || !inputValue.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-amber-500 to-rose-500 py-3.5 text-base font-semibold text-white shadow-lg shadow-rose-500/30 transition-all hover:shadow-rose-500/50 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              <Send className="h-4 w-4" />
              {isValidating ? "Mengecek..." : "Kirim"}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-white/40">
            <span>Validasi via Jisho.org</span>
            <span>·</span>
            <span>Berakhir ん = kalah</span>
            <span>·</span>
            <span>+10 poin per kata benar</span>
          </div>

          {mode === "multiplayer" && roomId && (
            <p className="mt-3 text-center text-[11px] uppercase tracking-widest text-white/25">Room: {roomId}</p>
          )}
        </motion.div>

        <WordHistory history={gameState.history} />
      </div>
    </motion.div>
  );
}
