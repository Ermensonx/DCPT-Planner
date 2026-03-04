import { useEffect, useRef } from 'react'

function MarkdownEditor({
    content,
    onChange,
    onPasteImage,
    placeholder = "Escreva em Markdown...\n\n# Título\n## Subtítulo\n**negrito** *itálico*\n\n- Lista\n- Itens\n\n```code```"
}) {
    const textareaRef = useRef(null)

    // Handle paste event for images
    useEffect(() => {
        const textarea = textareaRef.current
        if (!textarea) return

        const handlePaste = async (e) => {
            const items = e.clipboardData?.items
            if (!items) return

            for (const item of items) {
                if (item.type.startsWith('image/')) {
                    e.preventDefault()

                    const file = item.getAsFile()
                    if (!file) continue

                    // Convert to base64
                    const reader = new FileReader()
                    reader.onload = (event) => {
                        const base64 = event.target.result
                        const cursorPos = textarea.selectionStart
                        const textBefore = content.substring(0, cursorPos)
                        const textAfter = content.substring(cursorPos)

                        // Insert markdown image
                        const imageMarkdown = `\n![image](${base64})\n`
                        const newContent = textBefore + imageMarkdown + textAfter

                        onChange(newContent)

                        if (onPasteImage) {
                            onPasteImage(base64)
                        }

                        // Move cursor after image
                        setTimeout(() => {
                            const newPos = cursorPos + imageMarkdown.length
                            textarea.setSelectionRange(newPos, newPos)
                            textarea.focus()
                        }, 0)
                    }
                    reader.readAsDataURL(file)
                    break
                }
            }
        }

        textarea.addEventListener('paste', handlePaste)
        return () => textarea.removeEventListener('paste', handlePaste)
    }, [content, onChange, onPasteImage])

    // Insert text at cursor
    const insertAtCursor = (before, after = '') => {
        const textarea = textareaRef.current
        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const selected = content.substring(start, end)

        const newContent =
            content.substring(0, start) +
            before + selected + after +
            content.substring(end)

        onChange(newContent)

        // Restore cursor position
        setTimeout(() => {
            const newPos = start + before.length + selected.length + after.length
            textarea.setSelectionRange(newPos, newPos)
            textarea.focus()
        }, 0)
    }

    // Toolbar actions
    const toolbarActions = [
        { icon: '𝐁', title: 'Negrito (Ctrl+B)', action: () => insertAtCursor('**', '**') },
        { icon: '𝐼', title: 'Itálico (Ctrl+I)', action: () => insertAtCursor('*', '*') },
        { icon: '𝚃', title: 'Código inline', action: () => insertAtCursor('`', '`') },
        { icon: '≡', title: 'Lista', action: () => insertAtCursor('\n- ') },
        { icon: '⬓', title: 'Checkbox', action: () => insertAtCursor('\n- [ ] ') },
        { icon: '#', title: 'Título', action: () => insertAtCursor('\n## ') },
        { icon: '🔗', title: 'Link', action: () => insertAtCursor('[', '](url)') },
        { icon: '📷', title: 'Imagem (ou Ctrl+V)', action: () => insertAtCursor('![alt](', ')') },
        { icon: '```', title: 'Bloco de código', action: () => insertAtCursor('\n```\n', '\n```\n') },
        { icon: '|', title: 'Tabela', action: () => insertAtCursor('\n| Col1 | Col2 |\n|------|------|\n| ', ' | |\n') },
        { icon: '―', title: 'Linha horizontal', action: () => insertAtCursor('\n---\n') },
        { icon: '❝', title: 'Citação', action: () => insertAtCursor('\n> ') },
    ]

    // Handle keyboard shortcuts
    const handleKeyDown = (e) => {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key.toLowerCase()) {
                case 'b':
                    e.preventDefault()
                    insertAtCursor('**', '**')
                    break
                case 'i':
                    e.preventDefault()
                    insertAtCursor('*', '*')
                    break
                case 'k':
                    e.preventDefault()
                    insertAtCursor('[', '](url)')
                    break
            }
        }

        // Tab for indentation
        if (e.key === 'Tab') {
            e.preventDefault()
            insertAtCursor('  ')
        }
    }

    return (
        <div className="markdown-editor">
            {/* Toolbar */}
            <div className="markdown-toolbar">
                {toolbarActions.map((action, i) => (
                    <button
                        key={i}
                        className="toolbar-btn"
                        onClick={action.action}
                        title={action.title}
                        type="button"
                    >
                        {action.icon}
                    </button>
                ))}
                <div style={{
                    marginLeft: 'auto',
                    fontSize: '0.7rem',
                    color: 'var(--gray-500)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-xs)'
                }}>
                    <span>📋 Ctrl+V cola imagens</span>
                </div>
            </div>

            {/* Editor */}
            <textarea
                ref={textareaRef}
                className="markdown-textarea"
                value={content}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                spellCheck={false}
            />
        </div>
    )
}

export default MarkdownEditor
