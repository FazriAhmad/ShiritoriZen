"use client";

import { motion } from "framer-motion";
import { Cpu, Users, Sparkles, Languages } from "lucide-react";

export function MenuScreen({ script, setScript, onStartAI, onCreateRoom, roomIdInput, onRoomIdChange, onJoinRoom, isConnecting }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-10 sm:py-16"
    >
      <div className="mb-8 text-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: "spring" }}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-amber-200"
        >
          <Sparkles className="h-3.5 w-3.5" />
          文字遊び
        </motion.div>
        <motion.h1
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="font-jp-serif text-6xl font-bold tracking-tight text-white sm:text-7xl"
        >
          <span className="bg-gradient-to-br from-amber-200 via-rose-300 to-rose-500 bg-clip-text text-transparent">
            しりとり
          </span>
        </motion.h1>
        <motion.p
          initial={{ y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="mt-3 text-base text-white/60"
        >
          Sambung kata Jepang. Kata terakhir menentukan huruf pertama kata berikutnya.
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-2 text-xs text-white/40"
        >
          berakhir <span className="font-bold text-rose-400">ん/ン</span> = kalah otomatis
        </motion.p>
      </div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="w-full rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/50 backdrop-blur-sm sm:p-8"
      >
        <div className="mb-6">
          <label className="mb-3 flex items-center gap-2 text-sm font-medium text-white/70">
            <Languages className="h-4 w-4" />
            Pilih Aksara
          </label>
          <div className="grid grid-cols-2 gap-3">
            <ScriptButton active={script === "hiragana"} onClick={() => setScript("hiragana")} label="Hiragana" sub="ひらがな" />
            <ScriptButton active={script === "katakana"} onClick={() => setScript("katakana")} label="Katakana" sub="カタカナ" />
          </div>
        </div>

        <div className="space-y-3">
          <ModeButton icon={<Cpu className="h-5 w-5" />} label="VS Komputer" sub="Main solo melawan AI" color="violet" onClick={onStartAI} />
          <ModeButton icon={<Users className="h-5 w-5" />} label="Buat Room Online" sub="Kode 6 karakter, undang teman" color="rose" onClick={onCreateRoom} disabled={isConnecting} />
        </div>

        <div className="my-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-widest text-white/30">
          <span className="h-px flex-1 bg-white/10" />
          Atau Gabung Room
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={roomIdInput}
            onChange={(e) => onRoomIdChange(e.target.value.toUpperCase())}
            placeholder="KODE 6 HURUF"
            maxLength={6}
            className="flex-1 rounded-lg border border-white/10 bg-black/30 px-4 py-2.5 font-mono text-lg tracking-[0.3em] text-white placeholder-white/30 outline-none focus:border-amber-400/50"
          />
          <button
            onClick={onJoinRoom}
            disabled={isConnecting}
            className="rounded-lg bg-gradient-to-br from-amber-500 to-rose-500 px-5 py-2.5 font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            Gabung
          </button>
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-8 max-w-md text-center text-xs text-white/40"
      >
        5 nyawa per pemain · 45 detik per giliran · +10 poin per kata benar
        <br />
        Validasi kata via <span className="font-semibold text-white/60">Jisho.org</span>
      </motion.p>
    </motion.div>
  );
}

function ScriptButton({ active, onClick, label, sub }) {
  return (
    <button
      onClick={onClick}
      className={`relative flex flex-col items-start rounded-xl border-2 p-4 text-left transition-all ${
        active
          ? "border-amber-400/70 bg-amber-400/10 shadow-[0_0_0_3px_rgba(251,191,36,0.15)]"
          : "border-white/10 bg-white/[0.03] hover:border-white/20"
      }`}
    >
      <span className={`text-xs font-semibold uppercase tracking-wider ${active ? "text-amber-300" : "text-white/60"}`}>{label}</span>
      <span className={`mt-1 font-jp-serif text-2xl font-bold ${active ? "text-white" : "text-white/70"}`}>{sub}</span>
    </button>
  );
}

function ModeButton({ icon, label, sub, color, onClick, disabled }) {
  const colorClasses =
    color === "violet"
      ? "from-violet-500/15 to-fuchsia-500/10 hover:border-violet-400/50 hover:from-violet-500/25"
      : "from-rose-500/15 to-amber-500/10 hover:border-rose-400/50 hover:from-rose-500/25";
  return (
    <motion.button
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      disabled={disabled}
      className={`group relative flex w-full items-center gap-4 rounded-xl border border-white/10 bg-gradient-to-br p-4 text-left transition-all disabled:opacity-40 ${colorClasses}`}
    >
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-md ${
          color === "violet" ? "bg-gradient-to-br from-violet-500 to-fuchsia-600" : "bg-gradient-to-br from-rose-500 to-amber-500"
        }`}
      >
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-base font-semibold text-white">{label}</p>
        <p className="text-xs text-white/50">{sub}</p>
      </div>
      <span className="text-2xl text-white/30 transition-transform group-hover:translate-x-1">→</span>
    </motion.button>
  );
}
