"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { useSocket, Team, BuzzerQueueItem } from "@/context/SocketContext";
import { playClick } from "@/utils/sounds";
import { GAME_MODES } from "@/utils/gamesData";

export default function LiveScoreboard() {
  const { gameState, connected, joinRoom } = useSocket();
  const [joinUrl, setJoinUrl] = useState("");
  const [revealPrompt, setRevealPrompt] = useState(false);
  const [activePromptIndex, setActivePromptIndex] = useState(0);

  // Automatically register as 'screen' role when page loads
  useEffect(() => {
    joinRoom({ role: "screen", roomCode: "NGIS26" });
  }, []);

  // Generate dynamic join URL on client side
  useEffect(() => {
    if (typeof window !== "undefined") {
      setJoinUrl(window.location.origin);
    }
  }, []);

  // Reset prompt visibility when game changes
  useEffect(() => {
    setRevealPrompt(false);
    setActivePromptIndex(0);
  }, [gameState.activeGame, gameState.roundNumber]);

  // Sort teams by rank (or score descending)
  const sortedTeams = [...gameState.teams].sort((a, b) => b.score - a.score);

  // Get game details
  const gameDetails = gameState.activeGame ? GAME_MODES[gameState.activeGame] : null;

  // Active prompt calculation
  const currentPrompt = gameDetails 
    ? gameDetails.prompts[activePromptIndex % gameDetails.prompts.length]
    : "";

  const handleNextPrompt = () => {
    playClick();
    setActivePromptIndex((prev) => prev + 1);
    setRevealPrompt(false);
  };

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-[#F8F9FA] text-[#1A1A1A] p-6 lg:p-10 font-sans relative overflow-hidden">
      
      {/* Background decoration grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1.5px,transparent_1.5px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

      {/* Header Panel */}
      <header className="relative z-10 w-full google-card bg-white p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
        <div className="text-center md:text-left space-y-1">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <span className="w-3.5 h-3.5 rounded-full bg-[#4285F4] animate-pulse" />
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              NGIS <span className="text-[#4285F4]">B</span>
              <span className="text-[#EA4335]">u</span>
              <span className="text-[#FBBC05]">z</span>
              <span className="text-[#34A853]">z</span>
              <span className="text-[#4285F4]">e</span>
              <span className="text-[#EA4335]">r</span> Arena
            </h1>
          </div>
          <p className="text-base font-bold text-gray-500 tracking-wide uppercase font-mono">
            Next Generation Intelligent Systems 2026
          </p>
        </div>

        {/* Game Round and Sound Indicator */}
        <div className="flex items-center gap-6">
          <div className="text-center bg-[#F1F3F4] px-6 py-2.5 rounded-2xl google-border">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-widest leading-none mb-1">Round</div>
            <div className="text-2xl font-extrabold font-mono leading-none text-[#1A1A1A]">{gameState.roundNumber}</div>
          </div>
          <div className="text-center bg-[#FCE8E6] px-6 py-2.5 rounded-2xl google-border">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-widest leading-none mb-1">State</div>
            <div className={`text-lg font-black tracking-wider leading-none uppercase ${
              gameState.gameState === "PLAYING" ? "text-[#34A853]" : "text-[#4285F4]"
            }`}>
              {gameState.gameState}
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Content */}
      <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* Left Columns (8/12 width): Buzzer queue or active game prompts */}
        <div className="xl:col-span-8 space-y-8">
          
          {/* Section: Real-time Buzzer Queue */}
          <div className="google-card p-6 md:p-8 bg-white min-h-[350px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b-2 border-gray-100 pb-4 mb-6">
                <h2 className="text-2xl font-black text-[#1A1A1A] flex items-center gap-3">
                  🚨 Live Buzzer Activity
                </h2>
                <div className="text-xs font-mono font-bold uppercase text-gray-400 bg-gray-50 px-3 py-1.5 google-border rounded-lg">
                  {gameState.buzzersLocked ? "Buzzers Locked 🔒" : "Buzzers Active 🟢"}
                </div>
              </div>

              {gameState.buzzerQueue.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                  <motion.div
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-6xl"
                  >
                    💤
                  </motion.div>
                  <p className="text-lg font-bold text-gray-400 max-w-sm">
                    {gameState.buzzersLocked 
                      ? "Waiting for the admin to unlock buzzers..." 
                      : "Buzzers are UNLOCKED! Press your buzzer to register."}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence>
                    {gameState.buzzerQueue.map((item, index) => {
                      const isFirst = index === 0;
                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: -20, scale: 0.95 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ type: "spring", stiffness: 300, damping: 25 }}
                          className={`
                            google-border rounded-2xl p-4 md:p-5 flex items-center justify-between transition-all
                            ${isFirst ? "bg-[#4285F4]/10 border-[#4285F4] ring-4 ring-[#4285F4]/20 scale-102" : "bg-white border-[#1A1A1A]"}
                          `}
                        >
                          <div className="flex items-center gap-4">
                            {/* Rank circle with color coding */}
                            <div
                              className="w-12 h-12 rounded-full google-border flex items-center justify-center font-mono font-black text-xl text-white"
                              style={{ backgroundColor: item.colorInfo.hex }}
                            >
                              {item.buzzOrder}
                            </div>
                            <div>
                              <h3 className="text-xl font-extrabold text-[#1A1A1A] flex items-center gap-2.5">
                                {item.teamName}
                                {isFirst && (
                                  <span className="text-xs bg-[#4285F4] text-white px-2.5 py-1 rounded-full font-bold uppercase tracking-wider animate-bounce">
                                    First Buzz!
                                  </span>
                                )}
                              </h3>
                            </div>
                          </div>

                          <div className="text-right flex items-center gap-4">
                            <span
                              className="w-8 h-8 rounded-lg google-border"
                              style={{ backgroundColor: item.colorInfo.hex }}
                              title={item.colorInfo.name}
                            />
                            <div className="font-mono font-black text-2xl text-[#1A1A1A]">
                              +{ (item.timeOffset / 1000).toFixed(3) }s
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Display first place banner if buzzed */}
            {gameState.buzzerQueue.length > 0 && (
              <div className="mt-8 pt-4 border-t-2 border-gray-100 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-400">First response:</span>
                <span className="text-lg font-black text-[#4285F4] flex items-center gap-2">
                  🏆 {gameState.buzzerQueue[0].teamName} ({gameState.buzzerQueue[0].colorInfo.name})
                </span>
              </div>
            )}
          </div>

          {/* Section: Game Mode Display */}
          {gameDetails && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="google-card p-6 md:p-8 bg-white"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b-2 border-gray-100 pb-4 mb-6">
                <div>
                  <h3 className="text-2xl font-black text-[#1A1A1A] flex items-center gap-2">
                    <span>{gameDetails.emoji}</span> Active Game: {gameDetails.name}
                  </h3>
                  <p className="text-sm font-medium text-gray-500 mt-1">{gameDetails.description}</p>
                </div>
                <button
                  onClick={handleNextPrompt}
                  className="px-4 py-2 rounded-xl google-border hover:bg-gray-50 font-bold transition text-sm cursor-pointer"
                >
                  🎲 Next Prompt
                </button>
              </div>

              {/* Central Large Card for guessing */}
              <div className="google-card rounded-2xl bg-gray-50 p-10 flex flex-col items-center justify-center text-center min-h-[180px]">
                <AnimatePresence mode="wait">
                  {revealPrompt ? (
                    <motion.div
                      key="prompt-text"
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="space-y-4"
                    >
                      <span className="text-xs bg-[#EA4335] text-white px-3.5 py-1.5 rounded-full font-bold uppercase tracking-widest">
                        Prompt Card
                      </span>
                      <h4 className="text-4xl md:text-5xl font-black text-[#1A1A1A] tracking-tight">
                        {currentPrompt}
                      </h4>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="prompt-hidden"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-4"
                    >
                      <div className="text-6xl">❓</div>
                      <button
                        onClick={() => {
                          playClick();
                          setRevealPrompt(true);
                        }}
                        className="google-btn bg-[#EA4335] text-white hover:bg-[#d63b2f] text-lg px-8 py-3.5 cursor-pointer"
                      >
                        Reveal Prompt
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

        </div>

        {/* Right Columns (4/12 width): Scoreboard & Room QR Code */}
        <div className="xl:col-span-4 space-y-8">
          
          {/* QR Code / Room Join Panel */}
          <div className="google-card p-6 bg-white flex flex-col items-center text-center">
            <h2 className="text-xl font-black text-[#1A1A1A] mb-2">Scan to Join Game</h2>
            <p className="text-sm font-bold text-[#4285F4] mb-5 font-mono bg-[#4285F4]/10 px-3.5 py-1 rounded-full uppercase tracking-wider">
              Room Code: {gameState.roomCode}
            </p>
            
            {joinUrl ? (
              <div className="p-4 bg-white google-border rounded-2xl shadow-sm mb-4">
                <QRCodeSVG value={joinUrl} size={160} level="H" includeMargin={false} />
              </div>
            ) : (
              <div className="w-[160px] h-[160px] bg-gray-100 animate-pulse rounded-2xl google-border mb-4" />
            )}

            <p className="text-xs font-bold text-gray-500 font-mono select-all">
              {joinUrl || "Generating connection link..."}
            </p>
          </div>

          {/* Leaderboard/Team Scoreboard */}
          <div className="google-card p-6 bg-white">
            <h2 className="text-xl font-black text-[#1A1A1A] border-b-2 border-gray-100 pb-3 mb-4 flex items-center justify-between">
              <span>🏆 Scoreboard</span>
              <span className="text-xs font-bold text-gray-400 font-mono">{gameState.teams.length} Joined</span>
            </h2>

            {gameState.teams.length === 0 ? (
              <div className="text-center py-8 text-gray-400 font-bold text-sm">
                No teams connected yet. Scan the QR code to join!
              </div>
            ) : (
              <div className="space-y-3.5">
                <AnimatePresence>
                  {sortedTeams.map((team, idx) => {
                    const isWinner = team.rank === 1 && team.score > 0;
                    return (
                      <motion.div
                        key={team.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`
                          google-border rounded-xl p-3 flex items-center justify-between transition-all
                          ${isWinner ? "bg-[#FBBC05]/10 border-[#FBBC05] ring-2 ring-[#FBBC05]/30 scale-102" : "bg-white"}
                        `}
                      >
                        <div className="flex items-center gap-3">
                          {/* Rank badge */}
                          <div className={`
                            w-8 h-8 rounded-full google-border flex items-center justify-center font-mono font-bold text-sm text-[#1A1A1A]
                            ${team.rank === 1 ? "bg-[#FBBC05]" : team.rank === 2 ? "bg-gray-200" : team.rank === 3 ? "bg-[#D97706]/40" : "bg-[#F1F3F4]"}
                          `}>
                            {team.rank}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-sm text-[#1A1A1A]">{team.teamName}</span>
                              {/* Connection status indicator */}
                              <span
                                className={`w-2 h-2 rounded-full ${team.connected ? "bg-[#34A853]" : "bg-gray-300"}`}
                                title={team.connected ? "Online" : "Offline"}
                              />
                            </div>
                            <span className="text-[10px] text-gray-400 font-bold font-mono">
                              Color: {team.id}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {/* Color block representing the team */}
                          <span
                            className="w-5 h-5 rounded-md google-border"
                            style={{ backgroundColor: team.colorInfo.hex }}
                          />
                          <div className="font-mono font-extrabold text-base text-[#1A1A1A]">
                            {team.score}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
