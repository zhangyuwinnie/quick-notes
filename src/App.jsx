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
                    <button className="clear-selection-button" onClick={() => setSelectedVersions([])}>
                      Clear Selection
                    </button>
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
      </div>
    </div>
  )
}

export default App
