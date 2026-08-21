/**
 * NOVA QUIZ — ONLINE MULTIPLAYER BACKEND
 * ---------------------------------------------------------
 * Real-time quiz server built with Express + Socket.IO.
 *
 * Responsibilities (this is the "brain" — clients never
 * see the answer key, and the SERVER decides which question
 * comes next so questions never repeat during a match):
 *   - Room creation / joining via short room codes
 *   - Authoritative question selection (no repeats per room)
 *   - Synchronized timers across all connected players
 *   - Score calculation (speed bonus + streak bonus)
 *   - Live leaderboard broadcast
 *
 * RUN LOCALLY:
 *   cd server
 *   npm install
 *   npm start
 *   -> Server runs on http://localhost:3001
 *
 * DEPLOY (any of these work great for free/cheap):
 *   - Render.com (Web Service, Node)
 *   - Railway.app
 *   - Fly.io
 *   - A basic VPS with `pm2 start server.js`
 *
 * Then in the quiz-game.html client, choose "Online Multiplayer"
 * and paste your deployed server's URL (e.g. https://your-app.onrender.com)
 */

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" } // open CORS so the static HTML client can connect from anywhere
});

const PORT = process.env.PORT || 3001;

/* ---------------------------------------------------------
   QUESTION BANK (server-authoritative — clients never get
   the answer key until after they submit)
--------------------------------------------------------- */
const QUESTIONS = {
  easy: [
    { q: "What does 'CPU' stand for?", o: ["Central Process Utility", "Central Processing Unit", "Computer Personal Unit", "Core Processing Unit"], a: 1 },
    { q: "Which of these is an input device?", o: ["Monitor", "Printer", "Keyboard", "Speaker"], a: 2 },
    { q: "What does 'www' stand for?", o: ["World Wide Web", "World Web Wide", "Wide World Web", "Web World Wide"], a: 0 },
    { q: "Which company created the Android operating system?", o: ["Apple", "Google", "Microsoft", "Amazon"], a: 1 },
    { q: "What is the brain of a computer called?", o: ["RAM", "Hard Drive", "CPU", "Motherboard"], a: 2 },
    { q: "Which of these stores data permanently?", o: ["RAM", "Hard Drive", "Cache", "CPU"], a: 1 },
    { q: "What do you call a robot that looks like a human?", o: ["Android", "Humanoid", "Cyborg", "Automaton"], a: 1 },
    { q: "What does 'AI' stand for?", o: ["Automatic Input", "Artificial Intelligence", "Advanced Interface", "Applied Informatics"], a: 1 },
    { q: "Which key combination is commonly used to copy text?", o: ["Ctrl+X", "Ctrl+C", "Ctrl+V", "Ctrl+Z"], a: 1 },
    { q: "What is a 'bug' in programming?", o: ["A virus", "An error in code", "A hardware part", "A type of chip"], a: 1 },
    { q: "Which of these is a programming language?", o: ["HTML", "Python", "Photoshop", "Excel"], a: 1 },
    { q: "What does 'Wi-Fi' let devices do?", o: ["Charge faster", "Connect wirelessly to a network", "Print documents", "Cool down"], a: 1 },
    { q: "Which company makes the iPhone?", o: ["Samsung", "Google", "Apple", "Sony"], a: 2 },
    { q: "What is the smallest unit of digital data called?", o: ["Byte", "Bit", "Pixel", "Chip"], a: 1 },
    { q: "Which of these is used to browse the internet?", o: ["Compiler", "Browser", "Assembler", "Terminal"], a: 1 },
    { q: "What does a robot arm in a factory typically do?", o: ["Clean floors", "Assemble products", "Answer phones", "Cook food"], a: 1 }
  ],
  medium: [
    { q: "What does 'RAM' stand for?", o: ["Random Access Memory", "Read Access Memory", "Rapid Application Module", "Run Active Memory"], a: 0 },
    { q: "Which language is primarily used for styling web pages?", o: ["HTML", "CSS", "Python", "SQL"], a: 1 },
    { q: "What is the name of the humanoid robot developed by Boston Dynamics known for parkour?", o: ["Sophia", "Atlas", "Pepper", "ASIMO"], a: 1 },
    { q: "Which data structure uses 'First In, First Out' (FIFO)?", o: ["Stack", "Queue", "Tree", "Graph"], a: 1 },
    { q: "What does 'GPU' primarily accelerate?", o: ["Network speed", "Graphics rendering", "Sound processing", "File storage"], a: 1 },
    { q: "In binary, what is the decimal number 5 represented as?", o: ["101", "110", "011", "100"], a: 0 },
    { q: "Which company developed the ChatGPT family of AI models?", o: ["Google", "Meta", "OpenAI", "Anthropic"], a: 2 },
    { q: "What does 'HTTP' stand for?", o: ["HyperText Transfer Protocol", "High Transfer Text Process", "Hyperlink Text Transport Protocol", "Home Tool Transfer Protocol"], a: 0 },
    { q: "Which sensor helps robots detect distance to obstacles?", o: ["Thermometer", "Ultrasonic sensor", "Barometer", "Hygrometer"], a: 1 },
    { q: "What is the main purpose of an algorithm?", o: ["Store data permanently", "Solve a problem step by step", "Design a website", "Encrypt a password only"], a: 1 },
    { q: "Which of these is a NoSQL database?", o: ["MySQL", "PostgreSQL", "MongoDB", "SQLite"], a: 2 },
    { q: "What does 'IoT' stand for?", o: ["Internet of Things", "Input Output Terminal", "Integration of Technology", "Internal Operating Tool"], a: 0 },
    { q: "Which programming paradigm treats computation as evaluating mathematical functions?", o: ["Object-Oriented", "Functional", "Procedural", "Imperative"], a: 1 },
    { q: "What is a 'loop' used for in programming?", o: ["Repeating a block of code", "Storing a single value", "Connecting to the internet", "Deleting files"], a: 0 },
    { q: "Which technology allows two robots to communicate wirelessly over short range?", o: ["Bluetooth", "USB", "HDMI", "VGA"], a: 0 },
    { q: "What is 'machine learning' a subset of?", o: ["Cybersecurity", "Artificial Intelligence", "Web Development", "Networking"], a: 1 }
  ],
  hard: [
    { q: "What is the time complexity of binary search on a sorted array?", o: ["O(n)", "O(n log n)", "O(log n)", "O(1)"], a: 2 },
    { q: "Which robot, launched in 2011, was the first humanoid robot in space aboard the ISS?", o: ["Robonaut 2", "Curiosity", "Kirobo", "Valkyrie"], a: 0 },
    { q: "What does 'API' stand for?", o: ["Application Programming Interface", "Advanced Program Integration", "Applied Protocol Interface", "Automated Program Instruction"], a: 0 },
    { q: "In neural networks, what does 'backpropagation' primarily do?", o: ["Initializes weights randomly", "Propagates errors backward to update weights", "Compresses the dataset", "Encrypts model parameters"], a: 1 },
    { q: "Which sorting algorithm has an average time complexity of O(n log n) and uses a 'divide and conquer' strategy with a pivot?", o: ["Bubble Sort", "Insertion Sort", "Quicksort", "Selection Sort"], a: 2 },
    { q: "What is the term for a robot's ability to determine its own position in an unknown environment while mapping it?", o: ["GPS Tracking", "SLAM (Simultaneous Localization and Mapping)", "Telemetry", "Odometry Lock"], a: 1 },
    { q: "Which protocol is used to securely encrypt data sent over the web?", o: ["FTP", "HTTP", "TLS/SSL", "SMTP"], a: 2 },
    { q: "What does 'CRISPR' relate to, when discussed alongside AI in biotech automation?", o: ["Chip manufacturing", "Gene editing", "Cloud storage", "Robot locomotion"], a: 1 },
    { q: "In computer architecture, what does 'pipelining' improve?", o: ["Memory capacity", "Instruction throughput", "Screen resolution", "Battery life"], a: 1 },
    { q: "Which company built the quantum processor named 'Sycamore'?", o: ["IBM", "Google", "Intel", "Microsoft"], a: 1 },
    { q: "What is 'overfitting' in machine learning?", o: ["A model that performs well on new data only", "A model that memorizes training data but fails to generalize", "A model with too few parameters", "A dataset that's too small"], a: 1 },
    { q: "Which logic gate outputs true only when both inputs differ?", o: ["AND", "OR", "XOR", "NAND"], a: 2 },
    { q: "What is the primary function of a robot's 'actuator'?", o: ["Sense temperature", "Convert energy into physical movement", "Store data", "Process images"], a: 1 },
    { q: "Which company created the Transformer architecture in the landmark 'Attention Is All You Need' paper?", o: ["OpenAI", "Google", "Meta", "DeepMind"], a: 1 },
    { q: "What does 'DDoS' stand for in cybersecurity?", o: ["Direct Data on Server", "Distributed Denial of Service", "Dual Domain Security", "Digital Defense of System"], a: 1 },
    { q: "In robotics, what is a 'degree of freedom' (DOF)?", o: ["A robot's max speed", "An independent way a joint can move", "The number of sensors on a robot", "A robot's battery capacity"], a: 1 }
  ],
  impossible: [
    { q: "What is the name of the test proposed by Alan Turing to evaluate a machine's ability to exhibit intelligent behavior indistinguishable from a human?", o: ["Lovelace Test", "Turing Test", "Chinese Room Test", "Winograd Schema"], a: 1 },
    { q: "Which 1956 conference is widely considered the founding event of AI as a field?", o: ["MIT AI Symposium", "Dartmouth Summer Research Project", "Stanford Cybernetics Meet", "Bell Labs Colloquium"], a: 1 },
    { q: "What algorithmic technique does AlphaGo primarily combine with deep neural networks for move selection?", o: ["Linear Regression", "Monte Carlo Tree Search", "K-Means Clustering", "Dijkstra's Algorithm"], a: 1 },
    { q: "In computability theory, what is the 'Halting Problem' concerned with?", o: ["Predicting CPU temperature", "Determining if a program will finish running or loop forever", "Measuring network latency", "Compressing binary files"], a: 1 },
    { q: "Which robotics law framework, proposed by Isaac Asimov, first appeared in the 1942 short story 'Runaround'?", o: ["The Robot Charter", "The Three Laws of Robotics", "The Cybernetic Code", "The Automation Accord"], a: 1 },
    { q: "What is the term for the hypothetical point where AI surpasses human intelligence and self-improves recursively?", o: ["Technological Plateau", "The Singularity", "Cognitive Ceiling", "The Convergence Point"], a: 1 },
    { q: "Which complexity class contains problems that are both in NP and NP-hard?", o: ["P", "NP-Complete", "PSPACE", "EXPTIME"], a: 1 },
    { q: "What does 'stochastic gradient descent' use, unlike standard gradient descent, to update model weights?", o: ["The entire dataset each step", "Randomly sampled mini-batches or single examples", "Only the final layer's gradients", "A fixed, unchanging learning rate always"], a: 1 },
    { q: "Which architecture introduced 'residual connections' to allow training of very deep neural networks (ResNet)?", o: ["Kaiming He et al., 2015", "Yann LeCun, 1998", "Geoffrey Hinton, 2006", "Andrew Ng, 2011"], a: 0 },
    { q: "In robotics kinematics, what does 'inverse kinematics' calculate?", o: ["The robot's power consumption", "Joint angles needed to achieve a desired end-effector position", "The robot's total weight", "Sensor calibration drift"], a: 1 },
    { q: "What is the name of the encryption algorithm that would be broken by a sufficiently powerful quantum computer running Shor's algorithm?", o: ["AES-256 symmetric encryption", "RSA public-key encryption", "SHA-256 hashing", "bcrypt password hashing"], a: 1 },
    { q: "Which early robot, built in 1948-49 by W. Grey Walter, is considered one of the first autonomous mobile robots capable of phototaxis?", o: ["Elektro", "Elmer and Elsie (the Tortoises)", "Shakey", "Unimate"], a: 1 },
    { q: "What von Neumann architecture bottleneck refers to the limited throughput between CPU and memory?", o: ["The Turing Bottleneck", "The von Neumann Bottleneck", "The Moore Constraint", "The Church-Turing Limit"], a: 1 },
    { q: "Which activation function, defined as max(0, x), became standard in deep learning for mitigating vanishing gradients?", o: ["Sigmoid", "Tanh", "ReLU", "Softmax"], a: 2 },
    { q: "What is the name of the first industrial robot, installed by General Motors in 1961?", o: ["Shakey", "Unimate", "Elektro", "WABOT-1"], a: 1 },
    { q: "In cryptography, what problem does the Diffie-Hellman key exchange rely on being computationally hard to solve?", o: ["Integer factorization", "The discrete logarithm problem", "The traveling salesman problem", "Graph isomorphism"], a: 1 }
  ]
};

const DIFF_SETTINGS = {
  easy: { time: 20, points: 100 },
  medium: { time: 15, points: 150 },
  hard: { time: 12, points: 200 },
  impossible: { time: 8, points: 300 }
};

const QUESTIONS_PER_GAME = 10;

/* ---------------------------------------------------------
   ROOM STATE (in-memory — fine for a quiz app; swap for
   Redis if you need multi-instance scaling)
--------------------------------------------------------- */
const rooms = new Map();
// room: {
//   code, hostId, difficulty, players: Map(socketId -> {name, score, streak, bestStreak, correct, answeredThisRound}),
//   usedIndices: Set, questionOrder: [], currentQuestionIndex: -1,
//   phase: 'lobby' | 'question' | 'reveal' | 'ended',
//   questionTimer: NodeJS.Timeout, timeLeft: number, roundStartedAt: number
// }

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous chars
  let code;
  do {
    code = Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  } while (rooms.has(code));
  return code;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Build a no-repeat question sequence for this room's game. */
function buildQuestionOrder(difficulty) {
  const bank = QUESTIONS[difficulty];
  const shuffled = shuffle(bank.map((q, idx) => idx));
  return shuffled.slice(0, Math.min(QUESTIONS_PER_GAME, bank.length));
}

function publicPlayerList(room) {
  return Array.from(room.players.entries()).map(([id, p]) => ({
    id, name: p.name, score: p.score, streak: p.streak,
    bestStreak: p.bestStreak, correct: p.correct, connected: p.connected !== false
  }));
}

function broadcastLobby(room) {
  io.to(room.code).emit("lobby-update", {
    code: room.code,
    difficulty: room.difficulty,
    players: publicPlayerList(room),
    hostId: room.hostId
  });
}

function sendQuestion(room) {
  room.currentQuestionIndex++;
  if (room.currentQuestionIndex >= room.questionOrder.length) {
    return endGame(room);
  }

  room.phase = "question";
  room.players.forEach(p => (p.answeredThisRound = null));

  const qIdx = room.questionOrder[room.currentQuestionIndex];
  const q = QUESTIONS[room.difficulty][qIdx];
  const settings = DIFF_SETTINGS[room.difficulty];
  room.timeLeft = settings.time;
  room.roundStartedAt = Date.now();

  io.to(room.code).emit("question", {
    index: room.currentQuestionIndex,
    total: room.questionOrder.length,
    question: q.q,
    options: q.o,
    time: settings.time,
    difficulty: room.difficulty
  });

  clearInterval(room.questionTimer);
  room.questionTimer = setInterval(() => {
    room.timeLeft--;
    if (room.timeLeft <= 0 || allPlayersAnswered(room)) {
      clearInterval(room.questionTimer);
      revealAnswer(room, qIdx, q);
    }
  }, 1000);
}

function allPlayersAnswered(room) {
  const connected = Array.from(room.players.values()).filter(p => p.connected !== false);
  return connected.length > 0 && connected.every(p => p.answeredThisRound !== null);
}

function revealAnswer(room, qIdx, q) {
  room.phase = "reveal";
  const settings = DIFF_SETTINGS[room.difficulty];

  room.players.forEach(p => {
    const ans = p.answeredThisRound;
    if (ans && ans.selected === q.a) {
      const timeBonus = Math.round((ans.timeLeft / settings.time) * (settings.points * 0.3));
      p.streak++;
      p.bestStreak = Math.max(p.bestStreak, p.streak);
      const streakBonus = p.streak >= 3 ? Math.round(settings.points * 0.2) : 0;
      p.score += settings.points + timeBonus + streakBonus;
      p.correct++;
    } else {
      p.streak = 0;
    }
  });

  io.to(room.code).emit("reveal", {
    correctIndex: q.a,
    players: publicPlayerList(room)
  });

  setTimeout(() => {
    if (room.phase !== "ended") sendQuestion(room);
  }, 3200);
}

function endGame(room) {
  room.phase = "ended";
  clearInterval(room.questionTimer);
  io.to(room.code).emit("game-over", { players: publicPlayerList(room) });
}

/* ---------------------------------------------------------
   SOCKET EVENTS
--------------------------------------------------------- */
io.on("connection", (socket) => {

  socket.on("create-room", ({ name, difficulty }, cb) => {
    const code = generateRoomCode();
    const room = {
      code,
      hostId: socket.id,
      difficulty: DIFF_SETTINGS[difficulty] ? difficulty : "medium",
      players: new Map(),
      questionOrder: [],
      currentQuestionIndex: -1,
      phase: "lobby"
    };
    room.players.set(socket.id, {
      name: (name || "Host").slice(0, 16), score: 0, streak: 0,
      bestStreak: 0, correct: 0, answeredThisRound: null, connected: true
    });
    rooms.set(code, room);
    socket.join(code);
    socket.data.roomCode = code;
    cb && cb({ ok: true, code, players: publicPlayerList(room), hostId: room.hostId });
    broadcastLobby(room);
  });

  socket.on("join-room", ({ name, code }, cb) => {
    const room = rooms.get((code || "").toUpperCase());
    if (!room) return cb && cb({ ok: false, error: "Room not found." });
    if (room.phase !== "lobby") return cb && cb({ ok: false, error: "Game already in progress." });
    if (room.players.size >= 8) return cb && cb({ ok: false, error: "Room is full." });

    room.players.set(socket.id, {
      name: (name || "Player").slice(0, 16), score: 0, streak: 0,
      bestStreak: 0, correct: 0, answeredThisRound: null, connected: true
    });
    socket.join(room.code);
    socket.data.roomCode = room.code;
    cb && cb({ ok: true, code: room.code, players: publicPlayerList(room), hostId: room.hostId, difficulty: room.difficulty });
    broadcastLobby(room);
  });

  socket.on("set-difficulty", ({ difficulty }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || socket.id !== room.hostId || room.phase !== "lobby") return;
    if (DIFF_SETTINGS[difficulty]) {
      room.difficulty = difficulty;
      broadcastLobby(room);
    }
  });

  socket.on("start-game", () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || socket.id !== room.hostId || room.phase !== "lobby") return;
    if (room.players.size < 1) return;

    room.questionOrder = buildQuestionOrder(room.difficulty);
    room.currentQuestionIndex = -1;
    room.players.forEach(p => { p.score = 0; p.streak = 0; p.bestStreak = 0; p.correct = 0; });

    io.to(room.code).emit("game-starting", { difficulty: room.difficulty, totalQuestions: room.questionOrder.length });
    setTimeout(() => sendQuestion(room), 1500);
  });

  socket.on("submit-answer", ({ selected, timeLeft }) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.phase !== "question") return;
    const player = room.players.get(socket.id);
    if (!player || player.answeredThisRound !== null) return;

    player.answeredThisRound = { selected, timeLeft: Math.max(0, timeLeft) };
    socket.emit("answer-locked");

    if (allPlayersAnswered(room)) {
      clearInterval(room.questionTimer);
      const qIdx = room.questionOrder[room.currentQuestionIndex];
      const q = QUESTIONS[room.difficulty][qIdx];
      revealAnswer(room, qIdx, q);
    }
  });

  socket.on("play-again", () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || socket.id !== room.hostId) return;
    room.phase = "lobby";
    broadcastLobby(room);
  });

  socket.on("leave-room", () => handleLeave(socket));
  socket.on("disconnect", () => handleLeave(socket));

  function handleLeave(sock) {
    const code = sock.data.roomCode;
    if (!code) return;
    const room = rooms.get(code);
    if (!room) return;

    room.players.delete(sock.id);

    if (room.players.size === 0) {
      clearInterval(room.questionTimer);
      rooms.delete(code);
      return;
    }
    if (sock.id === room.hostId) {
      room.hostId = room.players.keys().next().value; // promote next player to host
    }
    if (room.phase === "lobby") {
      broadcastLobby(room);
    } else {
      io.to(room.code).emit("player-left", { players: publicPlayerList(room), hostId: room.hostId });
      if (allPlayersAnswered(room)) {
        clearInterval(room.questionTimer);
        const qIdx = room.questionOrder[room.currentQuestionIndex];
        const q = QUESTIONS[room.difficulty][qIdx];
        revealAnswer(room, qIdx, q);
      }
    }
  }
});

app.get("/", (req, res) => {
  res.send("Nova Quiz backend is running. Connect via Socket.IO from the game client.");
});

server.listen(PORT, () => {
  console.log(`🤖 Nova Quiz backend listening on port ${PORT}`);
});
