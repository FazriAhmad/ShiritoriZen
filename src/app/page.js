"use client";

import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { db } from '@/lib/firebase';
import { ref, set, onValue, update, push, child } from "firebase/database";
import { BackgroundDecor } from '@/components/BackgroundDecor';
import { MenuScreen } from '@/components/MenuScreen';
import { LobbyScreen } from '@/components/LobbyScreen';
import { GameScreen } from '@/components/GameScreen';
import { GameOverScreen } from '@/components/GameOverScreen';

// --- Expanded Vocabulary for AI ---
const INITIAL_VOCABULARY = {
  hiragana: [
    { word: "あさ", meaning: "Pagi" }, { word: "いか", meaning: "Cumi-cumi" }, { word: "うみ", meaning: "Laut" },
    { word: "えき", meaning: "Stasiun" }, { word: "おか", meaning: "Bukit" }, { word: "かさ", meaning: "Payung" },
    { word: "きく", meaning: "Mendengar" }, { word: "くも", meaning: "Awan" }, { word: "けむり", meaning: "Asap" },
    { word: "こころ", meaning: "Hati" }, { word: "さかな", meaning: "Ikan" }, { word: "しお", meaning: "Garam" },
    { word: "すいか", meaning: "Semangka" }, { word: "せかい", meaning: "Dunia" }, { word: "そら", meaning: "Langit" },
    { word: "たこ", meaning: "Gurita" }, { word: "ちかい", meaning: "Dekat" }, { word: "つくえ", meaning: "Meja" },
    { word: "てがみ", meaning: "Surat" }, { word: "とり", meaning: "Burung" }, { word: "なつ", meaning: "Musim Panas" },
    { word: "にわ", meaning: "Taman" }, { word: "ぬの", meaning: "Kain" }, { word: "ねこ", meaning: "Kucing" },
    { word: "のり", meaning: "Rumput Laut" }, { word: "はな", meaning: "Bunga" }, { word: "ひかり", meaning: "Cahaya" },
    { word: "ふね", meaning: "Kapal" }, { word: "へや", meaning: "Kamar" }, { word: "ほし", meaning: "Bintang" },
    { word: "まつ", meaning: "Menunggu" }, { word: "みみ", meaning: "Telinga" }, { word: "むし", meaning: "Serangga" },
    { word: "めがね", meaning: "Kacamata" }, { word: "もしもし", meaning: "Halo (Telepon)" }, { word: "やま", meaning: "Gunung" },
    { word: "ゆき", meaning: "Salju" }, { word: "よる", meaning: "Malam" }, { word: "らいおん", meaning: "Singa" },
    { word: "りんご", meaning: "Apel" }, { word: "るり", meaning: "Permata Biru" }, { word: "れもん", meaning: "Lemon" },
    { word: "ろうそく", meaning: "Lilin" }, { word: "わに", meaning: "Buaya" }
  ],
  katakana: [
    { word: "アイス", meaning: "Es Krim" }, { word: "カメラ", meaning: "Kamera" }, { word: "スキー", meaning: "Ski" },
    { word: "テレビ", meaning: "TV" }, { word: "ノート", meaning: "Buku Catatan" }, { word: "ハム", meaning: "Daging Ham" },
    { word: "マイク", meaning: "Mikrofon" }, { word: "ラジオ", meaning: "Radio" }, { word: "ペン", meaning: "Pena" },
    { word: "ドア", meaning: "Pintu" }, { word: "バス", meaning: "Bus" }, { word: "コップ", meaning: "Gelas" }
  ]
};

const fadeScale = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.25 },
};

export default function ShiritoriGame() {
  // --- Game State ---
  const [screen, setScreen] = useState('splash'); // 'splash', 'lobby', 'game', 'gameover'
  const [script, setScript] = useState('hiragana');
  const [mode, setMode] = useState('ai');
  const [roomId, setRoomId] = useState('');
  const [playerNum, setPlayerNum] = useState(1); // 1 or 2

  // Dynamic Game State
  const [gameState, setGameState] = useState({
    currentPlayer: 1,
    targetChar: '',
    lastWord: '-',
    lastMeaning: 'Tunggu input...',
    scores: { p1: 0, p2: 0 },
    chances: { p1: 5, p2: 5 },
    history: [],
    status: 'playing',
    winner: null,
    reason: ''
  });

  const [timeLeft, setTimeLeft] = useState(45);
  const [inputValue, setInputValue] = useState('');
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isValidating, setIsValidating] = useState(false);

  const timerRef = useRef(null);
  const inputRef = useRef(null);

  // --- Firebase Sync ---
  useEffect(() => {
    if (mode === 'multiplayer' && roomId) {
      const roomRef = ref(db, `rooms/${roomId}`);
      const unsubscribe = onValue(roomRef, (snapshot) => {
        const data = snapshot.val();
        if (data) setGameState(data);
      });
      return () => unsubscribe();
    }
  }, [roomId, mode]);

  // Room creator (Player 1) menunggu di layar lobby sampai Player 2 join dan
  // status room berubah jadi 'playing' lewat listener Firebase di atas — tanpa
  // effect ini, gameState sudah tersinkron tapi layarnya tidak pernah pindah.
  useEffect(() => {
    if (mode === 'multiplayer' && screen === 'lobby' && gameState.status === 'playing') {
      setScreen('game');
    }
  }, [mode, screen, gameState.status]);

  // Handle Game Over Screen for all modes
  useEffect(() => {
    if (gameState.status === 'gameover' && screen !== 'gameover') {
      setScreen('gameover');
      clearInterval(timerRef.current);

      const isWinner = gameState.winner === playerNum;
      const winnerName = gameState.winner === 1 ? "Player Satu" : (mode === 'ai' ? "Komputer" : "Player Dua");

      setTimeout(() => {
        const myScore = gameState.scores[`p${playerNum}`];
        const oppNum = playerNum === 1 ? 2 : 1;
        const oppScore = gameState.scores[`p${oppNum}`];
        const oppName = mode === 'ai' ? "Komputer" : (playerNum === 1 ? "Pemain Dua" : "Pemain Satu");

        if (isWinner) {
          playVictoryFanfare();
        } else {
          playGameOverSound();
        }
      }, 1000);
    }
  }, [gameState.status, screen, gameState.winner, gameState.scores, playerNum, mode]);

  // --- Timer Control ---
  useEffect(() => {
    if (screen === 'game') {
      // Timer hanya jalan jika game sudah dimulai dengan kata pertama (lastWord bukan '-')
      if (gameState.lastWord !== '-') {
        startTimer();
      } else {
        setTimeLeft(45); // Reset ke 45 saat menunggu kata pertama
        clearInterval(timerRef.current);
      }
    }
    return () => clearInterval(timerRef.current);
  }, [screen, gameState.currentPlayer, gameState.lastWord]);

  const startTimer = () => {
    setTimeLeft(45);
    clearInterval(timerRef.current);

    // Hanya Player aktif yang menjalankan timer untuk memicu penalty
    // Di multiplayer, player yang aktif bertanggung jawab atas timernya sendiri
    if (mode === 'ai' && gameState.currentPlayer === 2) {
      setTimeout(aiTurn, 1000);
    } else {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (playerNum === gameState.currentPlayer || mode === 'ai') {
              handlePenalty(`Waktu Habis!`);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      if (playerNum === gameState.currentPlayer) {
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    }
  };

  // --- Multiplayer Actions ---
  const createRoom = () => {
    const newRoomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const chars = script === 'hiragana' ? "あいうえおかきくけこ" : "アイウエオカキクケコ";
    const initialChar = chars[Math.floor(Math.random() * chars.length)];

    const initialData = {
      currentPlayer: 1,
      targetChar: initialChar,
      lastWord: '-',
      lastMeaning: 'Menunggu Player 2...',
      scores: { p1: 0, p2: 0 },
      chances: { p1: 5, p2: 5 },
      history: [{ text: "Game Dimulai!", isSystem: true, id: Date.now() }],
      status: 'waiting',
      script: script
    };

    set(ref(db, `rooms/${newRoomId}`), initialData);
    // gameState awal masih default (status: 'playing') sampai listener Firebase di
    // atas mengantarkan data room yang baru saja ditulis. Tanpa baris ini, efek
    // lobby->game yang menunggu status 'playing' langsung salah tembak di sini
    // juga karena membaca status default lama, melompati layar lobby sama sekali.
    setGameState(initialData);
    setRoomId(newRoomId);
    setPlayerNum(1);
    setMode('multiplayer');
    setScreen('lobby');
  };

  const joinRoom = (id) => {
    const targetId = id.toUpperCase();
    onValue(ref(db, `rooms/${targetId}`), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        update(ref(db, `rooms/${targetId}`), { status: 'playing' });
        setRoomId(targetId);
        setPlayerNum(2);
        setMode('multiplayer');
        setScript(data.script);
        setScreen('game');
      } else {
        alert("Room tidak ditemukan!");
      }
    }, { onlyOnce: true });
  };

  const handleRestart = () => {
    const chars = script === 'hiragana' ? "あいうえおかきくけこ" : "アイウエオカキクケコ";
    const initialChar = chars[Math.floor(Math.random() * chars.length)];

    const initialData = {
      currentPlayer: 1,
      targetChar: initialChar,
      lastWord: '-',
      lastMeaning: mode === 'ai' ? 'Silakan mulai!' : 'Game dimulai kembali!',
      scores: { p1: 0, p2: 0 },
      chances: { p1: 5, p2: 5 },
      history: [{ text: "Permainan dimulai kembali!", isSystem: true, id: Date.now() }],
      status: 'playing',
      script: script,
      winner: null,
      reason: ''
    };

    if (mode === 'multiplayer' && roomId) {
      set(ref(db, `rooms/${roomId}`), initialData);
    } else {
      setGameState(initialData);
    }
    setScreen('game');
  };

  const handleBackToMenu = () => {
    setScreen('splash');
    setRoomId('');
    setMode('ai'); // Reset to default
    setGameState({
      currentPlayer: 1,
      targetChar: '',
      lastWord: '-',
      lastMeaning: 'Tunggu input...',
      scores: { p1: 0, p2: 0 },
      chances: { p1: 5, p2: 5 },
      history: [],
      status: 'playing',
      winner: null,
      reason: ''
    });
  };

  const startGameAI = () => {
    setMode('ai');
    setPlayerNum(1);
    const chars = script === 'hiragana' ? "あいうえおかきくけこ" : "アイウエオカキクケコ";
    setGameState({
      ...gameState,
      currentPlayer: 1,
      targetChar: chars[Math.floor(Math.random() * chars.length)],
      history: [{ text: "Mode VS AI dimulai!", isSystem: true, id: Date.now() }],
      chances: { p1: 5, p2: 5 },
      scores: { p1: 0, p2: 0 }
    });
    setScreen('game');
  };

  const speakWord = (word) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(word);
      const voices = window.speechSynthesis.getVoices();
      const jaVoice = voices.find(v => v.lang.startsWith('ja'));
      if (jaVoice) utterance.voice = jaVoice;
      utterance.lang = 'ja-JP';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const playVictoryFanfare = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const audioCtx = new AudioContext();
      const playNote = (freq, startTime, duration, type = 'triangle') => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.2, startTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(startTime);
        osc.stop(startTime + duration);
      };
      const now = audioCtx.currentTime;
      playNote(261.63, now, 0.2);
      playNote(329.63, now + 0.15, 0.2);
      playNote(392.00, now + 0.3, 0.2);
      playNote(523.25, now + 0.45, 0.8, 'sine');
      playNote(659.25, now + 0.45, 0.8, 'triangle');
    } catch (e) {}
  };

  const playGameOverSound = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const audioCtx = new AudioContext();
      const playNote = (freq, startTime, duration) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, startTime);
        gain.gain.setValueAtTime(0.1, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(startTime);
        osc.stop(startTime + duration);
      };
      const now = audioCtx.currentTime;
      playNote(196.00, now, 0.5);
      playNote(174.61, now + 0.4, 0.5);
      playNote(146.83, now + 0.8, 1.0);
    } catch (e) {}
  };

  // --- Game Logic ---
  const handlePenalty = (reason) => {
    const p = gameState.currentPlayer;
    const newChances = { ...gameState.chances };
    newChances[`p${p}`] -= 1;

    const updates = {
      chances: newChances,
      currentPlayer: p === 1 ? 2 : 1,
      history: [{ text: `P${p}: ${reason} (-1 Nyawa)`, isSystem: true, id: Date.now() }, ...gameState.history]
    };

    setIsError(true);
    setTimeout(() => setIsError(false), 500);

    if (newChances[`p${p}`] <= 0) {
      updates.status = 'gameover';
      updates.winner = p === 1 ? 2 : 1;
      updates.reason = `P${p} kehabisan nyawa!`;
    }

    if (mode === 'multiplayer') {
      update(ref(db, `rooms/${roomId}`), updates);
    } else {
      setGameState(prev => ({ ...prev, ...updates }));
    }
  };

  const handleUserSubmit = async () => {
    if (isValidating || playerNum !== gameState.currentPlayer) return;

    const word = inputValue.trim();
    if (!word) return;

    // Offline checks
    if (word[0] !== gameState.targetChar) return showError(`Harus diawali '${gameState.targetChar}'!`);
    if (gameState.history.some(h => h.text.includes(word))) return showError("Kata sudah dipakai!");

    setIsValidating(true);
    try {
      const res = await fetch(`/api/validate?word=${encodeURIComponent(word)}`);
      const data = await res.json();

      if (data.valid) {
        executeMove(word, data.meaning, playerNum);
        setInputValue('');
      } else {
        showError(data.reason || "Kata tidak valid!");
      }
    } catch (e) {
      showError("Koneksi gagal!");
    } finally {
      setIsValidating(false);
    }
  };

  const showError = (msg) => {
    setIsError(true);
    setTimeout(() => setIsError(false), 500);
    handlePenalty(msg);
    setInputValue('');
  };

  const executeMove = (word, meaning, pNum) => {
    let lastChar = word[word.length - 1];
    if (lastChar === 'ー' && word.length > 1) lastChar = word[word.length - 2];

    const updates = {
      lastWord: word,
      lastMeaning: meaning,
      targetChar: lastChar,
      currentPlayer: pNum === 1 ? 2 : 1,
      scores: { ...gameState.scores, [`p${pNum}`]: gameState.scores[`p${pNum}`] + 10 },
      history: [{ text: `P${pNum}: ${word} (${meaning})`, id: Date.now() }, ...gameState.history]
    };

    if (lastChar === 'ん' || lastChar === 'ン') {
      updates.status = 'gameover';
      updates.winner = pNum === 1 ? 2 : 1;
      updates.reason = `Kata '${word}' berakhir dengan '${lastChar}'!`;
    }

    if (mode === 'multiplayer') {
      update(ref(db, `rooms/${roomId}`), updates);
    } else {
      setGameState(prev => ({ ...prev, ...updates }));
    }

    // Visual & Audio Feedback
    setIsSuccess(true);
    speakWord(word);
    setTimeout(() => setIsSuccess(false), 500);
  };

  const aiTurn = () => {
    if (gameState.status === 'gameover') return;

    // Cari kata yang belum pernah dipakai di history
    const list = INITIAL_VOCABULARY[script];
    const usedWords = gameState.history.map(h => {
      const match = h.text.match(/P\d: (.*?) \(/);
      return match ? match[1] : null;
    });

    const choice = list.find(e =>
      e.word[0] === gameState.targetChar &&
      !usedWords.includes(e.word)
    );

    if (choice) {
      executeMove(choice.word, choice.meaning, 2);
    } else {
      handlePenalty("AI tidak tahu lagi!");
    }
  };

  const handleQuit = () => {
    if (!window.confirm("Apakah Anda yakin ingin menyerah?")) return;

    const updates = {
      status: 'gameover',
      winner: playerNum === 1 ? 2 : 1,
      reason: `P${playerNum} menyerah dari permainan.`
    };

    if (mode === 'multiplayer') {
      update(ref(db, `rooms/${roomId}`), updates);
    } else {
      setGameState(prev => ({ ...prev, ...updates }));
      setScreen('gameover');
    }
  };

  // --- UI ---
  return (
    <div className="relative min-h-screen w-full">
      <BackgroundDecor />
      <main className="relative flex min-h-screen items-center justify-center py-6">
        <AnimatePresence mode="wait">
          {screen === 'splash' && (
            <motion.div key="splash" {...fadeScale}>
              <MenuScreen
                script={script}
                setScript={setScript}
                onStartAI={startGameAI}
                onCreateRoom={createRoom}
                roomIdInput={roomId}
                onRoomIdChange={setRoomId}
                onJoinRoom={() => joinRoom(roomId)}
              />
            </motion.div>
          )}

          {screen === 'lobby' && (
            <motion.div key="lobby" {...fadeScale}>
              <LobbyScreen roomId={roomId} onCancel={() => setScreen('splash')} />
            </motion.div>
          )}

          {screen === 'game' && (
            <motion.div key="game" {...fadeScale} className="w-full">
              <GameScreen
                gameState={gameState}
                mode={mode}
                playerNum={playerNum}
                roomId={roomId}
                timeLeft={timeLeft}
                inputValue={inputValue}
                setInputValue={setInputValue}
                isError={isError}
                isSuccess={isSuccess}
                isValidating={isValidating}
                inputRef={inputRef}
                onSubmit={handleUserSubmit}
                onQuit={handleQuit}
              />
            </motion.div>
          )}

          {screen === 'gameover' && (
            <motion.div key="gameover" {...fadeScale}>
              <GameOverScreen
                gameState={gameState}
                mode={mode}
                playerNum={playerNum}
                onRestart={handleRestart}
                onBackToMenu={handleBackToMenu}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
