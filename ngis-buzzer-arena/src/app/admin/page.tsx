"use client";

import React, { useEffect, useState } from "react";
import { useSocket, Team, BuzzerQueueItem } from "@/context/SocketContext";
import { playClick } from "@/utils/sounds";
import { GAME_MODES } from "@/utils/gamesData";

export default function AdminDashboard() {
  const {
    gameState,
    connected,
    joinRoom,
    role,
    joined,
    error,
    adminLockBuzzers,
    adminUnlockBuzzers,
    adminResetGame,
    adminNewRound,
    adminRandomizeTeams,
    adminSetSound,
    adminSelectGame,
    adminAwardPoints,
    adminDeleteTeam,
  } = useSocket();

  const [activeTab, setActiveTab] = useState<"controls" | "teams" | "logs">("controls");
  const [pointsInput, setPointsInput] = useState<Record<string, number>>({});
  
  const [adminPassword, setAdminPassword] = useState("");
  const [adminRoomCode, setAdminRoomCode] = useState("NGIS26");

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    joinRoom({
      role: "admin",
      roomCode: adminRoomCode.trim().toUpperCase(),
      password: adminPassword,
    });
  };

  // Handle Full Screen Mode
  const toggleFullScreen = () => {
    playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        alert(`Error enabling fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  // Compile and Download Results as CSV
  const downloadResultsCSV = () => {
    playClick();
    if (gameState.teams.length === 0) {
      alert("No team data available to download!");
      return;
    }

    let csvContent = "Rank,Team Name,Team Color,Score,Status\n";
    
    // Sort teams by score descending
    const sorted = [...gameState.teams].sort((a, b) => b.score - a.score);
    
    sorted.forEach((team) => {
      const sanitizedTeamName = team.teamName.replace(/"/g, '""');
      const connectionStatus = team.connected ? "Online" : "Offline";
      
      csvContent += `${team.rank},"${sanitizedTeamName}",${team.id},${team.score},${connectionStatus}\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `ngis_buzzer_results_round_${gameState.roundNumber}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePointsSubmit = (teamId: string) => {
    const points = pointsInput[teamId] || 0;
    adminAwardPoints(teamId, points);
    setPointsInput((prev) => ({ ...prev, [teamId]: 0 }));
  };

  if (!(joined && role === "admin")) {
    return (
      <div className="flex flex-col flex-1 min-h-screen bg-[#F8F9FA] items-center justify-center p-6 font-sans relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1.5px,transparent_1.5px)] [background-size:20px_20px] opacity-40 pointer-events-none" />
        
        <div className="google-card w-full max-w-md p-8 bg-white relative z-10">
          <div className="text-center mb-6">
            <span className="w-12 h-12 rounded-2xl bg-[#EA4335] text-white flex items-center justify-center text-2xl font-bold mx-auto mb-4 google-border">
              ⚙️
            </span>
            <h1 className="text-2xl font-black text-[#1A1A1A]">Admin Console Login</h1>
            <p className="text-xs text-gray-500 font-bold mt-1 uppercase tracking-wider font-mono">
              NGIS Buzzer Arena 2026
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl google-border bg-[#FCE8E6] text-[#EA4335] text-xs font-bold text-center">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Room Code</label>
              <input
                type="text"
                value={adminRoomCode}
                onChange={(e) => setAdminRoomCode(e.target.value)}
                className="w-full px-4 py-3 google-border rounded-xl font-bold uppercase tracking-wider text-[#1A1A1A] focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">Admin Password</label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full px-4 py-3 google-border rounded-xl font-medium focus:outline-none"
                required
              />
            </div>
            <button
              type="submit"
              className="google-btn w-full bg-[#EA4335] hover:bg-[#d63b2f] text-white py-3 font-bold mt-2 cursor-pointer"
            >
              Authorize & Enter 🔐
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-[#F8F9FA] text-[#1A1A1A] p-6 lg:p-10 font-sans relative overflow-hidden">
      
      {/* Background decoration grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1.5px,transparent_1.5px)] [background-size:20px_20px] opacity-40 pointer-events-none" />

      {/* Admin Header */}
      <header className="relative z-10 w-full google-card bg-white p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
        <div className="text-center md:text-left space-y-1">
          <div className="flex items-center justify-center md:justify-start gap-2.5">
            <span className="w-3.5 h-3.5 rounded-full bg-[#EA4335] animate-pulse" />
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              NGIS Arena Admin Console
            </h1>
          </div>
          <p className="text-sm font-bold text-gray-400 font-mono tracking-wide uppercase">
            Real-Time Workshop Manager • Room: {gameState.roomCode}
          </p>
        </div>

        {/* Global Connection Badge and Full Screen */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={toggleFullScreen}
            className="px-4 py-2 rounded-xl google-border hover:bg-gray-50 font-bold transition text-xs flex items-center gap-2 bg-white cursor-pointer"
          >
            🖥️ Full Screen
          </button>
          
          <div className="px-4 py-2 rounded-xl google-border bg-white text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${connected ? "bg-[#34A853]" : "bg-[#EA4335]"}`} />
            {connected ? "Server Connected" : "Connecting"}
          </div>
        </div>
      </header>

      {/* Main Console Panel Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Navigation Tabs (Sidebar style on lg screen, tabbar style on mobile) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="google-card p-4 bg-white flex lg:flex-col gap-2 overflow-x-auto">
            <button
              onClick={() => { playClick(); setActiveTab("controls"); }}
              className={`w-full text-left px-4 py-3 rounded-xl font-extrabold text-sm transition cursor-pointer ${
                activeTab === "controls" ? "bg-[#4285F4] text-white google-border" : "hover:bg-gray-50 text-gray-700"
              }`}
            >
              🎮 Game Controls
            </button>
            <button
              onClick={() => { playClick(); setActiveTab("teams"); }}
              className={`w-full text-left px-4 py-3 rounded-xl font-extrabold text-sm transition cursor-pointer ${
                activeTab === "teams" ? "bg-[#4285F4] text-white google-border" : "hover:bg-gray-50 text-gray-700"
              }`}
            >
              👥 Manage Teams ({gameState.teams.length})
            </button>
            <button
              onClick={() => { playClick(); setActiveTab("logs"); }}
              className={`w-full text-left px-4 py-3 rounded-xl font-extrabold text-sm transition cursor-pointer ${
                activeTab === "logs" ? "bg-[#4285F4] text-white google-border" : "hover:bg-gray-50 text-gray-700"
              }`}
            >
              📝 Buzzer Logs ({gameState.buzzerQueue.length})
            </button>
          </div>

          {/* Quick Stats Block */}
          <div className="google-card p-5 bg-white space-y-3.5">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest border-b pb-2">Arena Overview</h4>
            <div className="flex justify-between text-sm">
              <span className="font-bold text-gray-500">Active Game:</span>
              <span className="font-extrabold text-[#4285F4]">{gameState.activeGame || "None Selected"}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="font-bold text-gray-500">Buzzer Locks:</span>
              <span className={`font-extrabold ${gameState.buzzersLocked ? "text-[#EA4335]" : "text-[#34A853]"}`}>
                {gameState.buzzersLocked ? "LOCKED" : "UNLOCKED"}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="font-bold text-gray-500">Sound Engine:</span>
              <span className="font-extrabold text-gray-700">{gameState.soundEnabled ? "Enabled" : "Disabled"}</span>
            </div>
          </div>
        </div>

        {/* Console Workspace (9/12 width) */}
        <div className="lg:col-span-9">
          
          {/* TAB 1: GAME CONTROLS */}
          {activeTab === "controls" && (
            <div className="space-y-8">
              
              {/* Card Section: Buzzer Master Switches */}
              <div className="google-card p-6 md:p-8 bg-white space-y-6">
                <h2 className="text-xl font-black text-[#1A1A1A] border-b pb-3 flex items-center gap-2">
                  🔔 Buzzer Master Operations
                </h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <button
                    onClick={() => { playClick(); adminUnlockBuzzers(); }}
                    className="google-btn bg-[#34A853] text-white hover:bg-[#2c8c46] py-4 text-base cursor-pointer"
                  >
                    🔓 Unlock Buzzers
                  </button>
                  <button
                    onClick={() => { playClick(); adminLockBuzzers(); }}
                    className="google-btn bg-[#EA4335] text-white hover:bg-[#d63b2f] py-4 text-base cursor-pointer"
                  >
                    🔒 Lock Buzzers
                  </button>
                  <button
                    onClick={() => { playClick(); adminNewRound(); }}
                    className="google-btn bg-[#FBBC05] text-black hover:bg-[#e2a804] py-4 text-base cursor-pointer"
                  >
                    🔄 New Round
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-gray-100">
                  <button
                    onClick={downloadResultsCSV}
                    className="google-btn bg-white hover:bg-gray-50 text-gray-700 py-3.5 text-sm cursor-pointer"
                  >
                    📥 Download Results (CSV)
                  </button>
                  <button
                    onClick={() => { playClick(); adminRandomizeTeams(); }}
                    className="google-btn bg-white hover:bg-gray-50 text-gray-700 py-3.5 text-sm cursor-pointer"
                  >
                    🎲 Randomize Scores
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("⚠️ CRITICAL ALERT: This will kick all players, reset rounds and clear all scores. Do you want to proceed?")) {
                        adminResetGame();
                      }
                    }}
                    className="google-btn bg-[#EA4335]/10 border-[#EA4335] hover:bg-[#EA4335]/20 text-[#EA4335] py-3.5 text-sm cursor-pointer"
                  >
                    💥 Reset Whole Game
                  </button>
                </div>
              </div>

              {/* Card Section: Game Mode Selection */}
              <div className="google-card p-6 md:p-8 bg-white space-y-6">
                <h2 className="text-xl font-black text-[#1A1A1A] border-b pb-3">
                  🎭 Active Workshop Game Mode
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.values(GAME_MODES).map((mode) => {
                    const isSelected = gameState.activeGame === mode.id;
                    return (
                      <button
                        key={mode.id}
                        onClick={() => {
                          playClick();
                          adminSelectGame(isSelected ? null : mode.id);
                        }}
                        className={`
                          google-border rounded-2xl p-5 text-left transition cursor-pointer relative
                          ${isSelected ? "bg-[#4285F4]/10 border-[#4285F4] ring-2 ring-[#4285F4]/30" : "bg-white hover:bg-gray-50"}
                        `}
                      >
                        <div className="text-3xl mb-3">{mode.emoji}</div>
                        <h3 className="font-extrabold text-lg text-[#1A1A1A]">{mode.name}</h3>
                        <p className="text-xs text-gray-500 font-medium mt-1 leading-normal">{mode.description}</p>
                        {isSelected && (
                          <span className="absolute top-4 right-4 bg-[#4285F4] text-white px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider">
                            Active
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Card Section: Sound Controls */}
              <div className="google-card p-6 md:p-8 bg-white space-y-4">
                <h2 className="text-xl font-black text-[#1A1A1A] border-b pb-3">
                  🔊 Sound Management
                </h2>
                <div className="flex gap-4">
                  <button
                    onClick={() => adminSetSound(true)}
                    className={`google-btn flex-1 py-3 text-sm cursor-pointer ${
                      gameState.soundEnabled ? "bg-[#34A853] text-white" : "bg-white hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    Enable Sound Effects
                  </button>
                  <button
                    onClick={() => adminSetSound(false)}
                    className={`google-btn flex-1 py-3 text-sm cursor-pointer ${
                      !gameState.soundEnabled ? "bg-[#EA4335] text-white" : "bg-white hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    Disable Sound Effects
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: MANAGE TEAMS */}
          {activeTab === "teams" && (
            <div className="google-card p-6 md:p-8 bg-white space-y-6">
              <h2 className="text-xl font-black text-[#1A1A1A] border-b pb-3 flex items-center justify-between">
                <span>👥 Connected Teams</span>
                <span className="text-xs text-gray-400 font-bold font-mono">Count: {gameState.teams.length}</span>
              </h2>

              {gameState.teams.length === 0 ? (
                <div className="text-center py-16 text-gray-400 font-bold">
                  No teams have joined the room yet. Share the QR code on `/live` screen!
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {gameState.teams.map((team) => (
                    <div key={team.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      
                      <div className="flex items-center gap-3">
                        <span
                          className="w-8 h-8 rounded-full google-border flex items-center justify-center font-mono font-bold text-xs"
                          style={{ backgroundColor: team.colorInfo.hex, color: team.id === "White" ? "#000000" : "#FFFFFF" }}
                        >
                          {team.colorInfo.code || team.id[0]}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-base text-[#1A1A1A]">{team.teamName}</span>
                            <span className={`w-2 h-2 rounded-full ${team.connected ? "bg-[#34A853]" : "bg-gray-300"}`} />
                          </div>
                          <p className="text-xs text-gray-400 font-medium">Rank: {team.rank}</p>
                        </div>
                      </div>

                      {/* Points Modifier Operations */}
                      <div className="flex flex-wrap items-center gap-3">
                        
                        {/* Instant Increments */}
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => { playClick(); adminAwardPoints(team.id, 10); }}
                            className="px-3 py-1.5 text-xs font-bold rounded-lg border-2 border-black bg-[#34A853]/10 hover:bg-[#34A853]/20 text-[#34A853] transition"
                          >
                            +10 pts
                          </button>
                          <button
                            onClick={() => { playClick(); adminAwardPoints(team.id, -5); }}
                            className="px-3 py-1.5 text-xs font-bold rounded-lg border-2 border-black bg-[#EA4335]/10 hover:bg-[#EA4335]/20 text-[#EA4335] transition"
                          >
                            -5 pts
                          </button>
                        </div>

                        {/* Custom Add Points Form */}
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            placeholder="Custom"
                            value={pointsInput[team.id] || ""}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 0;
                              setPointsInput((prev) => ({ ...prev, [team.id]: val }));
                            }}
                            className="w-16 px-2 py-1 text-xs google-border rounded-lg text-center font-bold"
                          />
                          <button
                            onClick={() => handlePointsSubmit(team.id)}
                            className="px-2.5 py-1.5 bg-[#4285F4] text-white hover:bg-[#357ae8] text-xs font-bold rounded-lg border-2 border-black"
                          >
                            Add
                          </button>
                        </div>

                        <div className="w-[1.5px] h-6 bg-gray-200 hidden md:block" />

                        {/* Delete Team Button */}
                        <button
                          onClick={() => {
                            if (confirm(`Remove Team ${team.teamName} permanently from the session?`)) {
                              adminDeleteTeam(team.id);
                            }
                          }}
                          className="px-3 py-1.5 text-xs font-bold rounded-lg border-2 border-[#EA4335] bg-[#EA4335] text-white hover:bg-[#d63b2f] transition cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: BUZZER LOGS */}
          {activeTab === "logs" && (
            <div className="google-card p-6 md:p-8 bg-white space-y-6">
              <h2 className="text-xl font-black text-[#1A1A1A] border-b pb-3">
                📝 Buzzer Timestamps (Active Round Queue)
              </h2>

              {gameState.buzzerQueue.length === 0 ? (
                <div className="text-center py-16 text-gray-400 font-bold">
                  No buzzer presses registered in this round yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {gameState.buzzerQueue.map((item, idx) => {
                    const isFirst = idx === 0;
                    return (
                      <div
                        key={item.id}
                        className={`google-border rounded-xl p-4 flex items-center justify-between ${
                          isFirst ? "bg-[#34A853]/10 border-[#34A853]" : "bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="w-8 h-8 rounded-full google-border flex items-center justify-center font-mono font-bold text-xs"
                            style={{ backgroundColor: item.colorInfo.hex, color: item.id === "White" ? "#000000" : "#FFFFFF" }}
                          >
                            {item.buzzOrder}
                          </span>
                          <div>
                            <span className="font-extrabold text-sm text-[#1A1A1A]">{item.teamName}</span>
                             <span className="text-xs text-gray-400 block font-medium">Predefined Team</span>
                          </div>
                        </div>

                        <div className="text-right flex items-center gap-4">
                          {/* Award Points quickly to Buzzer winner */}
                          {isFirst && (
                            <button
                              onClick={() => { playClick(); adminAwardPoints(item.id, 10); }}
                              className="px-3 py-1 bg-[#34A853] text-white hover:bg-[#2c8c46] border-2 border-black rounded-lg text-xs font-bold"
                            >
                              Award +10 Pts
                            </button>
                          )}
                          <span className="font-mono font-extrabold text-base text-[#1A1A1A]">
                            +{(item.timeOffset / 1000).toFixed(3)}s
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
