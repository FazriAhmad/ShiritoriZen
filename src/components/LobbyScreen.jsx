"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check, Loader2 } from "lucide-react";

export function LobbyScreen({ roomId, onCancel }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(roomId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-16 text-center"
    >
      <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.25em] text-white/40">Menunggu Player 2</h2>

      <div className="mb-6 w-full rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-500/15 to-rose-500/10 p-6">
        <p className="mb-2 text-xs uppercase tracking-wider text-white/50">Kode Room</p>
        <div className="flex items-center justify-center gap-3">
          <p className="font-mono text-5xl font-bold tracking-[0.2em] text-amber-200">{roomId}</p>
          <button
            onClick={handleCopy}
            className="rounded-full bg-white/10 p-2 text-white/70 transition-colors hover:bg-white/20"
            title="Salin kode"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
        <p className="mt-3 text-xs text-white/40">Bagikan kode ini ke teman kamu</p>
      </div>

      <div className="mb-8 flex items-center gap-3 rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-white/40">
        <Loader2 className="h-4 w-4 animate-spin" />
        Game akan otomatis dimulai saat pemain lain bergabung.
      </div>

      <button
        onClick={onCancel}
        className="rounded-full border border-white/10 bg-white/[0.04] px-5 py-2 text-sm text-white/60 transition-colors hover:bg-white/[0.08]"
      >
        Batal
      </button>
    </motion.div>
  );
}
