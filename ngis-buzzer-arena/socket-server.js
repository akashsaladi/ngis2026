const { createServer } = require("http");
const { Server } = require("socket.io");

const PORT = process.env.SOCKET_PORT || 3001;

const server = createServer();
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Available game colors
const TEAM_COLORS = [
  { name: 'Red', hex: '#EA4335', text: '#FFFFFF', avatar: '🔥', code: 'R' },
  { name: 'Blue', hex: '#4285F4', text: '#FFFFFF', avatar: '⚡', code: 'BL' },
  { name: 'Black', hex: '#1A1A1A', text: '#FFFFFF', avatar: '🕶️', code: 'B' },
  { name: 'Yellow', hex: '#FBBC05', text: '#000000', avatar: '☀️', code: 'Y' },
  { name: 'White', hex: '#FFFFFF', text: '#000000', avatar: '👻', code: 'W' },
  { name: 'Orange', hex: '#F2994A', text: '#FFFFFF', avatar: '🍊', code: 'O' },
  { name: 'Green', hex: '#34A853', text: '#FFFFFF', avatar: '🍀', code: 'G' },
  { name: 'Pink', hex: '#EC4899', text: '#FFFFFF', avatar: '🌸', code: 'P' },
  { name: 'Brown', hex: '#78350F', text: '#FFFFFF', avatar: '🐻', code: 'BW' },
  { name: 'Purple', hex: '#8B5CF6', text: '#FFFFFF', avatar: '👾', code: 'PR' },
  { name: 'Grey', hex: '#6B7280', text: '#FFFFFF', avatar: '🤖', code: 'GR' }
];

// Initialize 11 predefined teams on server startup
const getInitialTeams = () => TEAM_COLORS.map((color, idx) => ({
  id: color.name,
  teamName: `${color.name} Team`,
  playerName: "", // no player leader name as requested
  colorInfo: color,
  score: 0,
  connected: false, // starts disconnected
  buzzOrder: null,
  buzzTime: null,
  rank: idx + 1
}));

// Initial State
let gameState = {
  roomCode: "NGIS26",
  gameState: "LOBBY", // LOBBY, PLAYING, BUZZED, RESULTS
  activeGame: null, // ACT_IT_OUT, SKETCH_AND_GUESS, MOVIE_MANIA
  buzzersLocked: true,
  soundEnabled: true,
  roundNumber: 1,
  teams: getInitialTeams(),
  buzzerQueue: [],
  buzzerUnlockTime: null
};

// Helper: Calculate ranks based on scores
function updateRanks() {
  const sorted = [...gameState.teams].sort((a, b) => b.score - a.score);
  gameState.teams = gameState.teams.map(t => {
    const rank = sorted.findIndex(s => s.score === t.score) + 1;
    return { ...t, rank };
  });
}

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // Send initial state to the newly connected socket
  socket.emit("state-update", gameState);

  socket.on("join-room", ({ role, colorName, roomCode, password }) => {
    // Check room code (ignore case)
    if (roomCode && roomCode.toUpperCase() !== gameState.roomCode) {
      socket.emit("join-error", "Invalid Room Code!");
      return;
    }

    if (role === "admin") {
      // Validate Admin Password (either 'admin' or 'admin169')
      if (password !== "admin" && password !== "admin169") {
        socket.emit("join-error", "Unauthorized: Invalid Admin Password!");
        return;
      }
      socket.join("admin");
      socket.emit("join-success", { role: "admin" });
      console.log(`Admin authorized & joined`);
    } else if (role === "screen") {
      socket.join("screen");
      socket.emit("join-success", { role: "screen" });
      console.log(`Live screen joined room`);
    } else if (role === "player") {
      if (!colorName) {
        socket.emit("join-error", "Please select a color!");
        return;
      }

      // Find the predefined team
      const team = gameState.teams.find(t => t.id.toLowerCase() === colorName.toLowerCase());
      if (!team) {
        socket.emit("join-error", "Selected team does not exist!");
        return;
      }

      // Check if team color is already connected by another device
      if (team.connected) {
        socket.emit("join-error", `The ${team.id} Team is already occupied!`);
        return;
      }

      // Join the team
      team.connected = true;
      socket.join("players");
      socket.teamId = team.id;
      
      socket.emit("join-success", { role: "player", teamId: team.id });
      io.emit("state-update", gameState);
      console.log(`Team ${team.id} is now occupied`);
    }
  });

  // Buzzer Press Event
  socket.on("press-buzzer", ({ teamId }) => {
    if (gameState.buzzersLocked) {
      socket.emit("buzzer-error", "Buzzers are locked!");
      return;
    }

    const team = gameState.teams.find(t => t.id === teamId);
    if (!team) {
      socket.emit("buzzer-error", "Team not found!");
      return;
    }

    // Check if team already buzzed in this round
    const alreadyBuzzed = gameState.buzzerQueue.some(item => item.id === teamId);
    if (alreadyBuzzed) {
      return;
    }

    // Calculate time offset
    const timeOffset = Date.now() - (gameState.buzzerUnlockTime || Date.now());
    const buzzOrder = gameState.buzzerQueue.length + 1;

    // Update team buzz state
    team.buzzOrder = buzzOrder;
    team.buzzTime = timeOffset;

    // Add to buzzer queue
    const queueItem = {
      id: team.id,
      teamName: team.teamName,
      playerName: team.playerName,
      colorInfo: team.colorInfo,
      timeOffset: timeOffset,
      buzzOrder: buzzOrder
    };
    gameState.buzzerQueue.push(queueItem);

    // If first buzzer press, change game state to BUZZED
    if (gameState.gameState !== "BUZZED") {
      gameState.gameState = "BUZZED";
    }

    // Trigger visual flash/sound events to clients
    io.emit("buzzer-pressed", queueItem);
    io.emit("state-update", gameState);

    console.log(`Buzzer pressed by ${team.teamName} in ${timeOffset}ms (Rank: ${buzzOrder})`);
  });

  // ADMIN COMMANDS
  socket.on("admin-lock-buzzers", () => {
    gameState.buzzersLocked = true;
    io.emit("state-update", gameState);
    console.log("Admin: Buzzers Locked");
  });

  socket.on("admin-unlock-buzzers", () => {
    gameState.buzzersLocked = false;
    gameState.gameState = "PLAYING";
    gameState.buzzerUnlockTime = Date.now();
    
    // Reset buzzer state for all teams
    gameState.teams = gameState.teams.map(t => ({
      ...t,
      buzzOrder: null,
      buzzTime: null
    }));
    gameState.buzzerQueue = [];

    io.emit("buzzers-unlocked");
    io.emit("state-update", gameState);
    console.log("Admin: Buzzers Unlocked (Queue Cleared)");
  });

  socket.on("admin-reset-game", () => {
    // Reset rounds, scores and connection states
    gameState = {
      roomCode: "NGIS26",
      gameState: "LOBBY",
      activeGame: null,
      buzzersLocked: true,
      soundEnabled: gameState.soundEnabled,
      roundNumber: 1,
      teams: getInitialTeams(),
      buzzerQueue: [],
      buzzerUnlockTime: null
    };
    io.emit("game-reset");
    io.emit("state-update", gameState);
    console.log("Admin: Game Fully Reset");
  });

  socket.on("admin-new-round", () => {
    gameState.roundNumber += 1;
    gameState.gameState = "PLAYING";
    gameState.buzzersLocked = false;
    gameState.buzzerUnlockTime = Date.now();

    // Reset buzzer state for all teams
    gameState.teams = gameState.teams.map(t => ({
      ...t,
      buzzOrder: null,
      buzzTime: null
    }));
    gameState.buzzerQueue = [];

    io.emit("new-round", { roundNumber: gameState.roundNumber });
    io.emit("state-update", gameState);
    console.log(`Admin: New Round Started (Round ${gameState.roundNumber})`);
  });

  socket.on("admin-randomize-teams", () => {
    gameState.teams = gameState.teams.map(t => ({
      ...t,
      score: Math.floor(Math.random() * 100)
    }));
    updateRanks();
    io.emit("state-update", gameState);
    console.log("Admin: Randomized Team Scores");
  });

  socket.on("admin-set-sound", (enabled) => {
    gameState.soundEnabled = enabled;
    io.emit("state-update", gameState);
    console.log(`Admin: Sound ${enabled ? 'Enabled' : 'Disabled'}`);
  });

  socket.on("admin-select-game", (gameName) => {
    gameState.activeGame = gameName;
    io.emit("state-update", gameState);
    console.log(`Admin: Active Game set to ${gameName}`);
  });

  socket.on("admin-award-points", ({ teamId, points }) => {
    const team = gameState.teams.find(t => t.id === teamId);
    if (team) {
      team.score = Math.max(0, team.score + points);
      updateRanks();
      io.emit("state-update", gameState);
      console.log(`Admin: Awarded ${points} points to ${teamId}. New score: ${team.score}`);
    }
  });

  socket.on("admin-delete-team", ({ teamId }) => {
    // For predefined teams, deleting marks them connected=false and resets score
    const team = gameState.teams.find(t => t.id === teamId);
    if (team) {
      team.connected = false;
      team.score = 0;
      team.buzzOrder = null;
      team.buzzTime = null;
      // Clear from buzzer queue if present
      gameState.buzzerQueue = gameState.buzzerQueue.filter(item => item.id !== teamId);
      updateRanks();
      io.emit("state-update", gameState);
      console.log(`Admin: Reset & Disconnected Team ${teamId}`);
    }
  });

  // Client Disconnect Handling
  socket.on("disconnect", () => {
    console.log(`Socket disconnected: ${socket.id}`);
    if (socket.teamId) {
      const team = gameState.teams.find(t => t.id === socket.teamId);
      if (team) {
        team.connected = false;
        io.emit("state-update", gameState);
        console.log(`Predefined Team ${team.id} marked offline`);
      }
    }
  });
});

server.listen(PORT, () => {
  console.log(`Google Material NGIS Buzzer Socket Server running on port ${PORT}`);
});
