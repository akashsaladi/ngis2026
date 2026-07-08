"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { useSocket, Team } from "@/context/SocketContext";
import { playClick, playBuzzer } from "@/utils/sounds";
import {
  LandingIllustration,
  FloatingWrapper,
  IconAI,
  IconQuantum,
  IconDrone,
  IconRobot,
  IconVision,
  IconCode,
  IconLightBulb,
} from "@/components/EditorialDoodle";

// Pre-defined 11 colors for the workshop teams
const TEAM_COLORS = [
  { name: "Red", hex: "#EA4335", text: "#FFFFFF", bg: "bg-[#EA4335]", border: "border-[#EA4335]", code: "R" },
  { name: "Blue", hex: "#4285F4", text: "#FFFFFF", bg: "bg-[#4285F4]", border: "border-[#4285F4]", code: "BL" },
  { name: "Black", hex: "#1A1A1A", text: "#FFFFFF", bg: "bg-[#1A1A1A]", border: "border-[#1A1A1A]", code: "B" },
  { name: "Yellow", hex: "#FBBC05", text: "#000000", bg: "bg-[#FBBC05]", border: "border-[#FBBC05]", code: "Y" },
  { name: "White", hex: "#FFFFFF", text: "#000000", bg: "bg-[#FFFFFF]", border: "border-gray-300", code: "W" },
  { name: "Orange", hex: "#F2994A", text: "#FFFFFF", bg: "bg-[#F2994A]", border: "border-[#F2994A]", code: "O" },
  { name: "Green", hex: "#34A853", text: "#FFFFFF", bg: "bg-[#34A853]", border: "border-[#34A853]", code: "G" },
  { name: "Pink", hex: "#EC4899", text: "#FFFFFF", bg: "bg-[#EC4899]", border: "border-[#EC4899]", code: "P" },
  { name: "Brown", hex: "#78350F", text: "#FFFFFF", bg: "bg-[#78350F]", border: "border-[#78350F]", code: "BW" },
  { name: "Purple", hex: "#8B5CF6", text: "#FFFFFF", bg: "bg-[#8B5CF6]", border: "border-[#8B5CF6]", code: "PR" },
  { name: "Grey", hex: "#6B7280", text: "#FFFFFF", bg: "bg-[#6B7280]", border: "border-[#6B7280]", code: "GR" },
];

export default function Home() {
  const {
    gameState,
    role,
    teamId,
    joined,
    error,
    connected,
    joinRoom,
    pressBuzzer,
    clearError,
    setRoleAndTeamOffline,
  } = useSocket();

  const [uiStage, setUiStage] = useState<"landing" | "join">("landing");
  const [roomCode, setRoomCode] = useState("NGIS26");
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  // States for player buzzer UI
  const [isPressing, setIsPressing] = useState(false);
  const [flashColorIndex, setFlashColorIndex] = useState(0);
  const [isFlashing, setIsFlashing] = useState(false);

  // Auto transition if already joined from previous session cached in socket context
  useEffect(() => {
    if (joined && teamId) {
      setUiStage("join");
    }
  }, [joined, teamId]);

  // Flash background colors when buzzed
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isFlashing) {
      interval = setInterval(() => {
        setFlashColorIndex((prev) => (prev + 1) % 4);
      }, 150);
    }
    return () => clearInterval(interval);
  }, [isFlashing]);

  // Find current team information
  const myTeam = gameState?.teams?.find((t) => t.id?.toLowerCase() === teamId?.toLowerCase());

  // Get rank suffix
  const getRankSuffix = (rank: number) => {
    if (rank === 1) return "st";
    if (rank === 2) return "nd";
    if (rank === 3) return "rd";
    return "th";
  };

  const handleStart = () => {
    playClick();
    setUiStage("join");
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomCode || !selectedColor) {
      alert("Please enter the Room Code and select a team color!");
      return;
    }
    playClick();
    joinRoom({
      role: "player",
      roomCode: roomCode.trim().toUpperCase(),
      colorName: selectedColor,
    });
  };

  const handleBuzzerClick = () => {
    if (gameState.buzzersLocked || (myTeam && myTeam.buzzOrder !== null)) return;
    
    // Client-side instant animations
    setIsFlashing(true);
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
    });

    // Notify backend
    pressBuzzer();

    // End flash after 1.5 seconds
    setTimeout(() => {
      setIsFlashing(false);
    }, 1500);
  };

  // Google Colors for flashing screen background
  const googleFlashColors = ["bg-[#4285F4]", "bg-[#EA4335]", "bg-[#FBBC05]", "bg-[#34A853]"];

  if (joined && role === "player" && !myTeam) {
    return (
      <div className="flex flex-col flex-1 items-center justify-center p-6 bg-white min-h-screen text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-t-transparent border-[#4285F4] google-border mb-4"></div>
        <p className="font-bold text-gray-500 mb-2">Connecting to Team...</p>
        <button
          onClick={() => {
            setRoleAndTeamOffline();
            setUiStage("landing");
          }}
          className="mt-4 text-xs font-bold text-gray-400 hover:text-[#EA4335] underline cursor-pointer"
        >
          Disconnect & Go Back
        </button>
      </div>
    );
  }

  return (
    <div className={`relative flex flex-col flex-1 min-h-screen ${isFlashing ? googleFlashColors[flashColorIndex] : "bg-white"} transition-colors duration-150 overflow-hidden`}>
      
      {/* Real-time Connection Status Dot (Google Corner Badge) */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-2 px-3.5 py-1.5 google-border bg-white rounded-full text-xs font-bold shadow-sm">
        <span className={`w-2.5 h-2.5 rounded-full ${connected ? "bg-[#34A853] animate-pulse" : "bg-[#EA4335]"}`} />
        <span className="text-[#1A1A1A] font-mono uppercase tracking-wider">{connected ? "Live Sync" : "Connecting"}</span>
      </div>

      <AnimatePresence mode="wait">
        
        {/* STAGE 1: LANDING SCREEN */}
        {uiStage === "landing" && (
          <motion.main
            key="landing"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex flex-col items-center justify-center px-6 py-12 max-w-6xl mx-auto w-full relative z-10"
          >
            {/* Floating Editorial Assets */}
            <FloatingWrapper className="absolute left-[5%] top-[10%] hidden md:block" delay={0.2} duration={5} yRange={[-12, 12]}>
              <IconAI />
            </FloatingWrapper>
            <FloatingWrapper className="absolute right-[8%] top-[8%] hidden md:block" delay={1} duration={6} yRange={[-15, 15]}>
              <IconQuantum />
            </FloatingWrapper>
            <FloatingWrapper className="absolute left-[8%] bottom-[15%] hidden md:block" delay={0.5} duration={5.5} yRange={[-10, 10]}>
              <IconDrone />
            </FloatingWrapper>
            <FloatingWrapper className="absolute right-[5%] bottom-[18%] hidden md:block" delay={1.5} duration={7} yRange={[-16, 16]}>
              <IconRobot />
            </FloatingWrapper>
            <FloatingWrapper className="absolute left-[40%] top-[4%] hidden lg:block" delay={0.7} duration={4.8} yRange={[-8, 8]}>
              <IconCode />
            </FloatingWrapper>
            <FloatingWrapper className="absolute right-[42%] bottom-[4%] hidden lg:block" delay={1.2} duration={6.2} yRange={[-14, 14]}>
              <IconLightBulb />
            </FloatingWrapper>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full mt-4">
              
              {/* Left Column: Heading and Start Button */}
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left space-y-6">
                <span className="px-4 py-1.5 rounded-full google-border bg-[#F1F3F4] text-[#1A1A1A] font-bold text-sm tracking-wider uppercase">
                  Workshop Edition
                </span>
                
                <h1 className="text-5xl md:text-7xl font-extrabold text-[#1A1A1A] tracking-tight leading-none">
                  NGIS <span className="text-[#4285F4]">B</span>
                  <span className="text-[#EA4335]">u</span>
                  <span className="text-[#FBBC05]">z</span>
                  <span className="text-[#34A853]">z</span>
                  <span className="text-[#4285F4]">e</span>
                  <span className="text-[#EA4335]">r</span> Arena
                </h1>

                <p className="text-lg md:text-xl font-medium text-gray-600 max-w-lg leading-relaxed">
                  Next Generation Intelligent Systems 2026. Join the action, press the buzzer, and claim victory for your team!
                </p>

                <div className="pt-4 w-full sm:w-auto">
                  <button
                    onClick={handleStart}
                    className="google-btn bg-[#4285F4] text-white hover:bg-[#357ae8] text-xl px-12 py-5 w-full sm:w-auto cursor-pointer"
                  >
                    Start Game
                  </button>
                </div>

                {/* Desktop Redirect Shortcuts */}
                <div className="pt-8 flex flex-wrap gap-4 justify-center lg:justify-start text-sm">
                  <a href="/admin" className="px-4 py-2 rounded-full google-border hover:bg-gray-50 transition font-bold text-gray-700">
                    🔧 Admin Panel
                  </a>
                  <a href="/live" className="px-4 py-2 rounded-full google-border hover:bg-gray-50 transition font-bold text-gray-700">
                    📺 Scoreboard
                  </a>
                </div>
              </div>

              {/* Right Column: Google Editorial Doodle Illustration */}
              <div className="flex items-center justify-center">
                <LandingIllustration />
              </div>
            </div>
          </motion.main>
        )}

        {/* STAGE 2: JOIN TEAM SCREEN */}
        {uiStage === "join" && !joined && (
          <motion.main
            key="join"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex flex-col items-center justify-center p-6 relative z-10 max-w-xl mx-auto w-full"
          >
            <div className="google-card w-full p-8 md:p-10">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-extrabold text-[#1A1A1A]">Join Arena</h2>
                <button
                  onClick={() => setUiStage("landing")}
                  className="px-4 py-1.5 rounded-full google-border hover:bg-gray-50 text-sm font-bold transition"
                >
                  Back
                </button>
              </div>

              {error && (
                <div className="mb-6 p-4 rounded-xl google-border bg-[#FCE8E6] text-[#EA4335] text-sm font-bold flex items-center justify-between">
                  <span>⚠️ {error}</span>
                  <button onClick={clearError} className="text-lg leading-none font-bold">×</button>
                </div>
              )}

              <form onSubmit={handleJoinSubmit} className="space-y-6">
                <div>
                  <label htmlFor="roomCode" className="block text-sm font-bold text-gray-700 mb-2">Room Code</label>
                  <input
                    type="text"
                    id="roomCode"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value)}
                    placeholder="e.g. NGIS26"
                    className="w-full px-5 py-3.5 google-border rounded-xl focus:outline-none focus:ring-4 focus:ring-[#4285F4]/20 font-bold uppercase tracking-wider text-[#1A1A1A]"
                    required
                  />
                </div>


                {/* Color Selector */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">
                    Choose Team Color (Each Color is One Team)
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {TEAM_COLORS.map((color) => {
                      // Check if color is taken in gameState
                      const isTaken = (gameState?.teams || []).some(
                        (t) => t?.id && t.id.toLowerCase() === color.name.toLowerCase() && t.connected
                      );
                      const isSelected = selectedColor === color.name;

                      return (
                        <button
                          key={color.name}
                          type="button"
                          disabled={isTaken}
                          onClick={() => {
                            playClick();
                            setSelectedColor(color.name);
                          }}
                          className={`
                            relative aspect-square rounded-xl google-border flex flex-col items-center justify-center transition-all cursor-pointer
                            ${color.bg} ${isTaken ? "opacity-25 cursor-not-allowed border-dashed" : "hover:scale-105"}
                            ${isSelected ? "ring-4 ring-offset-2 ring-[#4285F4]" : ""}
                          `}
                          title={isTaken ? `${color.name} (Taken)` : color.name}
                        >
                          <span
                            className="text-xs font-bold font-mono"
                            style={{ color: color.name === "White" ? "#000000" : "#FFFFFF" }}
                          >
                            {color.code}
                          </span>
                          {isSelected && (
                            <span className="absolute inset-0 flex items-center justify-center bg-black/10 rounded-xl text-white font-bold text-sm">
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    className="google-btn w-full bg-[#34A853] text-white hover:bg-[#2c8c46] py-4 text-lg cursor-pointer"
                  >
                    Enter Arena ⚡
                  </button>
                </div>
              </form>
            </div>
          </motion.main>
        )}

        {/* STAGE 3: PLAYER BUZZER SCREEN */}
        {joined && role === "player" && myTeam && (
          <motion.main
            key="buzzer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-between p-6 relative z-10 w-full"
          >
            {/* Header: Team Details */}
            <div className="w-full max-w-md google-card px-6 py-4 flex items-center justify-between bg-white mt-2">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full google-border flex items-center justify-center text-lg ${TEAM_COLORS.find(c => c.name.toLowerCase() === myTeam.id.toLowerCase())?.bg || 'bg-gray-100'}`}>
                  {TEAM_COLORS.find(c => c.name.toLowerCase() === myTeam.id.toLowerCase())?.code || myTeam.id[0]}
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#1A1A1A] leading-tight">{myTeam.teamName}</h3>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono font-extrabold text-lg text-[#1A1A1A]">{myTeam.score} pts</div>
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Rank {myTeam.rank}</div>
              </div>
            </div>

            {/* Middle: Gigantic Buzzer Button */}
            <div className="flex-1 flex flex-col items-center justify-center py-6 w-full">
              <div className="relative w-[280px] h-[280px] xs:w-[320px] xs:h-[320px] sm:w-[350px] sm:h-[350px] rounded-full flex items-center justify-center">
                
                {/* Idle pulse ripples */}
                {!gameState.buzzersLocked && myTeam.buzzOrder === null && (
                  <span className="absolute inset-0 rounded-full border-4 border-[#4285F4]/30 animate-pulse-slow scale-105 pointer-events-none" />
                )}

                {/* Buzzer Button */}
                <button
                  disabled={gameState.buzzersLocked || myTeam.buzzOrder !== null}
                  onMouseDown={() => setIsPressing(true)}
                  onMouseUp={() => setIsPressing(false)}
                  onTouchStart={() => {
                    setIsPressing(true);
                    handleBuzzerClick();
                  }}
                  onTouchEnd={() => setIsPressing(false)}
                  onClick={handleBuzzerClick}
                  className={`
                    w-full h-full rounded-full google-border flex flex-col items-center justify-center cursor-pointer transition-all duration-150 select-none
                    ${gameState.buzzersLocked ? "bg-gray-100 border-dashed opacity-70" : ""}
                    ${!gameState.buzzersLocked && myTeam.buzzOrder === null ? "bg-[#4285F4] hover:bg-[#357ae8] text-white shadow-[0_16px_0_0_#2b5fb6]" : ""}
                    ${myTeam.buzzOrder !== null ? "bg-[#34A853] text-white shadow-inner" : ""}
                    ${isPressing && !gameState.buzzersLocked ? "translate-y-4 shadow-[0_0_0_0_#2b5fb6]" : ""}
                  `}
                >
                  <span className="text-3xl md:text-4xl font-extrabold tracking-wider select-none">
                    {gameState.buzzersLocked
                      ? "LOCKED"
                      : myTeam.buzzOrder !== null
                      ? "BUZZED!"
                      : "PRESS BUZZER"}
                  </span>
                  
                  {gameState.buzzersLocked && (
                    <span className="text-xs font-bold text-gray-500 mt-2 uppercase tracking-widest">
                      Wait for Host...
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Footer: Buzzer result or info */}
            <div className="w-full max-w-md mb-4 text-center">
              {myTeam.buzzOrder !== null ? (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="google-card p-6 bg-white space-y-2"
                >
                  <h4 className="text-xl font-extrabold text-[#34A853]">BUZZED SUCCESS!</h4>
                  <div className="flex justify-around items-center pt-2">
                    <div>
                      <div className="text-sm font-bold text-gray-500">Your Rank</div>
                      <div className="text-4xl font-extrabold text-[#1A1A1A] font-mono">
                        {myTeam.buzzOrder}
                        <span className="text-sm font-sans">{getRankSuffix(myTeam.buzzOrder)}</span>
                      </div>
                    </div>
                    <div className="w-[1.5px] h-10 bg-gray-200" />
                    <div>
                      <div className="text-sm font-bold text-gray-500">Response</div>
                      <div className="text-2xl font-extrabold text-[#1A1A1A] font-mono">
                        +{(myTeam.buzzTime ? myTeam.buzzTime / 1000 : 0).toFixed(3)}s
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="text-sm font-bold text-gray-500 tracking-wide uppercase">
                  {gameState.gameState === "PLAYING" ? (
                    <span className="text-[#4285F4] animate-pulse">● ROUND {gameState.roundNumber} ACTIVE. BE READY!</span>
                  ) : (
                    "Lobby Idle • Next Round Coming"
                  )}
                </div>
              )}

              {/* Leave team option */}
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to disconnect from this team?")) {
                    setRoleAndTeamOffline();
                    setUiStage("landing");
                  }
                }}
                className="mt-6 text-xs font-bold text-gray-400 hover:text-[#EA4335] underline cursor-pointer"
              >
                Disconnect Team
              </button>
            </div>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
