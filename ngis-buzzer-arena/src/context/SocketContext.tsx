"use client";

import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { setSoundEnabled, playBuzzer, playClick, playVictory } from "@/utils/sounds";

export interface TeamColor {
  name: string;
  hex: string;
  text: string;
  avatar: string;
  code: string;
}

export interface Team {
  id: string; // Color name
  teamName: string;
  playerName: string;
  colorInfo: TeamColor;
  score: number;
  connected: boolean;
  buzzOrder: number | null;
  buzzTime: number | null;
  rank: number;
}

export interface BuzzerQueueItem {
  id: string;
  teamName: string;
  playerName: string;
  colorInfo: TeamColor;
  timeOffset: number;
  buzzOrder: number;
}

export interface GameState {
  roomCode: string;
  gameState: "LOBBY" | "PLAYING" | "BUZZED" | "RESULTS";
  activeGame: "ACT_IT_OUT" | "SKETCH_AND_GUESS" | "MOVIE_MANIA" | null;
  buzzersLocked: boolean;
  soundEnabled: boolean;
  roundNumber: number;
  teams: Team[];
  buzzerQueue: BuzzerQueueItem[];
  buzzerUnlockTime: number | null;
}

interface SocketContextProps {
  socket: Socket | null;
  gameState: GameState;
  role: "admin" | "player" | "screen" | null;
  teamId: string | null; // Selected color name for player
  joined: boolean;
  error: string | null;
  connected: boolean;
  joinRoom: (payload: {
    role: "admin" | "player" | "screen";
    teamName?: string;
    playerName?: string;
    colorName?: string;
    roomCode: string;
    password?: string;
  }) => void;
  pressBuzzer: () => void;
  adminLockBuzzers: () => void;
  adminUnlockBuzzers: () => void;
  adminResetGame: () => void;
  adminNewRound: () => void;
  adminRandomizeTeams: () => void;
  adminSetSound: (enabled: boolean) => void;
  adminSelectGame: (gameName: string | null) => void;
  adminAwardPoints: (teamId: string, points: number) => void;
  adminDeleteTeam: (teamId: string) => void;
  clearError: () => void;
  setRoleAndTeamOffline: () => void;
}

const SocketContext = createContext<SocketContextProps | undefined>(undefined);

const initialGameState: GameState = {
  roomCode: "NGIS26",
  gameState: "LOBBY",
  activeGame: null,
  buzzersLocked: true,
  soundEnabled: true,
  roundNumber: 1,
  teams: [],
  buzzerQueue: [],
  buzzerUnlockTime: null,
};

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [role, setRole] = useState<"admin" | "player" | "screen" | null>(null);
  const [teamId, setTeamId] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep sound preference local
  useEffect(() => {
    setSoundEnabled(gameState.soundEnabled);
  }, [gameState.soundEnabled]);

  useEffect(() => {
    // Determine dynamic socket port (3001 is where our server runs)
    const protocol = window.location.protocol;
    const hostname = window.location.hostname;
    const socketUrl = `${protocol}//${hostname}:3001`;

    console.log(`Connecting to Socket server at: ${socketUrl}`);
    const newSocket = io(socketUrl, {
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
      autoConnect: true,
    });

    newSocket.on("connect", () => {
      console.log("Connected to real-time buzzer socket server");
      setConnected(true);
      setError(null);

      // Auto-rejoin room if credentials exist in localStorage
      const cachedRole = localStorage.getItem("ngis_role");
      const cachedRoomCode = localStorage.getItem("ngis_room_code") || "NGIS26";

      if (cachedRole === "admin") {
        const cachedPassword = localStorage.getItem("ngis_admin_password") || "";
        newSocket.emit("join-room", { role: "admin", roomCode: cachedRoomCode, password: cachedPassword });
      } else if (cachedRole === "screen") {
        newSocket.emit("join-room", { role: "screen", roomCode: cachedRoomCode });
      } else if (cachedRole === "player") {
        const cachedTeamName = localStorage.getItem("ngis_team_name");
        const cachedPlayerName = localStorage.getItem("ngis_player_name");
        const cachedColorName = localStorage.getItem("ngis_color_name");
        if (cachedColorName) {
          newSocket.emit("join-room", {
            role: "player",
            teamName: cachedTeamName || undefined,
            playerName: cachedPlayerName || undefined,
            colorName: cachedColorName,
            roomCode: cachedRoomCode,
          });
        }
      }
    });

    newSocket.on("disconnect", () => {
      console.log("Disconnected from socket server");
      setConnected(false);
    });

    newSocket.on("state-update", (updatedState: GameState) => {
      setGameState(updatedState);
    });

    newSocket.on("join-success", ({ role: joinedRole, teamId: joinedTeamId }) => {
      setRole(joinedRole);
      setJoined(true);
      setError(null);
      if (joinedRole === "player" && joinedTeamId) {
        setTeamId(joinedTeamId);
        localStorage.setItem("ngis_color_name", joinedTeamId);
      }
      localStorage.setItem("ngis_role", joinedRole);
    });

    newSocket.on("join-error", (msg: string) => {
      setError(msg);
      setJoined(false);
    });

    newSocket.on("buzzer-pressed", (item: BuzzerQueueItem) => {
      // Play buzzer sound
      playBuzzer();
    });

    newSocket.on("buzzers-unlocked", () => {
      playClick();
    });

    newSocket.on("new-round", () => {
      playClick();
    });

    newSocket.on("game-reset", () => {
      playClick();
      // Reset local client role if fully reset
      localStorage.removeItem("ngis_role");
      localStorage.removeItem("ngis_color_name");
      setRole(null);
      setTeamId(null);
      setJoined(false);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const joinRoom = (payload: {
    role: "admin" | "player" | "screen";
    teamName?: string;
    playerName?: string;
    colorName?: string;
    roomCode: string;
    password?: string;
  }) => {
    if (!socket) return;
    setError(null);
    
    // Save details to localStorage before join
    localStorage.setItem("ngis_room_code", payload.roomCode);
    if (payload.role === "player") {
      if (payload.teamName) localStorage.setItem("ngis_team_name", payload.teamName);
      if (payload.playerName) localStorage.setItem("ngis_player_name", payload.playerName);
    } else if (payload.role === "admin" && payload.password) {
      localStorage.setItem("ngis_admin_password", payload.password);
    }
    
    socket.emit("join-room", payload);
  };

  const pressBuzzer = () => {
    if (!socket || !teamId || gameState.buzzersLocked) return;
    socket.emit("press-buzzer", { teamId });
  };

  const adminLockBuzzers = () => {
    if (!socket || role !== "admin") return;
    socket.emit("admin-lock-buzzers");
  };

  const adminUnlockBuzzers = () => {
    if (!socket || role !== "admin") return;
    socket.emit("admin-unlock-buzzers");
  };

  const adminResetGame = () => {
    if (!socket || role !== "admin") return;
    socket.emit("admin-reset-game");
  };

  const adminNewRound = () => {
    if (!socket || role !== "admin") return;
    socket.emit("admin-new-round");
  };

  const adminRandomizeTeams = () => {
    if (!socket || role !== "admin") return;
    socket.emit("admin-randomize-teams");
  };

  const adminSetSound = (enabled: boolean) => {
    if (!socket || role !== "admin") return;
    socket.emit("admin-set-sound", enabled);
  };

  const adminSelectGame = (gameName: string | null) => {
    if (!socket || role !== "admin") return;
    socket.emit("admin-select-game", gameName);
  };

  const adminAwardPoints = (targetTeamId: string, points: number) => {
    if (!socket || role !== "admin") return;
    socket.emit("admin-award-points", { teamId: targetTeamId, points });
    if (points > 0) {
      setTimeout(() => {
        playVictory();
      }, 100);
    }
  };

  const adminDeleteTeam = (targetTeamId: string) => {
    if (!socket || role !== "admin") return;
    socket.emit("admin-delete-team", { teamId: targetTeamId });
  };

  const clearError = () => setError(null);

  const setRoleAndTeamOffline = () => {
    localStorage.removeItem("ngis_role");
    localStorage.removeItem("ngis_color_name");
    setRole(null);
    setTeamId(null);
    setJoined(false);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        gameState,
        role,
        teamId,
        joined,
        error,
        connected,
        joinRoom,
        pressBuzzer,
        adminLockBuzzers,
        adminUnlockBuzzers,
        adminResetGame,
        adminNewRound,
        adminRandomizeTeams,
        adminSetSound,
        adminSelectGame,
        adminAwardPoints,
        adminDeleteTeam,
        clearError,
        setRoleAndTeamOffline,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
};
