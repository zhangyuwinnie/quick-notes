import '@mdxeditor/editor/style.css'
import './App.css'
import { useState, useRef, useEffect } from 'react'
import {
  MDXEditor,
  UndoRedo,
  listsPlugin,
  ListsToggle,
  BoldItalicUnderlineToggles,
  toolbarPlugin,
  BlockTypeSelect,
  headingsPlugin,
} from '@mdxeditor/editor'

function App() {
  const defaultMarkdown = `# Today's Tasks

- [ ] Add your first todo item
- [ ] Edit this list as needed
- [x] Set up your todo app

Start typing to add more tasks!`

  // Initialize state with default values - will be updated in useEffect
  const [currentMarkdown, setCurrentMarkdown] = useState(defaultMarkdown)
  const [lastSavedMarkdown, setLastSavedMarkdown] = useState(defaultMarkdown)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [showVersionHistory, setShowVersionHistory] = useState(false)
  const [savedVersions, setSavedVersions] = useState([])
  const [selectedVersions, setSelectedVersions] = useState([])
  const [editorKey, setEditorKey] = useState(0)
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [generatedSummary, setGeneratedSummary] = useState('')
  const [showApiKeyInput, setShowApiKeyInput] = useState(false)
  const [retryStatus, setRetryStatus] = useState('')
  const editorRef = useRef(null)

  // Load saved versions and latest content on component mount
  useEffect(() => {
    const versions = JSON.parse(localStorage.getItem('todoVersions') || '[]')
    setSavedVersions(versions)

    // If there are saved versions, load the latest one
    if (versions.length > 0) {
      const latestVersion = versions[0] // First item is the most recent
      setCurrentMarkdown(latestVersion.content)
      setLastSavedMarkdown(latestVersion.content)
      setHasUnsavedChanges(false)
      setEditorKey(prev => prev + 1) // Force editor re-render with new content
    }
  }, [])

  // Save function
  const handleSave = () => {
    const now = new Date()
    const version = {
      id: crypto.randomUUID(),
      timestamp: now.toISOString(),
      content: currentMarkdown,
      title: `Saved on ${now.toLocaleDateString()} at ${now.toLocaleTimeString()}`
    }

    // Get existing versions from localStorage
    const existingVersions = JSON.parse(localStorage.getItem('todoVersions') || '[]')

    // Add new version and keep only last 50
    const updatedVersions = [version, ...existingVersions].slice(0, 50)

    // Save to localStorage
    localStorage.setItem('todoVersions', JSON.stringify(updatedVersions))

    // Update state
    setLastSavedMarkdown(currentMarkdown)
    setHasUnsavedChanges(false)
    setSavedVersions(updatedVersions)

    console.log('Saved version:', version)
  }

  // Handle markdown changes
  const handleMarkdownChange = (markdown) => {
    console.log('markdown', markdown)
    setCurrentMarkdown(markdown)
    setHasUnsavedChanges(markdown !== lastSavedMarkdown)
  }

  // Load a saved version
  const loadVersion = (version) => {
    setCurrentMarkdown(version.content)
    setLastSavedMarkdown(version.content)
    setHasUnsavedChanges(false)
    setShowVersionHistory(false)
    setEditorKey(prev => prev + 1) // Force editor re-render
  }

  // Toggle version selection for diff
  const toggleVersionSelection = (version) => {
    setSelectedVersions(prev => {
      if (prev.find(v => v.id === version.id)) {
        return prev.filter(v => v.id !== version.id)
      } else if (prev.length < 2) {
        return [...prev, version]
      } else {
        return [prev[1], version] // Replace oldest selection
      }
    })
  }

  // Simple diff function
  const generateDiff = (text1, text2) => {
    const lines1 = text1.split('\n')
    const lines2 = text2.split('\n')
    const maxLines = Math.max(lines1.length, lines2.length)
    const diff = []

    for (let i = 0; i < maxLines; i++) {
      const line1 = lines1[i] || ''
      const line2 = lines2[i] || ''

      if (line1 !== line2) {
        if (line1 && line2) {
          diff.push({ type: 'changed', old: line1, new: line2, lineNum: i + 1 })
        } else if (line1) {
          diff.push({ type: 'removed', content: line1, lineNum: i + 1 })
        } else {
          diff.push({ type: 'added', content: line2, lineNum: i + 1 })
        }
      }
    }
    return diff
  }

  // Clear all version history
  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all version history? This action cannot be undone.')) {
      localStorage.removeItem('todoVersions')
      setSavedVersions([])
      setSelectedVersions([])
    }
  }

  // Retry function with exponential backoff
  const retryWithBackoff = async (fn, maxRetries = 3) => {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn()
      } catch (error) {
        if (error.message.includes('429') && i < maxRetries - 1) {
          const delay = Math.pow(2, i) * 1000 // 1s, 2s, 4s
          setRetryStatus(`Rate limited. Retrying in ${delay/1000}s... (${i + 1}/${maxRetries})`)
          console.log(`Rate limited. Retrying in ${delay}ms...`)
          await new Promise(resolve => setTimeout(resolve, delay))
          continue
        }
        throw error
      }
    }
  }

  // Together AI API call for changelog summary
  const generateSummary = async (oldContent, newContent) => {
    const apiKey = localStorage.getItem('together_api_key')
    if (!apiKey) {
      alert('Please set your Together AI API key first. You can add it in the settings.')
      return null
    }

    try {
      const prompt = `Analyze this todo list changelog and create a detailed standup meeting summary. Focus on specific tasks and projects:

OLD VERSION:
${oldContent}

NEW VERSION:
${newContent}

Create a standup summary with these sections:

🎯 **COMPLETED THIS PERIOD:**
- List each completed task with its project context
- Include sub-tasks and specific deliverables
- Format: "Project: Specific task completed"
- Example: "Stargate: Completed ML model training run and performance evaluation"

🚀 **NEW TASKS TAKEN ON:**
- List new tasks added to backlog
- Group by project if identifiable
- Include priority indicators if present

⏳ **IN PROGRESS:**
- Tasks that remain incomplete but show activity
- Tasks moved between different stages

🔄 **BLOCKERS/CHANGES:**
- Any tasks that were removed or significantly modified
- Dependencies or issues noted

Format this as a professional standup update that I can share with my team. Be specific about deliverables and project names. If you can identify project names from the content, group tasks accordingly.`

      const makeRequest = async () => {
        const response = await fetch('https://api.together.xyz/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo',
            messages: [
              {
                role: 'system',
                content: 'You are a professional standup meeting assistant. You analyze todo list changes and create detailed work summaries for team updates. Focus on specific deliverables, project names, and actionable progress that team members need to know about.'
              },
              {
                role: 'user',
                content: prompt
              }
            ],
            max_tokens: 500,
            temperature: 0.7
          })
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          console.log('Together AI Error Response:', errorData)
          
          if (response.status === 429) {
            throw new Error(`429: Rate limit exceeded. ${errorData.error?.message || 'Please wait before trying again.'}`)
          } else if (response.status === 401) {
            throw new Error('401: Invalid API key. Please check your Together AI API key.')
          } else if (response.status === 400) {
            throw new Error(`400: Bad request. ${errorData.error?.message || 'Please check your input.'}`)
          } else if (response.status === 402) {
            throw new Error('402: Insufficient credits. Please check your Together AI account billing.')
          } else {
            throw new Error(`${response.status}: ${errorData.error?.message || response.statusText}`)
          }
        }

        return response.json()
      }

      const data = await retryWithBackoff(makeRequest)
      return data.choices[0].message.content.trim()
    } catch (error) {
      console.error('Error generating summary:', error)
      
      if (error.message.includes('429')) {
        alert('⏱️ Rate limit exceeded! Please wait a moment and try again.')
      } else if (error.message.includes('401')) {
        alert('🔑 Invalid API key. Please check your Together AI API key in settings.')
      } else if (error.message.includes('402')) {
        alert('💳 Insufficient credits. Please check your Together AI account billing.')
      } else {
        alert(`❌ Failed to generate summary: ${error.message}`)
      }
      
      return null
    }
  }

  // Parse markdown to extract tasks
  const extractTasks = (content) => {
    const lines = content.split('\n')
    const tasks = {
      completed: [],
      incomplete: [],
      content: []
    }

    lines.forEach((line, index) => {
      const trimmed = line.trim()
      if (trimmed.match(/^-\s*\[x\]/i)) {
        tasks.completed.push({ line: trimmed, index })
      } else if (trimmed.match(/^-\s*\[\s*\]/)) {
        tasks.incomplete.push({ line: trimmed, index })
      } else if (trimmed.length > 0) {
        tasks.content.push({ line: trimmed, index })
      }
    })

    return tasks
  }

  // Handle summary generation for selected versions
  const handleGenerateSummary = async () => {
    if (selectedVersions.length !== 2) {
      alert('Please select exactly 2 versions to compare.')
      return
    }

    setSummaryLoading(true)
    setGeneratedSummary('')
    setRetryStatus('')

    const [version1, version2] = selectedVersions
    const summary = await generateSummary(version1.content, version2.content)

    if (summary) {
      setGeneratedSummary(summary)
    }

    setSummaryLoading(false)
    setRetryStatus('')
  }

  // Save API key to localStorage
  const saveApiKey = (key) => {
    localStorage.setItem('together_api_key', key)
    setShowApiKeyInput(false)
  }

  // Check if API key exists
  const hasApiKey = () => {
    return !!localStorage.getItem('together_api_key')
  }

  return (
    <div className="app-container">
      <div className="todo-editor-box">
        <div className="header-section">
          <h1 className="todo-title">My Tasks List</h1>
          <div className="save-section">
            {hasUnsavedChanges && <span className="unsaved-indicator">Unsaved changes</span>}
            <button className="save-button" onClick={handleSave}>
              Save
            </button>
            <button className="history-button" onClick={() => setShowVersionHistory(true)}>
              History ({savedVersions.length})
            </button>
            <button className="settings-button" onClick={() => setShowApiKeyInput(true)}>
              ⚙️
            </button>
          </div>
        </div>
        <MDXEditor
          key={editorKey}
          ref={editorRef}
          markdown={currentMarkdown}
          onChange={handleMarkdownChange}
          plugins={[
            headingsPlugin(),
            listsPlugin(),
            toolbarPlugin({
              toolbarClassName: 'my-classname',
              toolbarContents: () => (
                <>
                  <BlockTypeSelect />
                  <UndoRedo />
                  <BoldItalicUnderlineToggles />
                  <ListsToggle />
                </>
              )
            })
          ]}
        />

        {/* Version History Modal */}
        {showVersionHistory && (
          <div className="modal-overlay" onClick={() => setShowVersionHistory(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Version History</h2>
                <div className="modal-header-actions">
                  {savedVersions.length > 0 && (
                    <button className="clear-history-button" onClick={clearHistory}>
                      Clear All History
                    </button>
                  )}
                  <button className="close-button" onClick={() => setShowVersionHistory(false)}>×</button>
                </div>
              </div>

              <div className="modal-body">
                {selectedVersions.length === 2 && (
                  <div className="diff-section">
                    <h3>Comparing Versions</h3>
                    <div className="diff-info">
                      <span>From: {selectedVersions[0].title}</span>
                      <span>To: {selectedVersions[1].title}</span>
                    </div>
                    <div className="diff-content">
                      {generateDiff(selectedVersions[0].content, selectedVersions[1].content).map((change, idx) => (
                        <div key={idx} className={`diff-line diff-${change.type}`}>
                          <span className="line-num">Line {change.lineNum}:</span>
                          {change.type === 'changed' ? (
                            <>
                              <div className="diff-removed">- {change.old}</div>
                              <div className="diff-added">+ {change.new}</div>
                            </>
                          ) : (
                            <div className={`diff-${change.type}`}>
                              {change.type === 'added' ? '+ ' : '- '}{change.content}
                            </div>
                          )}
                        </div>
                      ))}
                      {generateDiff(selectedVersions[0].content, selectedVersions[1].content).length === 0 && (
                        <p>No differences found between these versions.</p>
                      )}
                    </div>
                    <div className="diff-actions">
                      <button className="clear-selection-button" onClick={() => setSelectedVersions([])}>
                        Clear Selection
                      </button>
                      <button
                        className="generate-summary-button"
                        onClick={handleGenerateSummary}
                        disabled={summaryLoading || !hasApiKey()}
                      >
                        {summaryLoading ? (retryStatus || 'Generating...') : '🤖 AI Summary'}
                      </button>
                    </div>

                    {generatedSummary && (
                      <div className="ai-summary">
                        <h4>🤖 AI Analysis</h4>
                        <div className="summary-content">
                          {generatedSummary.split('\n').map((line, idx) => (
                            <p key={idx}>{line}</p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="versions-list">
                  <h3>Saved Versions {selectedVersions.length > 0 && `(Select ${2 - selectedVersions.length} more to compare)`}</h3>
                  {savedVersions.length === 0 ? (
                    <p>No saved versions yet. Save your work to see version history.</p>
                  ) : (
                    savedVersions.map((version) => (
                      <div
                        key={version.id}
                        className={`version-item ${selectedVersions.find(v => v.id === version.id) ? 'selected' : ''}`}
                      >
                        <div className="version-info">
                          <h4>{version.title}</h4>
                          <p className="version-timestamp">{new Date(version.timestamp).toLocaleString()}</p>
                          <p className="version-preview">{version.content.substring(0, 100)}...</p>
                        </div>
                        <div className="version-actions">
                          <button className="load-button" onClick={() => loadVersion(version)}>
                            Load
                          </button>
                          <button
                            className={`select-button ${selectedVersions.find(v => v.id === version.id) ? 'selected' : ''}`}
                            onClick={() => toggleVersionSelection(version)}
                          >
                            {selectedVersions.find(v => v.id === version.id) ? 'Deselect' : 'Select'}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* API Key Input Modal */}
        {showApiKeyInput && (
          <div className="modal-overlay" onClick={() => setShowApiKeyInput(false)}>
            <div className="api-key-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Together AI Configuration</h2>
                <button className="close-button" onClick={() => setShowApiKeyInput(false)}>×</button>
              </div>
              <div className="modal-body">
                <p>Enter your Together AI API key to enable AI-powered changelog summaries:</p>
                <input
                  type="password"
                  placeholder="Enter your Together AI API key..."
                  className="api-key-input"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      saveApiKey(e.target.value)
                    }
                  }}
                />
                <div className="api-key-actions">
                  <button
                    className="save-api-key-button"
                    onClick={(e) => {
                      const input = e.target.parentElement.previousElementSibling
                      saveApiKey(input.value)
                    }}
                  >
                    Save API Key
                  </button>
                  {hasApiKey() && (
                    <button
                      className="remove-api-key-button"
                      onClick={() => {
                        localStorage.removeItem('together_api_key')
                        setShowApiKeyInput(false)
                      }}
                    >
                      Remove Key
                    </button>
                  )}
                </div>
                <p className="api-key-note">
                  Your API key is stored locally in your browser and never sent anywhere except directly to Together AI. Get a free API key at <a href="https://api.together.xyz" target="_blank" rel="noopener noreferrer">api.together.xyz</a>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
