const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/tasks.json');

// Initialize tasks file if it doesn't exist
const initTasksFile = () => {
    if (!fs.existsSync(dataPath)) {
        fs.writeFileSync(dataPath, JSON.stringify({ tasks: [] }, null, 2));
    }
};

const readTasks = () => {
    initTasksFile();
    const data = fs.readFileSync(dataPath, 'utf-8');
    return JSON.parse(data);
};

const writeTasks = (data) => {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// GET all tasks
router.get('/', (req, res) => {
    try {
        const data = readTasks();
        const { status, week, type } = req.query;

        let tasks = data.tasks;

        if (status) {
            tasks = tasks.filter(t => t.status === status);
        }
        if (week) {
            tasks = tasks.filter(t => t.week === parseInt(week));
        }
        if (type) {
            tasks = tasks.filter(t => t.type === type);
        }

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET single task
router.get('/:id', (req, res) => {
    try {
        const data = readTasks();
        const task = data.tasks.find(t => t.id === req.params.id);

        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST create task
router.post('/', (req, res) => {
    try {
        const data = readTasks();
        const newTask = {
            id: `task_${Date.now()}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            status: 'backlog',
            priority: 'medium',
            ...req.body
        };

        data.tasks.push(newTask);
        writeTasks(data);

        res.status(201).json(newTask);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT update task
router.put('/:id', (req, res) => {
    try {
        const data = readTasks();
        const index = data.tasks.findIndex(t => t.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({ error: 'Task not found' });
        }

        data.tasks[index] = {
            ...data.tasks[index],
            ...req.body,
            updatedAt: new Date().toISOString()
        };

        writeTasks(data);
        res.json(data.tasks[index]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE task
router.delete('/:id', (req, res) => {
    try {
        const data = readTasks();
        const index = data.tasks.findIndex(t => t.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({ error: 'Task not found' });
        }

        data.tasks.splice(index, 1);
        writeTasks(data);

        res.json({ message: 'Task deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PATCH update task status (for drag & drop)
router.patch('/:id/status', (req, res) => {
    try {
        const data = readTasks();
        const index = data.tasks.findIndex(t => t.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({ error: 'Task not found' });
        }

        data.tasks[index].status = req.body.status;
        data.tasks[index].updatedAt = new Date().toISOString();

        writeTasks(data);
        res.json(data.tasks[index]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
