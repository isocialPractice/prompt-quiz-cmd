# Prompt Quiz CLI

An interactive command-line quiz application for learning and practice. Create custom quizzes on any topic, load from a quiz library, and test your knowledge right in your terminal.

## Features

- **Interactive Learning**: Answer questions using intuitive multiple-choice or text input interfaces
- **Flexible Quiz Creation**: Build custom quizzes with the built-in quiz maker task
- **Smart Feedback**: Get immediate feedback with hints available for challenging questions
- **Category Filtering**: Focus on specific topics or practice across all categories
- **Customizable**: Configure question order, range, and randomization to suit your learning style
- **Progress Tracking**: Track your progress through quizzes with visual feedback and final scores

## Installation

### Install Globally (Recommended)

```bash
npm install -g prompt-quiz-cmd
```

### Install from Source

```bash
git clone https://github.com/isocialPractice/prompt-quiz-cmd.git
cd prompt-quiz-cmd
npm install
npm run build
npm link
```

### Quick Install Scripts

**Windows:**

```cmd
install.bat
```

**Linux/Mac:**

```bash
chmod +x install.sh
./install.sh
```

## Quick Start

```bash
# Take a quiz
prompt-quiz quiz

# Create a new quiz
prompt-quiz make

# Load a saved quiz
prompt-quiz load

# List all quizzes
prompt-quiz list

# Configure settings
prompt-quiz config --show

# Get help
prompt-quiz --help
```

## Commands

| Command | Description |
|---------|-------------|
| `prompt-quiz quiz` | Run the current quiz with optional flags |
| `prompt-quiz make` | Create a new quiz interactively |
| `prompt-quiz quiz-agent` | Generate a quiz using AI (requires `llm` tool) |
| `prompt-quiz load` | Load a saved quiz from library |
| `prompt-quiz list` | List all available quizzes |
| `prompt-quiz delete` | Delete a quiz from the library |
| `prompt-quiz config` | View or update configuration |
| `prompt-quiz --help` | Show help information |

## What's Included

This CLI tool comes with sample quizzes:

- **VS Code Extension Development** - 15 questions covering VS Code API and extension development
- **JavaScript Basics** - 5 questions covering JavaScript fundamentals

Create your own quizzes on any topic or share quiz files with others!

## Usage Examples

### Taking a Quiz

```bash
# Run current quiz
prompt-quiz quiz

# Run with randomized questions
prompt-quiz quiz --randomize

# First 10 questions only
prompt-quiz quiz --range 10

# Questions 5-15
prompt-quiz quiz --range 5-15

# Filter by category
prompt-quiz quiz --category "JavaScript Basics"

# Skip confirmation prompt
prompt-quiz quiz --no-prompt

# Combine options
prompt-quiz quiz --randomize --range 10 --no-prompt
```

### Creating Quizzes

```bash
# Create a new quiz interactively
prompt-quiz make

# Follow the prompts:
# - Enter quiz title
# - Add questions
# - Specify question type (text/multiple choice)
# - Add answers
# - Add hints
# - Assign categories
```

### Managing Quizzes

```bash
# List all available quizzes
prompt-quiz list

# Load a different quiz
prompt-quiz load

# Delete a quiz (with confirmation)
prompt-quiz delete python

# Delete a quiz (skip confirmation with quiet mode)
prompt-quiz delete python --quiet

# Delete a quiz interactively (select from list)
prompt-quiz delete

# Configure default settings
prompt-quiz config --randomize true --range 10
```

## Quiz Options

| Option | Description | Example |
|--------|-------------|---------|
| `-r, --randomize` | Randomize question order | `--randomize` |
| `-o, --order <type>` | Set order: "order" or "reverse" | `--order reverse` |
| `--range <range>` | Question range | `--range 5` or `--range 3-6` |
| `-c, --category <category>` | Filter by category | `--category "Arrays"` |
| `--no-prompt` | Skip start confirmation | `--no-prompt` |

### Range Examples

- `0` - All questions (default)
- `5` - First 5 questions
- `3-6` - Questions 3 through 6
- Combine with `--order reverse` to get last N questions

## AI-Powered Quiz Generation

The `quiz-agent` command uses the [llm](https://llm.datasette.io/) CLI tool to generate quizzes automatically using AI.

### Prerequisites

Install the `llm` tool:

```bash
# Using pip
pip install llm

# Using pipx (recommended)
pipx install llm

# Using uv
uv tool install llm
```

Configure your API key (for OpenAI):

```bash
llm keys set openai
# Enter your API key when prompted
```

### Usage

The `quiz-agent` command accepts two arguments that can be used in any combination:

**1. Generate with description only:**

```bash
prompt-quiz quiz-agent "Make a quiz about python basics and utilizing basic built in functionality with external python libraries"
```

The tool will automatically generate a quiz name from your description.

**2. Generate with name only:**

```bash
prompt-quiz quiz-agent python
```

The tool will prompt for additional details, or generate a basic quiz about the topic.

**3. Generate with both name and description:**

```bash
prompt-quiz quiz-agent python "Make a quiz about python basics and utilizing basic built in functionality with external python libraries"
```

**4. Interactive mode (no arguments):**

```bash
prompt-quiz quiz-agent
```

The tool will prompt you for:

- Quiz topic/name
- Additional details (optional)

### How It Works

The quiz-agent:

1. Uses LLM templates to process your input
2. Calls the AI model with a structured schema for quiz questions
3. Generates questions with answers and hints
4. Saves the quiz in JSON format to `src/quiz/`
5. The quiz is immediately available for use with `prompt-quiz load`

### Examples

```bash
# Generate a React quiz
prompt-quiz quiz-agent react "Create a quiz covering React hooks, components, and state management"

# Generate a Git quiz with just a name
prompt-quiz quiz-agent git

# Generate a Docker quiz interactively
prompt-quiz quiz-agent
# Then answer the prompts
```

## Configuration

Settings can be configured via:

1. Command-line options (highest priority)
2. Config file: `.prompt-quiz.json` (local or home directory)
3. Default values

### Config File Example

Create `.prompt-quiz.json` in your home directory or project folder:

```json
{
  "randomize": true,
  "order": "order",
  "range": "10",
  "category": "All Categories",
  "startPrompt": false
}
```

### Config Commands

```bash
# Show current config
prompt-quiz config --show

# Set randomize
prompt-quiz config --randomize true

# Set default range
prompt-quiz config --range 10

# Set order
prompt-quiz config --order reverse

# Disable start prompt
prompt-quiz config --start-prompt false
```

## Creating and Sharing Quizzes

### Quiz File Format

Quizzes are JSON files stored in `src/quiz/` directory:

```json
{
  "title": "my-quiz",
  "quiz": [
    {
      "id": 1,
      "question": "Your question text?",
      "answer": ["correct answer", "alternative answer"],
      "hints": ["Hint 1", "Hint 2"],
      "category": "Category Name",
      "multipleChoice": false
    }
  ]
}
```

**Field Descriptions:**

- `id` - Question number (sequential)
- `question` - The question text
- `answer` - Array of acceptable answers
  - For text input: All variations are correct
  - For multiple choice: First is correct, rest are wrong answers
- `hints` - Array of helpful hints
- `category` - Category name for filtering
- `multipleChoice` - `true` for multiple choice, `false` for text input

### Sharing Quizzes

1. Create quiz with `prompt-quiz make`
2. Find file in `src/quiz/<quiz-name>.json`
3. Share the JSON file
4. Others place it in their `src/quiz/` folder
5. Load with `prompt-quiz load`

Create quiz libraries on topics like:

- Programming languages (Python, JavaScript, Go, Rust)
- Frameworks (React, Vue, Django, Express)
- Tools (Git, Docker, Kubernetes)
- Concepts (Data Structures, Algorithms)
- Certifications (AWS, Azure, CompTIA)

## Platform Support

- ✅ **Windows** - cmd.exe and PowerShell
- ✅ **Linux** - Bash and other shells
- ✅ **macOS** - Terminal and iTerm2

## Tips and Tricks

### Hint System

During text input questions, type `hint` to get a helpful hint:

```bash
Your answer: hint
💡 Hint: It's not 'var' or 'const'
```

### Quick Exit

Type `exit` during any text input question to end the quiz early.

### Automated Study Sessions

Create a script for daily practice:

```bash
#!/bin/bash
# daily-quiz.sh
prompt-quiz load
prompt-quiz quiz --randomize --range 10 --no-prompt
```

### Batch Operations

Set your preferences once:

```bash
prompt-quiz config --randomize true --range 10 --start-prompt false
```

Then just run:

```bash
prompt-quiz quiz
```

## Related Project

This is the CLI-only version. For the VS Code extension version, see [prompt-quiz](https://github.com/isocialPractice/prompt-quiz).

## Documentation

- [CLI-README.md](CLI-README.md) - Comprehensive CLI reference
- [QUICKSTART.md](QUICKSTART.md) - Quick start guide
- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture

## License

MIT

## Contributing

Contributions welcome! Feel free to:

- Submit quiz modules
- Report bugs
- Suggest features
- Improve documentation

## Issues and Support

If you encounter any issues or have questions, please [open an issue](https://github.com/isocialPractice/prompt-quiz-cmd/issues) on GitHub.
