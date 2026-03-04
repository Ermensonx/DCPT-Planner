import { useState, useEffect, useCallback } from 'react'
import { useApp } from '../App'
import MarkdownEditor from '../components/Notes/MarkdownEditor'
import MarkdownPreview from '../components/Notes/MarkdownPreview'

function Notes() {
    const { API_URL } = useApp()

    const [notes, setNotes] = useState([])
    const [selectedNote, setSelectedNote] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [viewMode, setViewMode] = useState('split') // 'edit', 'preview', 'split'

    // Fetch notes
    const fetchNotes = useCallback(async () => {
        try {
            const res = await fetch(`${API_URL}/notes`)
            if (res.ok) {
                const data = await res.json()
                setNotes(data)
                // Select first note if none selected
                if (!selectedNote && data.length > 0) {
                    setSelectedNote(data[0])
                }
            }
        } catch (error) {
            console.error('Error fetching notes:', error)
        } finally {
            setLoading(false)
        }
    }, [API_URL, selectedNote])

    useEffect(() => {
        fetchNotes()
    }, [])

    // Create new note
    const createNote = async () => {
        try {
            const res = await fetch(`${API_URL}/notes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: 'Nova Nota',
                    content: '# Nova Nota\n\nComece a escrever...',
                    tags: []
                })
            })
            if (res.ok) {
                const newNote = await res.json()
                setNotes(prev => [newNote, ...prev])
                setSelectedNote(newNote)
            }
        } catch (error) {
            console.error('Error creating note:', error)
        }
    }

    // Update note (with debounce)
    const updateNote = useCallback(async (noteId, updates) => {
        setSaving(true)
        try {
            const res = await fetch(`${API_URL}/notes/${noteId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            })
            if (res.ok) {
                const updated = await res.json()
                setNotes(prev => prev.map(n => n.id === noteId ? updated : n))
                setSelectedNote(updated)
            }
        } catch (error) {
            console.error('Error updating note:', error)
        } finally {
            setSaving(false)
        }
    }, [API_URL])

    // Delete note
    const deleteNote = async (noteId) => {
        if (!window.confirm('Deletar esta nota permanentemente?')) return

        try {
            const res = await fetch(`${API_URL}/notes/${noteId}`, {
                method: 'DELETE'
            })
            if (res.ok) {
                const remainingNotes = notes.filter(n => n.id !== noteId)
                setNotes(remainingNotes)

                // Select another note if we deleted the current one
                if (selectedNote?.id === noteId) {
                    setSelectedNote(remainingNotes.length > 0 ? remainingNotes[0] : null)
                }
            }
        } catch (error) {
            console.error('Error deleting note:', error)
        }
    }

    // Debounced save
    const [saveTimeout, setSaveTimeout] = useState(null)

    const handleContentChange = (content) => {
        if (!selectedNote) return

        // Update local state immediately
        setSelectedNote(prev => ({ ...prev, content }))
        setNotes(prev => prev.map(n => n.id === selectedNote.id ? { ...n, content } : n))

        // Debounce API call
        if (saveTimeout) clearTimeout(saveTimeout)
        setSaveTimeout(setTimeout(() => {
            updateNote(selectedNote.id, { content })
        }, 1000))
    }

    const handleTitleChange = (e) => {
        const title = e.target.value
        if (!selectedNote) return

        setSelectedNote(prev => ({ ...prev, title }))
        setNotes(prev => prev.map(n => n.id === selectedNote.id ? { ...n, title } : n))

        if (saveTimeout) clearTimeout(saveTimeout)
        setSaveTimeout(setTimeout(() => {
            updateNote(selectedNote.id, { title })
        }, 1000))
    }

    // Filter notes
    const filteredNotes = notes.filter(note =>
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.content.toLowerCase().includes(searchTerm.toLowerCase())
    )

    // Format date
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    if (loading) {
        return (
            <div className="empty-state">
                <div className="empty-state-icon animate-pulse">📝</div>
                <div className="empty-state-title">Carregando notas...</div>
            </div>
        )
    }

    return (
        <div className="notes-container">
            {/* Notes Sidebar */}
            <div className="notes-sidebar">
                <div className="notes-sidebar-header">
                    <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--gold-400)' }}>
                        📝 Notas
                    </h3>
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={createNote}
                        style={{
                            padding: '6px 12px',
                            fontSize: '0.8rem',
                            background: 'var(--gold-500)',
                            color: 'var(--black)'
                        }}
                    >
                        + Nova
                    </button>
                </div>

                {/* Search */}
                <div style={{ padding: '0 var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
                    <input
                        type="text"
                        className="input"
                        placeholder="🔍 Buscar..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ fontSize: '0.85rem', padding: '8px 12px' }}
                    />
                </div>

                {/* Notes List */}
                <div className="notes-list">
                    {filteredNotes.length === 0 ? (
                        <div style={{
                            padding: 'var(--space-lg)',
                            textAlign: 'center',
                            color: 'var(--gray-500)'
                        }}>
                            {searchTerm ? 'Nenhuma nota encontrada' : 'Nenhuma nota ainda'}
                        </div>
                    ) : (
                        filteredNotes.map(note => (
                            <div
                                key={note.id}
                                className={`note-item ${selectedNote?.id === note.id ? 'active' : ''}`}
                                onClick={() => setSelectedNote(note)}
                            >
                                <div className="note-item-title">{note.title}</div>
                                <div className="note-item-meta">
                                    {formatDate(note.updatedAt)}
                                </div>
                                <div className="note-item-preview">
                                    {note.content.substring(0, 60).replace(/[#*`\[\]]/g, '')}...
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Main Editor */}
            <div className="notes-main">
                {selectedNote ? (
                    <>
                        {/* Note Header */}
                        <div className="notes-header">
                            <input
                                type="text"
                                className="note-title-input"
                                value={selectedNote.title}
                                onChange={handleTitleChange}
                                placeholder="Título da nota..."
                            />
                            <div style={{ display: 'flex', gap: 'var(--space-xs)', alignItems: 'center' }}>
                                {saving && (
                                    <span style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                                        💾 Salvando...
                                    </span>
                                )}

                                {/* View Mode Toggle */}
                                <div className="view-toggle">
                                    <button
                                        className={viewMode === 'edit' ? 'active' : ''}
                                        onClick={() => setViewMode('edit')}
                                        title="Só Editor"
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        className={viewMode === 'split' ? 'active' : ''}
                                        onClick={() => setViewMode('split')}
                                        title="Editor + Preview"
                                    >
                                        ⬓
                                    </button>
                                    <button
                                        className={viewMode === 'preview' ? 'active' : ''}
                                        onClick={() => setViewMode('preview')}
                                        title="Só Preview"
                                    >
                                        👁️
                                    </button>
                                </div>

                                <button
                                    className="btn btn-ghost"
                                    onClick={() => deleteNote(selectedNote.id)}
                                    style={{ color: 'var(--danger)', padding: '6px 10px' }}
                                    title="Deletar nota"
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>

                        {/* Editor/Preview Area */}
                        <div className={`notes-content ${viewMode}`}>
                            {(viewMode === 'edit' || viewMode === 'split') && (
                                <div className="notes-editor-pane">
                                    <MarkdownEditor
                                        content={selectedNote.content}
                                        onChange={handleContentChange}
                                    />
                                </div>
                            )}

                            {(viewMode === 'preview' || viewMode === 'split') && (
                                <div className="notes-preview-pane">
                                    <MarkdownPreview content={selectedNote.content} />
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="empty-state" style={{ height: '100%' }}>
                        <div className="empty-state-icon">📝</div>
                        <div className="empty-state-title">Selecione ou crie uma nota</div>
                        <button className="btn btn-primary" onClick={createNote}>
                            + Nova Nota
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Notes
