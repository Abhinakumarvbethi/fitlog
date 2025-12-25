const { app, BrowserWindow } = require("electron");
const path = require("path");
const { exec } = require("child_process");

let serverStarted = false;

function startServer() {
  if (serverStarted) return;
  serverStarted = true;

  // Start Express server
  exec("node server.js", (error) => {
    if (error) {
      console.log("Server error:", error);
    }
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    backgroundColor: "#0a0a0a",
    icon: path.join(__dirname, "public", "icon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
    },
  });

  // Use correct port (use server PORT = 3005)
  win.loadURL("http://localhost:3005");
}

app.whenReady().then(() => {
  startServer();

  // Wait for server to start
  setTimeout(createWindow, 1500);
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
