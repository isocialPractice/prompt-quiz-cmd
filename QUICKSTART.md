# Quick Start Guide - Prompt Quiz CLI

## Installation

### Windows

```cmd
install.bat
```

### Linux/Mac

```bash
chmod +x install.sh
./install.sh
```

### Manual Installation

```bash
npm install
npm run build
```

## Basic Usage

### Running Without Global Install

```bash
# Windows
node out\cli.js [command]

# Linux/Mac
node out/cli.js [command]
```

### Installing Globally

```bash
npm link
# Now you can use: prompt-quiz [command]
```

## Common Commands

### 1. List Available Quizzes

```bash
prompt-quiz list
```

### 2. Take a Quiz

```bash
# Run current quiz
prompt-quiz quiz

# Run with options
prompt-quiz quiz --randomize --range 5
```

### 3. Load a Different Quiz

```bash
prompt-quiz load
# Select from the list
```

### 4. Create a New Quiz

```bash
prompt-quiz make
# Follow the interactive prompts
```

### 5. Configure Settings

```bash
# View current config
prompt-quiz config --show

# Set randomize to true
prompt-quiz config --randomize true

# Set range to first 10 questions
prompt-quiz config --range 10
```

## Example Workflow

### First Time Setup

```bash
# 1. Install and build
npm install
npm run build

# 2. Link globally (optional)
npm link

# 3. List available quizzes
prompt-quiz list

# 4. Load a quiz
prompt-quiz load
# Select: javascript

# 5. Configure defaults
prompt-quiz config --randomize true --range 10

# 6. Take the quiz!
prompt-quiz quiz
```

### Creating Your Own Quiz

```bash
# 1. Start quiz maker
prompt-quiz make

# 2. Enter quiz title
# Example: "python-basics"

# 3. Add questions
# Question 1: What is a list in Python?
# Answer: [list, array, collection]
# Hints: It's a built-in data structure, Uses square brackets
# Category: Data Structures

# 4. Repeat for more questions
# Type "done" when finished

# 5. Your quiz is now active
prompt-quiz quiz
```

### Studying Session

```bash
# Load study material
prompt-quiz load
# Select your quiz

# Take first 20 questions randomly
prompt-quiz quiz -r --range 20

# Focus on specific category
prompt-quiz quiz --category "Variables"

# Practice without interruption
prompt-quiz quiz --no-prompt
```

## Command Reference

| Command | Description |
|---------|-------------|
| `prompt-quiz quiz` | Run the current quiz |
| `prompt-quiz make` | Create a new quiz interactively |
| `prompt-quiz load` | Load a saved quiz |
| `prompt-quiz list` | Show all available quizzes |
| `prompt-quiz config` | Manage configuration |
| `prompt-quiz --help` | Show help |

## Quiz Options

| Option | Description | Example |
|--------|-------------|---------|
| `-r, --randomize` | Randomize questions | `--randomize` |
| `-o, --order <type>` | Set order (order/reverse) | `--order reverse` |
| `--range <range>` | Question range | `--range 5` or `--range 3-6` |
| `-c, --category <cat>` | Filter by category | `--category "Arrays"` |
| `--no-prompt` | Skip start prompt | `--no-prompt` |

## Configuration Options

| Setting | Values | Default | Description |
|---------|--------|---------|-------------|
| `randomize` | true/false | false | Randomize question order |
| `order` | order/reverse | order | Question ordering |
| `range` | "0", "5", "3-6" | "0" | Question range |
| `category` | category name | "All Categories" | Category filter |
| `startPrompt` | true/false | true | Show start prompt |

## Tips

1. **Use Configuration**: Set your preferences once with `config` command
2. **Command-line Overrides**: CLI options override config file settings
3. **Range Examples**:
   - `0` = all questions
   - `5` = first 5 questions
   - `3-6` = questions 3 through 6
4. **Hints**: Type "hint" during text questions for help
5. **Exit Early**: Type "exit" during quiz to stop

## Troubleshooting

### "Quiz data file not found"

- Make sure you're in the project directory
- Run `prompt-quiz load` to select a quiz
- Or run `prompt-quiz make` to create one

### "No saved quizzes found"

- Run `prompt-quiz make` to create your first quiz
- Or add quiz JSON files to `src/quiz/` directory

### Command not found

- If `prompt-quiz-cmd` doesn't work, use `node out/cli.js` instead
- Or run `npm link` to install globally

### Permission denied (Linux/Mac)

```bash
chmod +x install.sh
chmod +x out/cli.js
```

## Directory Structure

```
prompt-quiz-cmd/
├── src/
│   ├── cli.ts              # CLI entry point
│   ├── cliRunQuiz.ts       # Quiz runner
│   ├── cliMakeQuiz.ts      # Quiz creator
│   ├── cliLoadQuiz.ts      # Quiz loader
│   ├── cliConfig.ts        # Config handler
│   ├── data.json           # Active quiz
│   └── quiz/               # Saved quizzes
│       └── javascript.json # Example quiz
├── out/                    # Compiled JavaScript
└── package.json           # Project config
```

## Next Steps

1. Try the included quizzes
2. Create your own quiz
3. Share quizzes with others
4. Configure your preferences
5. Build a quiz library!

For more information, see CLI-README.md
