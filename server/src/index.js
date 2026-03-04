const express = require('express');
const cors = require('cors');
const path = require('path');

// Import routes
const tasksRouter = require('./routes/tasks');
const pomodoroRouter = require('./routes/pomodoro');
const quotesRouter = require('./routes/quotes');
const scheduleRouter = require('./routes/schedule');
const notesRouter = require('./routes/notes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Increased limit for base64 images

// API Routes
app.use('/api/tasks', tasksRouter);
app.use('/api/pomodoro', pomodoroRouter);
app.use('/api/quotes', quotesRouter);
app.use('/api/schedule', scheduleRouter);
app.use('/api/notes', notesRouter);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'DCPT Study Planner API' });
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../../client/dist')));
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../../client/dist/index.html'));
    });
}

app.listen(PORT, () => {
    console.log(`🚀 DCPT Study Planner API running on port ${PORT}`);
});

module.exports = app;
