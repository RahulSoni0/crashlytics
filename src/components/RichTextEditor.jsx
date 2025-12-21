import { useState, useEffect, useRef } from 'react'
import MDEditor from '@uiw/react-md-editor'
import '@uiw/react-md-editor/markdown-editor.css'

export default function RichTextEditor({ content, onChange }) {
  const [value, setValue] = useState('')
  const [preview, setPreview] = useState('live')
  const editorRef = useRef(null)

  useEffect(() => {
    if (typeof content === 'string') {
      setValue(content)
    } else if (content && typeof content === 'object') {
      setValue(convertJSONToMarkdown(content))
    } else {
      setValue('')
    }
  }, [content])

  // Aggressive fix: Force text color every time value changes or editor renders
  useEffect(() => {
    const forceTextColor = () => {
      // Find all textareas in the editor
      const textareas = document.querySelectorAll('.w-md-editor-text textarea, textarea.w-md-editor-text-input, .w-md-editor textarea')
      textareas.forEach(textarea => {
        // Use setProperty with important flag
        textarea.style.setProperty('color', '#1f2937', 'important')
        textarea.style.setProperty('background-color', 'white', 'important')
        textarea.style.setProperty('caret-color', '#1f2937', 'important')
        textarea.style.setProperty('-webkit-text-fill-color', '#1f2937', 'important')
      })
      
      // Also target the container
      const containers = document.querySelectorAll('.w-md-editor-text, .w-md-editor-text-input')
      containers.forEach(el => {
        el.style.setProperty('color', '#1f2937', 'important')
        el.style.setProperty('background-color', 'white', 'important')
      })
    }

    // Run immediately
    forceTextColor()

    // Use MutationObserver to watch for DOM changes
    const observer = new MutationObserver(() => {
      forceTextColor()
    })

    // Observe the entire document for textarea additions
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class']
    })

    // Also use intervals as backup
    const interval = setInterval(forceTextColor, 100)

    return () => {
      observer.disconnect()
      clearInterval(interval)
    }
  }, [value, preview])

  const convertJSONToMarkdown = (json) => {
    if (!json || !json.content) return ''
    
    let markdown = ''
    
    const extractText = (nodes) => {
      if (!nodes) return ''
      return nodes.map(node => {
        if (node.type === 'text') {
          let text = node.text || ''
          if (node.marks) {
            node.marks.forEach(mark => {
              if (mark.type === 'bold') text = '**' + text + '**'
              if (mark.type === 'italic') text = '*' + text + '*'
              if (mark.type === 'code') text = '`' + text + '`'
            })
          }
          return text
        }
        if (node.content) return extractText(node.content)
        return ''
      }).join('')
    }
    
    json.content.forEach((node) => {
      switch (node.type) {
        case 'heading':
          const level = node.attrs?.level || 1
          const headingText = extractText(node.content || [])
          if (headingText.trim()) {
            markdown += '#'.repeat(level) + ' ' + headingText + '\n\n'
          }
          break
        case 'paragraph':
          const paraText = extractText(node.content || [])
          if (paraText.trim()) {
            markdown += paraText + '\n\n'
          }
          break
        case 'codeBlock':
          const codeText = extractText(node.content || [])
          const language = node.attrs?.language || ''
          markdown += '```' + language + '\n' + codeText + '\n```\n\n'
          break
        case 'blockquote':
          const quoteText = extractText(node.content || [])
          if (quoteText.trim()) {
            markdown += '> ' + quoteText.replace(/\n/g, ' ') + '\n\n'
          }
          break
        case 'bulletList':
          node.content?.forEach(item => {
            if (item.type === 'listItem') {
              const itemText = extractText(item.content || [])
              if (itemText.trim()) {
                markdown += '- ' + itemText.replace(/\n/g, ' ') + '\n'
              }
            }
          })
          markdown += '\n'
          break
        case 'orderedList':
          node.content?.forEach((item, index) => {
            if (item.type === 'listItem') {
              const itemText = extractText(item.content || [])
              if (itemText.trim()) {
                markdown += (index + 1) + '. ' + itemText.replace(/\n/g, ' ') + '\n'
              }
            }
          })
          markdown += '\n'
          break
        case 'image':
          const src = node.attrs?.src || ''
          const alt = node.attrs?.alt || ''
          markdown += '![' + alt + '](' + src + ')\n\n'
          break
      }
    })
    
    return markdown.trim()
  }

  const handleChange = (val) => {
    const newValue = val || ''
    setValue(newValue)
    
    if (onChange) {
      onChange(newValue)
    }
  }

  return (
    <div className="w-full" data-color-mode="light" ref={editorRef}>
      {/* Preview Toggle Buttons */}
      <div className="mb-2 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setPreview('edit')}
          className={`px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg transition ${
            preview === 'edit' 
              ? 'bg-gray-900 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          ✏️ Edit
        </button>
        <button
          type="button"
          onClick={() => setPreview('live')}
          className={`px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg transition ${
            preview === 'live' 
              ? 'bg-gray-900 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          👁️ Live Preview
        </button>
        <button
          type="button"
          onClick={() => setPreview('preview')}
          className={`px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg transition ${
            preview === 'preview' 
              ? 'bg-gray-900 text-white' 
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          📄 Preview Only
        </button>
      </div>

      <MDEditor
        value={value}
        onChange={handleChange}
        preview={preview}
        hideToolbar={false}
        visibleDragBar={false}
        height={500}
        data-color-mode="light"
      />

      {/* Ultra-aggressive inline styles with maximum specificity */}
      <style>{`
        /* Target every possible textarea selector */
        .w-md-editor-text textarea,
        .w-md-editor-text textarea[type="text"],
        textarea.w-md-editor-text-input,
        .w-md-editor textarea,
        .w-md-editor-text textarea.w-md-editor-text-input,
        div.w-md-editor-text textarea {
          color: #1f2937 !important;
          background-color: white !important;
          caret-color: #1f2937 !important;
          -webkit-text-fill-color: #1f2937 !important;
        }
        
        /* Target the container */
        .w-md-editor-text,
        .w-md-editor-text-input,
        div.w-md-editor-text {
          color: #1f2937 !important;
          background-color: white !important;
        }
        
        /* Override any child elements */
        .w-md-editor-text *:not(pre):not(code):not(.token) {
          color: #1f2937 !important;
        }
        
        /* Placeholder */
        .w-md-editor-text textarea::placeholder {
          color: #9ca3af !important;
          -webkit-text-fill-color: #9ca3af !important;
        }
        
        /* Data attribute overrides */
        [data-color-mode="light"] .w-md-editor-text textarea,
        [data-color-mode="light"] .w-md-editor-text {
          color: #1f2937 !important;
          background-color: white !important;
        }
        
        /* Override library's dark mode if any */
        .w-md-editor[data-color-mode="dark"] .w-md-editor-text textarea {
          color: #1f2937 !important;
          background-color: white !important;
        }
      `}</style>
    </div>
  )
}