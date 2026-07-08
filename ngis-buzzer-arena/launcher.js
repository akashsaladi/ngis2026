const { spawn } = require("child_process");
const path = require("path");

console.log("🚀 Starting NGIS Buzzer Arena Full-Stack environment...");

// Start Socket.IO server (wrapped in quotes for Windows spaces)
console.log("📡 Starting Real-time Socket Server on port 3001...");
const socketScript = path.join(__dirname, "socket-server.js");
const socketServer = spawn("node", [`"${socketScript}"`], {
  stdio: "inherit",
  shell: true
});

// Start Next.js dev server
console.log("🌐 Starting Next.js Dev Server on port 3000...");
const nextServer = spawn("npx", ["next", "dev"], {
  stdio: "inherit",
  shell: true
});

// Clean up processes on exit
const cleanup = () => {
  console.log("\n🧹 Cleaning up processes...");
  try {
    socketServer.kill("SIGINT");
  } catch (e) {}
  try {
    nextServer.kill("SIGINT");
  } catch (e) {}
  process.exit();
};

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
process.on("exit", cleanup);

socketServer.on("error", (err) => {
  console.error("❌ Failed to start Socket Server:", err);
});

nextServer.on("error", (err) => {
  console.error("❌ Failed to start Next.js Dev Server:", err);
});
