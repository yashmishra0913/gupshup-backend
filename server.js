const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

let waitingUser = null;

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  if (waitingUser) {
    const partner = waitingUser;

    socket.partner = partner;
    partner.partner = socket;

    waitingUser = null;

    socket.emit("matched");
    partner.emit("matched");

  } else {
    waitingUser = socket;
  }

  socket.on("offer", (offer) => {
    socket.partner?.emit("offer", offer);
  });

  socket.on("answer", (answer) => {
    socket.partner?.emit("answer", answer);
  });

  socket.on("ice-candidate", (candidate) => {
    socket.partner?.emit("ice-candidate", candidate);
  });

  socket.on("disconnect", () => {
    if (socket.partner) {
      socket.partner.emit("partner-disconnected");
      socket.partner.partner = null;
    }

    if (waitingUser === socket) {
      waitingUser = null;
    }
  });
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});