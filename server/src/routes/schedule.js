const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const scheduleData = require('../data/schedule.json');

const progressPath = path.join(__dirname, '../data/progress.json');

// Initialize progress file
const initProgressFile = () => {
    if (!fs.existsSync(progressPath)) {
        const initialProgress = {
            weeks: {},
            days: {},
            labsCompleted: 0,
            lastUpdated: new Date().toISOString()
        };
        fs.writeFileSync(progressPath, JSON.stringify(initialProgress, null, 2));
    }
};

const readProgress = () => {
    initProgressFile();
    const data = fs.readFileSync(progressPath, 'utf-8');
    return JSON.parse(data);
};

const writeProgress = (data) => {
    data.lastUpdated = new Date().toISOString();
    fs.writeFileSync(progressPath, JSON.stringify(data, null, 2));
};

// GET full schedule
router.get('/', (req, res) => {
    try {
        res.json(scheduleData);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET specific week
router.get('/week/:weekId', (req, res) => {
    try {
        const week = scheduleData.weeks.find(w => w.id === parseInt(req.params.weekId));

        if (!week) {
            return res.status(404).json({ error: 'Week not found' });
        }

        res.json(week);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET daily routine
router.get('/routine', (req, res) => {
    try {
        res.json(scheduleData.dailyRoutine);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET lab goals
router.get('/goals', (req, res) => {
    try {
        res.json(scheduleData.labGoals);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET philosophy/principles
router.get('/philosophy', (req, res) => {
    try {
        res.json(scheduleData.philosophy);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET progress
router.get('/progress', (req, res) => {
    try {
        const progress = readProgress();
        res.json(progress);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST update day completion
router.post('/progress/day', (req, res) => {
    try {
        const { weekId, dayIndex, completed, labCompleted } = req.body;
        const progress = readProgress();

        const dayKey = `${weekId}_${dayIndex}`;
        progress.days[dayKey] = {
            completed,
            labCompleted: labCompleted || false,
            completedAt: completed ? new Date().toISOString() : null
        };

        // Recalculate labs completed
        progress.labsCompleted = Object.values(progress.days).filter(d => d.labCompleted).length;

        writeProgress(progress);
        res.json(progress);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET current week (based on date)
router.get('/current', (req, res) => {
    try {
        const today = new Date();
        const day = today.getDate();
        const month = today.getMonth() + 1; // January = 1

        let currentWeek = 1;

        if (month === 1) {
            if (day >= 1 && day <= 7) currentWeek = 1;
            else if (day >= 8 && day <= 14) currentWeek = 2;
            else if (day >= 15 && day <= 21) currentWeek = 3;
            else if (day >= 22 && day <= 28) currentWeek = 4;
            else currentWeek = 5;
        } else if (month === 2 && day <= 2) {
            currentWeek = 5;
        }

        const week = scheduleData.weeks.find(w => w.id === currentWeek);

        // Get today's activities
        const dayOfWeek = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][today.getDay()];
        const todaySchedule = week?.days.find(d => d.dayOfWeek === dayOfWeek);

        res.json({
            week,
            today: todaySchedule,
            dayOfWeek,
            date: today.toISOString().split('T')[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
