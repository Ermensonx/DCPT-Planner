const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/pomodoro.json');

// Initialize pomodoro file if it doesn't exist
const initPomodoroFile = () => {
    if (!fs.existsSync(dataPath)) {
        fs.writeFileSync(dataPath, JSON.stringify({
            sessions: [],
            settings: {
                workDuration: 25,
                shortBreak: 5,
                longBreak: 15,
                sessionsBeforeLongBreak: 4
            }
        }, null, 2));
    }
};

const readPomodoro = () => {
    initPomodoroFile();
    const data = fs.readFileSync(dataPath, 'utf-8');
    return JSON.parse(data);
};

const writePomodoro = (data) => {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// GET all sessions
router.get('/sessions', (req, res) => {
    try {
        const data = readPomodoro();
        const { date, type } = req.query;

        let sessions = data.sessions;

        if (date) {
            sessions = sessions.filter(s => s.date === date);
        }
        if (type) {
            sessions = sessions.filter(s => s.type === type);
        }

        res.json(sessions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET stats
router.get('/stats', (req, res) => {
    try {
        const data = readPomodoro();
        const today = new Date().toISOString().split('T')[0];
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        const todaySessions = data.sessions.filter(s => s.date === today && s.type === 'work');
        const weekSessions = data.sessions.filter(s => s.date >= weekAgo && s.type === 'work');

        const stats = {
            today: {
                sessions: todaySessions.length,
                minutes: todaySessions.reduce((acc, s) => acc + s.duration, 0)
            },
            week: {
                sessions: weekSessions.length,
                minutes: weekSessions.reduce((acc, s) => acc + s.duration, 0)
            },
            total: {
                sessions: data.sessions.filter(s => s.type === 'work').length,
                minutes: data.sessions.filter(s => s.type === 'work').reduce((acc, s) => acc + s.duration, 0)
            }
        };

        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST create session
router.post('/sessions', (req, res) => {
    try {
        const data = readPomodoro();
        const newSession = {
            id: `pomo_${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            timestamp: new Date().toISOString(),
            type: 'work',
            duration: 25,
            completed: true,
            taskId: null,      // ID da task vinculada (opcional)
            taskTitle: null,   // Título da task para referência
            ...req.body
        };

        data.sessions.push(newSession);
        writePomodoro(data);

        res.status(201).json(newSession);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET stats by task
router.get('/stats-by-task/:taskId', (req, res) => {
    try {
        const data = readPomodoro();
        const taskSessions = data.sessions.filter(s => s.taskId === req.params.taskId && s.type === 'work');

        const stats = {
            taskId: req.params.taskId,
            totalSessions: taskSessions.length,
            totalMinutes: taskSessions.reduce((acc, s) => acc + s.duration, 0),
            sessions: taskSessions
        };

        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET settings
router.get('/settings', (req, res) => {
    try {
        const data = readPomodoro();
        res.json(data.settings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT update settings
router.put('/settings', (req, res) => {
    try {
        const data = readPomodoro();
        data.settings = { ...data.settings, ...req.body };
        writePomodoro(data);
        res.json(data.settings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
