import '@mdxeditor/editor/style.css'
import './App.css'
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
  return (
    <div className="app-container">
      <div className="todo-editor-box">
        <h1 className="todo-title">My Tasks List</h1>
        <MDXEditor
          markdown="# Today's Tasks

- [ ] Add your first todo item
- [ ] Edit this list as needed
- [x] Set up your todo app

Start typing to add more tasks!"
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
      </div>
    </div>
  )
}

export default App
