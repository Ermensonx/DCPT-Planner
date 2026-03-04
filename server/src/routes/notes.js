const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/notes.json');

// Initialize notes file if it doesn't exist
const initNotesFile = () => {
    if (!fs.existsSync(dataPath)) {
        fs.writeFileSync(dataPath, JSON.stringify({ notes: [] }, null, 2));
    }
};

const readNotes = () => {
    initNotesFile();
    const data = fs.readFileSync(dataPath, 'utf-8');
    return JSON.parse(data);
};

const writeNotes = (data) => {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// GET all notes
router.get('/', (req, res) => {
    try {
        const data = readNotes();
        const { search, tag } = req.query;

        let notes = data.notes;

        // Search by title or content
        if (search) {
            const searchLower = search.toLowerCase();
            notes = notes.filter(n =>
                n.title.toLowerCase().includes(searchLower) ||
                n.content.toLowerCase().includes(searchLower)
            );
        }

        // Filter by tag
        if (tag) {
            notes = notes.filter(n => n.tags && n.tags.includes(tag));
        }

        // Sort by updatedAt (most recent first)
        notes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

        res.json(notes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET single note
router.get('/:id', (req, res) => {
    try {
        const data = readNotes();
        const note = data.notes.find(n => n.id === req.params.id);

        if (!note) {
            return res.status(404).json({ error: 'Note not found' });
        }

        res.json(note);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST create note
router.post('/', (req, res) => {
    try {
        const data = readNotes();
        const newNote = {
            id: `note_${Date.now()}`,
            title: req.body.title || 'Nova Nota',
            content: req.body.content || '',
            tags: req.body.tags || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        data.notes.push(newNote);
        writeNotes(data);

        res.status(201).json(newNote);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT update note
router.put('/:id', (req, res) => {
    try {
        const data = readNotes();
        const index = data.notes.findIndex(n => n.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({ error: 'Note not found' });
        }

        data.notes[index] = {
            ...data.notes[index],
            ...req.body,
            updatedAt: new Date().toISOString()
        };

        writeNotes(data);
        res.json(data.notes[index]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE note
router.delete('/:id', (req, res) => {
    try {
        const data = readNotes();
        const index = data.notes.findIndex(n => n.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({ error: 'Note not found' });
        }

        data.notes.splice(index, 1);
        writeNotes(data);

        res.json({ message: 'Note deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET all unique tags
router.get('/meta/tags', (req, res) => {
    try {
        const data = readNotes();
        const allTags = new Set();

        data.notes.forEach(note => {
            if (note.tags) {
                note.tags.forEach(tag => allTags.add(tag));
            }
        });

        res.json(Array.from(allTags));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
