import { useMemo } from 'react'

// Simple Markdown to HTML renderer
function MarkdownPreview({ content }) {
    const html = useMemo(() => {
        if (!content) return ''

        let result = content

        // Escape HTML first (except for our own tags)
        result = result
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')

        // Code blocks (must be first to prevent other processing)
        result = result.replace(/```(\w*)\n([\s\S]*?)```/g, (match, lang, code) => {
            return `<pre class="code-block" data-lang="${lang}"><code>${code.trim()}</code></pre>`
        })

        // Inline code
        result = result.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')

        // Images (including base64)
        result = result.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, src) => {
            return `<img src="${src}" alt="${alt}" class="md-image" />`
        })

        // Links
        result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')

        // Headers
        result = result.replace(/^#### (.+)$/gm, '<h4>$1</h4>')
        result = result.replace(/^### (.+)$/gm, '<h3>$1</h3>')
        result = result.replace(/^## (.+)$/gm, '<h2>$1</h2>')
        result = result.replace(/^# (.+)$/gm, '<h1>$1</h1>')

        // Bold and italic
        result = result.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>')
        result = result.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        result = result.replace(/\*([^*]+)\*/g, '<em>$1</em>')
        result = result.replace(/___([^_]+)___/g, '<strong><em>$1</em></strong>')
        result = result.replace(/__([^_]+)__/g, '<strong>$1</strong>')
        result = result.replace(/_([^_]+)_/g, '<em>$1</em>')

        // Strikethrough
        result = result.replace(/~~([^~]+)~~/g, '<del>$1</del>')

        // Horizontal rule
        result = result.replace(/^---$/gm, '<hr />')
        result = result.replace(/^\*\*\*$/gm, '<hr />')

        // Blockquotes
        result = result.replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')

        // Checkboxes
        result = result.replace(/^- \[x\] (.+)$/gm, '<div class="checkbox checked">✅ $1</div>')
        result = result.replace(/^- \[ \] (.+)$/gm, '<div class="checkbox">⬜ $1</div>')

        // Unordered lists
        result = result.replace(/^- (.+)$/gm, '<li>$1</li>')
        result = result.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')

        // Ordered lists
        result = result.replace(/^\d+\. (.+)$/gm, '<li>$1</li>')

        // Tables
        result = result.replace(/^\|(.+)\|$/gm, (match, content) => {
            const cells = content.split('|').map(c => c.trim())
            if (cells.every(c => /^-+$/.test(c))) {
                return '' // Skip separator row
            }
            const cellTags = cells.map(c => `<td>${c}</td>`).join('')
            return `<tr>${cellTags}</tr>`
        })
        result = result.replace(/(<tr>.*<\/tr>\n?)+/g, '<table class="md-table">$&</table>')

        // Paragraphs (lines not already wrapped)
        result = result.replace(/^(?!<[a-z]|$)(.+)$/gm, '<p>$1</p>')

        // Clean up empty paragraphs
        result = result.replace(/<p><\/p>/g, '')
        result = result.replace(/<p>\s*<\/p>/g, '')

        return result
    }, [content])

    return (
        <div
            className="markdown-preview"
            dangerouslySetInnerHTML={{ __html: html }}
        />
    )
}

export default MarkdownPreview
