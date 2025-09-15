# TaskFlow - AI-Powered Todo App

A modern, intelligent todo list application built with React and MDX Editor, featuring AI-powered changelog analysis for professional standup meetings.

## ✨ Features

### 📝 **Rich Markdown Editor**
- Built with [@mdxeditor/editor](https://mdxeditor.dev/) for powerful markdown editing
- Real-time preview and formatting
- Checkbox support for todo items
- Headings, lists, and rich text formatting

### 💾 **Advanced Version Control**
- **Auto-save detection** - Tracks unsaved changes in real-time
- **Version history** - Stores last 50 versions with timestamps
- **One-click restore** - Load any previous version instantly
- **Smart diff view** - Visual comparison between any two versions
- **Persistent storage** - Uses browser localStorage for data retention

### 🤖 **AI-Powered Standup Summaries**
- **Professional standup reports** - Generate detailed work summaries
- **Project-specific analysis** - Groups tasks by project names
- **Completion tracking** - Identifies exactly what tasks were finished
- **Progress insights** - Shows new tasks, in-progress work, and blockers
- **Team-ready format** - Perfect for sharing in standup meetings

### 🔧 **Smart Features**
- **Latest version loading** - Automatically loads your most recent work
- **Change indicators** - Visual cues for unsaved modifications
- **Export capabilities** - Download your work as markdown files
- **Responsive design** - Works perfectly on desktop and mobile

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm
- [Together AI API key](https://api.together.xyz) (free $25 credits on signup)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd mdx-editor-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   - Navigate to `http://localhost:5173`
   - Start creating your todo lists!

### API Setup

1. **Get Together AI API Key**
   - Visit [api.together.xyz](https://api.together.xyz)
   - Sign up for free account (includes $25 credits)
   - Copy your API key

2. **Configure in App**
   - Click the ⚙️ Settings button in the app
   - Enter your Together AI API key
   - Save and start using AI features!

## 📊 How to Use

### Basic Todo Management
1. **Create todos** - Use markdown checkbox syntax: `- [ ] Task name`
2. **Mark complete** - Change to `- [x] Task name`
3. **Add projects** - Use headings: `# Project Name`
4. **Save versions** - Click "Save" to create version snapshots

### AI Standup Reports
1. **Work on your todos** - Complete tasks, add new ones
2. **Save your progress** - Create version snapshots as you work
3. **Open version history** - Click "History" button
4. **Select two versions** - Choose before/after versions to compare
5. **Generate AI summary** - Click "🤖 AI Summary" for detailed standup report

### Example Standup Output
```
🎯 **COMPLETED THIS PERIOD:**
- Stargate: Completed ML model training run and performance evaluation
- Dashboard: Implemented user authentication flow

🚀 **NEW TASKS TAKEN ON:**
- Stargate: Begin A/B testing framework setup
- Documentation: Create API integration guide

⏳ **IN PROGRESS:**
- Stargate: Model deployment to staging environment

🔄 **BLOCKERS/CHANGES:**
- Postponed database migration due to pending security review
```

## 🛠 Technology Stack

- **Frontend**: React 19, Vite 7
- **Editor**: @mdxeditor/editor for rich markdown editing
- **AI**: Together AI (Llama 3.1 8B Instruct Turbo)
- **Storage**: Browser localStorage for persistence
- **Styling**: Custom CSS with modern design principles

## 🔒 Privacy & Security

- **Local-first** - All data stored in your browser
- **API key security** - Keys stored locally, never transmitted except to AI provider
- **No tracking** - No analytics or user tracking
- **No backend required** - Pure frontend application

## 📁 Project Structure

```
src/
├── App.jsx          # Main application component
├── App.css          # Styling and responsive design
├── main.jsx         # React app entry point
└── index.css        # Global styles
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Static Hosting
The built files in `dist/` can be deployed to:
- Netlify
- Vercel
- GitHub Pages
- AWS S3
- Any static hosting service

## 🔧 Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Key Dependencies
- `react` & `react-dom` - React framework
- `@mdxeditor/editor` - Rich markdown editor
- `vite` - Fast build tool and dev server

---

**Built with ❤️ for productive teams and individuals who want AI-powered insights into their work progress.**
