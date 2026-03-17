const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// Realtime (Socket.IO)
const io = new Server(server, {
	cors: {
		origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
		methods: ['GET', 'POST', 'PUT', 'DELETE'],
	},
});

io.use((socket, next) => {
	const token = socket.handshake.auth?.token;
	if (!token) return next(new Error('Unauthorized'));

	try {
		const payload = jwt.verify(token, process.env.JWT_SECRET);
		socket.user = payload.user;
		return next();
	} catch {
		return next(new Error('Unauthorized'));
	}
});

io.on('connection', (socket) => {
	const userId = socket.user?.id;
	if (userId) {
		socket.join(`user:${userId}`);
	}
});

app.set('io', io);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
