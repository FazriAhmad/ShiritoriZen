"use client";

import { motion } from "framer-motion";
import { Heart, Cpu, User, Sparkles } from "lucide-react";

export function PlayerCard({ name, lives, maxLives, score, isAI, isActive, side, lastWord }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-2xl border p-4 transition-colors duration-300 sm:p-5 ${
        isActive
          ? "border-amber-400/70 bg-gradient-to-br from-amber-500/15 via-rose-900/30 to-indigo-950/60 shadow-[0_0_0_1px_rgba(251,191,36,0.4),0_8px_30px_-12px_rgba(251,191,36,0.4)]"
          : "border-white/10 bg-white/[0.04] shadow-lg shadow-black/40"
      }`}
    >
      {isActive && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-2xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.6, 0] }}
          transition={{ duration: 2.4, repeat: Infinity }}
          style={{ boxShadow: "0 0 0 1px rgba(251,191,36,0.5) inset" }}
        />
      )}

      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-md ${
            isAI ? "bg-gradient-to-br from-violet-500 to-fuchsia-600" : "bg-gradient-to-br from-rose-500 to-amber-500"
          }`}
        >
          {isAI ? <Cpu className="h-5 w-5" /> : <User className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-semibold text-white">{name}</h3>
            {isActive && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300"
              >
                <Sparkles className="h-3 w-3" />
                Giliran
              </motion.span>
            )}
          </div>
          <p className="text-xs text-white/50">
            {isAI ? "Komputer" : "Pemain"}
            {side === "right" ? " 2" : " 1"}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-white/40">Skor</p>
          <p className="text-2xl font-bold tabular-nums text-amber-300">{score}</p>
        </div>
        <div className="flex flex-col items-end">
          <p className="text-[10px] font-medium uppercase tracking-wider text-white/40">Nyawa</p>
          <div className="flex gap-1">
            {Array.from({ length: maxLives }).map((_, i) => (
              <motion.span
                key={i}
                initial={false}
                animate={{ scale: i < lives ? 1 : 0.8, opacity: i < lives ? 1 : 0.25 }}
                transition={{ duration: 0.2 }}
              >
                <Heart
                  className={`h-4 w-4 ${i < lives ? "fill-rose-500 text-rose-500" : "fill-transparent text-white/30"}`}
                />
              </motion.span>
            ))}
          </div>
        </div>
      </div>

      {lastWord && (
        <div className="mt-3 rounded-lg bg-black/30 px-3 py-2">
          <p className="text-[10px] uppercase tracking-wider text-white/40">Kata terakhir</p>
          <p className="font-jp-serif text-lg font-semibold text-white">{lastWord}</p>
        </div>
      )}
    </motion.div>
  );
}
