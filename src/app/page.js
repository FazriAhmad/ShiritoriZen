"use client";

import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { db, signInPlayer } from '@/lib/firebase';
import { isInScript, nextChar, pickWord, randomRoomCode, usedWords } from '@/lib/shiritori';
import { ref, set, get, onValue, remove, update } from "firebase/database";
import { BackgroundDecor } from '@/components/BackgroundDecor';
import { MenuScreen } from '@/components/MenuScreen';
import { LobbyScreen } from '@/components/LobbyScreen';
import { GameScreen } from '@/components/GameScreen';
import { GameOverScreen } from '@/components/GameOverScreen';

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
  const [notice, setNotice] = useState('');
  const [timerRestarts, setTimerRestarts] = useState(0);
  const [isConnecting, setIsConnecting] = useState(false);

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
      // Timer menunggu kata pertama (lastWord bukan '-'), kecuali giliran komputer:
      // kalau kata pertama pemain salah, komputer tetap harus jalan.
      if (gameState.lastWord !== '-' || (mode === 'ai' && gameState.currentPlayer === 2)) {
        startTimer();
      } else {
        setTimeLeft(45); // Reset ke 45 saat menunggu kata pertama
        clearInterval(timerRef.current);
      }
    }
    return () => clearInterval(timerRef.current);
  }, [screen, gameState.currentPlayer, gameState.lastWord, timerRestarts]);

  const startTimer = () => {
    setTimeLeft(45);
    clearInterval(timerRef.current);

    // Hanya Player aktif yang menjalankan timer untuk memicu penalty
    // Di multiplayer, player yang aktif bertanggung jawab atas timernya sendiri
    if (mode === 'ai' && gameState.currentPlayer === 2) {
      timerRef.current = setTimeout(aiTurn, 1000);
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
  const createRoom = async () => {
    if (isConnecting) return;
    setIsConnecting(true);
    try {
      const uid = await signInPlayer();
      const newRoomId = randomRoomCode();
      const chars = script === 'hiragana' ? "あいうえおかきくけこ" : "アイウエオカキクケコ";
      const initialChar = chars[Math.floor(Math.random() * chars.length)];

      const initialData = {
        p1: uid,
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

      await set(ref(db, `rooms/${newRoomId}`), initialData);
      // gameState awal masih default (status: 'playing') sampai listener Firebase di
      // atas mengantarkan data room yang baru saja ditulis. Tanpa baris ini, efek
      // lobby->game yang menunggu status 'playing' langsung salah tembak di sini
      // juga karena membaca status default lama, melompati layar lobby sama sekali.
      setGameState(initialData);
      setRoomId(newRoomId);
      setPlayerNum(1);
      setMode('multiplayer');
      setScreen('lobby');
    } catch (e) {
      alert("Room gagal dibuat. Periksa koneksimu lalu coba lagi.");
    } finally {
      setIsConnecting(false);
    }
  };

  const joinRoom = async (id) => {
    const targetId = id.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(targetId)) return alert("Kode room terdiri dari 6 huruf atau angka.");
    if (isConnecting) return;
    setIsConnecting(true);
    try {
      const uid = await signInPlayer();
      const roomRef = ref(db, `rooms/${targetId}`);
      // Aturan database menolak pembacaan room yang sudah terisi dua pemain.
      const data = (await get(roomRef)).val();
      if (!data) return alert("Room tidak ditemukan!");
      if (data.status !== 'waiting' || data.p2) return alert("Room sudah penuh atau permainannya sudah selesai.");
      await update(roomRef, { p2: uid, status: 'playing' });
      setGameState({ ...data, p2: uid, status: 'playing' });
      setRoomId(targetId);
      setPlayerNum(2);
      setMode('multiplayer');
      setScript(data.script);
      setScreen('game');
    } catch (e) {
      alert(/permission/i.test(e.message) ? "Room sudah penuh atau tidak bisa dimasuki." : "Gagal terhubung. Periksa koneksimu lalu coba lagi.");
    } finally {
      setIsConnecting(false);
    }
  };

  const cancelLobby = () => {
    remove(ref(db, `rooms/${roomId}`)).catch(() => {});
    handleBackToMenu();
  };

  const updateRoom = (updates) => {
    update(ref(db, `rooms/${roomId}`), updates).catch(() => {
      setNotice("Langkah terakhir gagal disimpan ke room. Coba lagi.");
    });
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
      updateRoom(initialData);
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
    setNotice('');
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
      updateRoom(updates);
    } else {
      setGameState(prev => ({ ...prev, ...updates }));
    }
  };

  const handleUserSubmit = async () => {
    if (isValidating || playerNum !== gameState.currentPlayer) return;

    const word = inputValue.trim();
    if (!word) return;

    if (!isInScript(word, script)) return setNotice(`Tulis dengan huruf ${script}. Nyawamu tidak berkurang.`);

    // Offline checks
    if (word[0] !== gameState.targetChar) return showError(`Harus diawali '${gameState.targetChar}'!`);
    if (usedWords(gameState.history).has(word)) return showError("Kata sudah dipakai!");

    setIsValidating(true);
    setNotice('');
    clearInterval(timerRef.current); // waktu menunggu kamus tidak dihitung
    try {
      const res = await fetch(`/api/validate?word=${encodeURIComponent(word)}`);
      const data = await res.json();

      if (data.valid) {
        executeMove(word, data.meaning, playerNum);
        setInputValue('');
      } else if (data.unavailable) {
        retryLater();
      } else {
        showError(data.reason || "Kata tidak valid!");
      }
    } catch (e) {
      retryLater();
    } finally {
      setIsValidating(false);
    }
  };

  // Kamus atau koneksi gagal bukan salah pemain: nyawa tetap, kata tetap, waktu diulang.
  const retryLater = () => {
    setNotice("Kamus sedang tidak bisa dihubungi. Nyawamu tidak berkurang, coba kirim lagi.");
    setTimerRestarts(n => n + 1);
  };

  const showError = (msg) => {
    setIsError(true);
    setTimeout(() => setIsError(false), 500);
    handlePenalty(msg);
    setInputValue('');
  };

  const executeMove = (word, meaning, pNum) => {
    const lastChar = nextChar(word);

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
      updateRoom(updates);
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

    const choice = pickWord(script, gameState.targetChar, gameState.history);

    if (choice) {
      executeMove(choice.word, choice.meaning, 2);
    } else {
      handlePenalty("AI tidak tahu lagi!");
    }
  };

  const handleQuit = () => {
    if (!window.confirm("Apakah Anda yakin ingin menyerah?")) return;
    setNotice('');

    const updates = {
      status: 'gameover',
      winner: playerNum === 1 ? 2 : 1,
      reason: `P${playerNum} menyerah dari permainan.`
    };

    if (mode === 'multiplayer') {
      updateRoom(updates);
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
                isConnecting={isConnecting}
              />
            </motion.div>
          )}

          {screen === 'lobby' && (
            <motion.div key="lobby" {...fadeScale}>
              <LobbyScreen roomId={roomId} onCancel={cancelLobby} />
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
                notice={notice}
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
