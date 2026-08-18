"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check, ShieldAlert } from "lucide-react";

// `history` items come straight from page.js's gameState.history:
// { text: string, isSystem?: boolean, id: number }
export function WordHistory({ history }) {
  return (
    <div className="flex h-full min-h-[260px] flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-4 shadow-lg shadow-black/40">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-white/60">Riwayat</h3>
        <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs tabular-nums text-white/60">
          {history.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {history.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-sm text-white/30">
            Belum ada kata.
            <br />
            Mulai dengan kata apapun~
          </div>
        ) : (
          <ul className="space-y-2">
            <AnimatePresence initial={false}>
              {history.map((entry, idx) => (
                <motion.li
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.2 }}
                  className={`flex items-start gap-2 rounded-lg border p-2 text-sm ${
                    entry.isSystem
                      ? "border-rose-500/30 bg-rose-500/10 text-rose-100"
                      : idx % 2 === 0
                        ? "border-amber-400/20 bg-amber-500/5 text-amber-50"
                        : "border-emerald-400/20 bg-emerald-500/5 text-emerald-100"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      entry.isSystem ? "bg-rose-500/20 text-rose-300" : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {entry.isSystem ? <ShieldAlert className="h-3 w-3" /> : <Check className="h-3 w-3" />}
                  </span>
                  <p className="min-w-0 flex-1 break-words">{entry.text}</p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}
