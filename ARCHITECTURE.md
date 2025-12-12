# Application Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Prompt Quiz Application                  │
│                                                             │
│  ┌────────────────────┐      ┌─────────────────────────┐    │
│  │  VS Code Extension │      │    CLI Application      │    │
│  │                    │      │                         │    │
│  │  - extension.ts    │      │  - cli.ts               │    │
│  │  - runQuiz.ts      │      │  - cliRunQuiz.ts        │    │
│  │  - quizTaskProvider│      │  - cliMakeQuiz.ts       │    │
│  │                    │      │  - cliLoadQuiz.ts       │    │
│  │                    │      │  - cliConfig.ts         │    │
│  └────────┬───────────┘      └────────┬────────────────┘    │
│           │                           │                     │
│           └───────────┬───────────────┘                     │
│                       │                                     │
│              ┌────────▼────────┐                            │
│              │   Shared Data   │                            │
│              │                 │                            │
│              │  src/data.json  │                            │
│              │  src/quiz/*.json│                            │
│              └─────────────────┘                            │
└─────────────────────────────────────────────────────────────┘
```

## Component Architecture

### VS Code Extension Mode

```
User Action (Ctrl+Shift+P)
         │
         ▼
  extension.ts (activate)
         │
         ├─── commands.registerCommand('prompt-quiz-cmd.quiz')
         │         │
         │         ▼
         │    runQuiz.ts
         │         │
         │         ├─── window.showInputBox()
         │         ├─── window.showQuickPick()
         │         └─── window.showInformationMessage()
         │
         └─── tasks.registerTaskProvider('quiz')
                   │
                   ▼
            quizTaskProvider.ts
                   │
                   ├─── Make Quiz
                   └─── Load Quiz
```

### CLI Mode

```
Terminal Command: prompt-quiz-cmd [command]
         │
         ▼
      cli.ts (Commander.js)
         │
         ├─── quiz command
         │         │
         │         ▼
         │    cliRunQuiz.ts
         │         │
         │         ├─── readline.createInterface()
         │         ├─── askQuestion()
         │         └─── console.log()
         │
         ├─── make command
         │         │
         │         ▼
         │    cliMakeQuiz.ts
         │
         ├─── load command
         │         │
         │         ▼
         │    cliLoadQuiz.ts
         │
         ├─── list command
         │         │
         │         ▼
         │    cliLoadQuiz.listQuizzesCLI()
         │
         └─── config command
                   │
                   ▼
              cliConfig.ts
                   │
                   ├─── loadConfig()
                   ├─── saveConfig()
                   └─── displayConfig()
```

## Data Flow

### Quiz Taking Flow

```
┌──────────────┐
│ User starts  │
│    quiz      │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│ Load src/data.json   │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐     ┌─────────────────┐
│ Apply filters:       │────▶  Configuration  _
│ - Category           │     │ - File config   │
│ - Order              │     │ - CLI options   │
│ - Range              │     │ - VS Code sets  │
│ - Randomize          │     └─────────────────┘
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ For each question:   │
│ 1. Display question  │
│ 2. Get user answer   │
│ 3. Check answer      │
│ 4. Show feedback     │
│ 5. Update score      │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Show final score     │
└──────────────────────┘
```

### Quiz Creation Flow

```
┌──────────────────┐
│ User starts make │
└────────┬─────────┘
         │
         ▼
┌────────────────────────┐
│ Save current quiz to   │
│ src/quiz/<title>.json  │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│ Prompt for:            │
│ - Quiz title           │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│ For each question:     │
│ - Question text        │
│ - Question type        │
│ - Answers              │
│ - Category             │
│ - Hints                │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│ Save as                │
│ src/data.json          │
└────────────────────────┘
```

### Quiz Loading Flow

```
┌──────────────────┐
│ User starts load │
└────────┬─────────┘
         │
         ▼
┌────────────────────────┐
│ Save current quiz to   │
│ src/quiz/<title>.json  │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│ List files in          │
│ src/quiz/              │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│ User selects quiz      │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│ Copy selected file to  │
│ src/data.json          │
└────────────────────────┘
```

## Configuration System

### Configuration Priority (Highest to Lowest)

```
1. Command-line options
         │
         │
2. Local config (.prompt-quiz.json in current dir)
         │
         │
3. Global config (~/.prompt-quiz.json in home dir)
         │
         │
4. Default values
```

### Configuration Flow

```
┌─────────────────────┐
│ User runs command   │
└──────────┬──────────┘
           │
           ▼
┌───────────────────────┐     ┌──────────────────┐
│ Load config from:     │────▶ Defaults         _
│ 1. Home directory     │     │ randomize: false │
│ 2. Current directory  │     │ order: "order"   │
│ 3. Merge with         │     │ range: "0"       │
│    defaults           │     │ etc.             │
└──────────┬────────────┘     └──────────────────┘
           │
           ▼
┌───────────────────────┐
│ Override with CLI     │
│ options if provided   │
└──────────┬────────────┘
           │
           ▼
┌───────────────────────┐
│ Use merged config     │
└───────────────────────┘
```

## File Structure

```
prompt-quiz-cmd/
│
├── src/
│   ├── extension.ts          # VS Code entry point
│   ├── runQuiz.ts            # VS Code quiz runner
│   ├── quizTaskProvider.ts   # VS Code task provider
│   │
│   ├── cli.ts                # CLI entry point
│   ├── cliRunQuiz.ts         # CLI quiz runner
│   ├── cliMakeQuiz.ts        # CLI quiz creator
│   ├── cliLoadQuiz.ts        # CLI quiz loader
│   ├── cliConfig.ts          # CLI config handler
│   │
│   ├── data.json             # Active quiz (shared!)
│   │
│   └── quiz/                 # Quiz library (shared!)
│       ├── javascript.json
│       ├── vs-code-extension.json
│       └── ...
│
├── out/                      # Compiled JavaScript
│   ├── cli.js                # CLI executable
│   ├── extension.js          # VS Code extension
│   └── ...
│
├── package.json              # npm configuration
├── tsconfig.json             # TypeScript config
│
├── README.md                 # Main documentation
├── CLI-README.md             # CLI documentation
├── QUICKSTART.md             # Quick start guide
├── COMPARISON.md             # VS Code vs CLI
├── CLI-CONVERSION.md         # Technical details
├── IMPLEMENTATION-SUMMARY.md # Implementation summary
├── CHANGELOG.md              # Version history
│
├── install.bat               # Windows installer
└── install.sh                # Linux/Mac installer
```

## Interface Mapping

### Input Methods

| VS Code API | CLI Equivalent | Purpose |
|-------------|----------------|---------|
| `window.showInputBox()` | `readline.question()` | Get text input |
| `window.showQuickPick()` | Numbered list + input | Multiple choice |
| `window.showInformationMessage()` | `console.log()` | Show message |
| `window.showWarningMessage()` | `console.log()` (⚠️) | Show warning |
| `window.showErrorMessage()` | `console.error()` (❌) | Show error |

### Configuration Methods

| VS Code | CLI | Purpose |
|---------|-----|---------|
| `workspace.getConfiguration()` | `loadConfig()` | Read settings |
| Settings UI | Config file | Store settings |
| Workspace settings | Local `.prompt-quiz.json` | Project config |
| User settings | Global `~/.prompt-quiz.json` | User config |

## Dependencies

```
┌────────────────────────┐
│   VS Code Extension    │
├────────────────────────┤
│ Dependencies:          │
│ - vscode (API)         │
│ - fs (Node.js)         │
│ - path (Node.js)       │
└────────────────────────┘

┌────────────────────────┐
│   CLI Application      │
├────────────────────────┤
│ Dependencies:          │
│ - commander (CLI)      │
│ - readline (Node.js)   │
│ - fs (Node.js)         │
│ - path (Node.js)       │
│ - os (Node.js)         │
└────────────────────────┘
```

## Cross-Platform Support

```
┌──────────────────────────────────────┐
│           Windows                    │
├──────────────────────────────────────┤
│ - cmd.exe compatible                 │
│ - Backslash paths                    │
│ - install.bat script                 │
│ - Native readline support            │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│         Linux / macOS                │
├──────────────────────────────────────┤
│ - Bash compatible                    │
│ - Forward slash paths                │
│ - install.sh script                  │
│ - Shebang for direct execution       │
│ - chmod +x support                   │
└──────────────────────────────────────┘
```

## Execution Flow

### Global Install

```
npm install -g prompt-quiz-cmd
           │
           ▼
Symlink created: prompt-quiz-cmd → out/cli.js
           │
           ▼
User runs: prompt-quiz quiz
           │
           ▼
Node executes: out/cli.js
           │
           ▼
Commander parses: "quiz" command
           │
           ▼
Routes to: cliRunQuiz.ts
           │
           ▼
Quiz runs in terminal
```

### Local Execution

```
User navigates to project directory
           │
           ▼
Runs: node out/cli.js quiz
           │
           ▼
Node executes: out/cli.js
           │
           ▼
Commander parses: "quiz" command
           │
           ▼
Routes to: cliRunQuiz.ts
           │
           ▼
Quiz runs in terminal
```

## Key Architectural Decisions

### 1. Separation of Concerns

- VS Code-specific code in `extension.ts`, `runQuiz.ts`, `quizTaskProvider.ts`
- CLI-specific code in `cli*.ts` files
- Shared data format ensures compatibility

### 2. Configuration Strategy

- File-based for CLI (portable, scriptable)
- VS Code settings for extension (integrated UI)
- Both use same structure, just different storage

### 3. Input Abstraction

- Each mode uses native input method
- VS Code: VS Code UI components
- CLI: readline interface
- Same logic, different presentation

### 4. Data Compatibility

- Single source of truth: `src/data.json`
- Shared quiz library: `src/quiz/`
- JSON format works in both modes
- No conversion needed

### 5. Command Design

- VS Code: Commands + Tasks
- CLI: Commander.js commands
- Parallel functionality
- Same user experience

This architecture ensures maximum code reuse, data compatibility, and user flexibility while maintaining clean separation between the two modes of operation.
