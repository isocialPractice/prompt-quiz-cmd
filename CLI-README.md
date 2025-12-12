# Prompt Quiz CLI

An interactive quiz application that works both as a VS Code extension and a command-line tool. Create custom quizzes on any topic and test your knowledge through the terminal.

## Features

- **Interactive CLI**: Answer questions directly in your terminal
- **Multiple Question Types**: Support for text input and multiple-choice questions
- **Quiz Management**: Create, save, and load multiple quiz modules
- **Flexible Configuration**: Customize question order, range, and category filtering
- **Cross-Platform**: Works on Windows, Linux, and macOS
- **Hints System**: Get helpful hints when you're stuck
- **Progress Tracking**: Track your score with immediate feedback

## Installation

### Install Globally (Recommended)

```bash
npm install -g prompt-quiz-cmd
```

### Install Locally

```bash
npm install prompt-quiz-cmd
```

### Development Installation

```bash
git clone https://github.com/isocialPractice/prompt-quiz-cmd.git
cd prompt-quiz-cmd
npm install
npm run build
npm link
```

## Quick Start

```bash
# Take the current quiz
prompt-quiz quiz

# List available quizzes
prompt-quiz list

# Load a different quiz
prompt-quiz load

# Create a new quiz
prompt-quiz make

# View configuration
prompt-quiz config --show
```

## Commands

### `prompt-quiz quiz`

Run the currently active quiz.

**Options:**

- `-r, --randomize` - Randomize question order
- `-o, --order <type>` - Set question order: "order" or "reverse"
- `--range <range>` - Set question range (e.g., "0" for all, "5" for first 5, "3-6" for range)
- `-c, --category <category>` - Filter by category
- `--no-prompt` - Skip start confirmation prompt

**Examples:**

```bash
# Run quiz with all questions
prompt-quiz quiz

# Run first 10 questions in random order
prompt-quiz quiz --randomize --range 10

# Run questions 5-15 in reverse order
prompt-quiz quiz --order reverse --range 5-15

# Run quiz without start prompt
prompt-quiz quiz --no-prompt

# Filter by category
prompt-quiz quiz --category "JavaScript Basics"
```

### `prompt-quiz make`

Create a new quiz interactively. Follow the prompts to:

- Name your quiz
- Add questions (text input or multiple choice)
- Provide correct answers (and wrong answers for multiple choice)
- Assign categories
- Add helpful hints

The current quiz is automatically saved before creating a new one.

**Example:**

```bash
prompt-quiz make
```

### `prompt-quiz load`

Load a previously saved quiz. Shows a list of available quizzes and lets you select which one to activate.

**Example:**

```bash
prompt-quiz load
```

### `prompt-quiz list`

Display all available quizzes with question counts.

**Example:**

```bash
prompt-quiz list
```

### `prompt-quiz config`

View or update configuration settings.

**Options:**

- `--show` - Show current configuration
- `--randomize <value>` - Set randomize option (true/false)
- `--order <type>` - Set order option (order/reverse)
- `--range <range>` - Set range option
- `--category <category>` - Set category filter
- `--start-prompt <value>` - Set start prompt option (true/false)

**Examples:**

```bash
# Show current configuration
prompt-quiz config --show

# Enable randomization by default
prompt-quiz config --randomize true

# Set default range to first 10 questions
prompt-quiz config --range 10

# Disable start prompt
prompt-quiz config --start-prompt false
```

## Configuration

Configuration can be set in two ways:

1. **Command-line options** (highest priority)
2. **Config file** (`.prompt-quiz.json`)

The config file is searched in:

1. Current directory (`.prompt-quiz.json`)
2. Home directory (`~/.prompt-quiz.json`)

**Default Configuration:**

```json
{
  "randomize": false,
  "order": "order",
  "range": "0",
  "category": "All Categories",
  "startPrompt": true
}
```

## Quiz Data Format

Quizzes are stored as JSON files in the `src/quiz/` directory. The active quiz is always `src/data.json`.

**Example Quiz Structure:**

```json
{
  "title": "javascript-basics",
  "quiz": [
    {
      "id": 1,
      "question": "What keyword declares a variable that can be reassigned?",
      "answer": ["let", "Let"],
      "hints": [
        "It's not 'var' or 'const'",
        "Introduced in ES6"
      ],
      "category": "Variables",
      "multipleChoice": false
    },
    {
      "id": 2,
      "question": "Which is the correct way to declare a constant?",
      "answer": ["const x = 5", "const x = 5;", "x = 5", "var x = 5", "let x = 5"],
      "hints": [
        "Use the const keyword",
        "First option uses const"
      ],
      "category": "Variables",
      "multipleChoice": true
    }
  ]
}
```

**Field Descriptions:**

- `id` - Unique question identifier (number)
- `question` - The question text
- `answer` - Array of acceptable answers (first is shown as "correct answer")
  - For text input: All variations of correct answer
  - For multiple choice: First item is correct, rest are wrong answers
- `hints` - Array of hint strings
- `category` - Category name for filtering
- `multipleChoice` - Boolean flag for question type

## Creating Quizzes

### Interactive Method

Use the `make` command for an interactive quiz creation experience:

```bash
prompt-quiz make
```

### Manual Method

Create a JSON file in `src/quiz/` directory:

```bash
cd src/quiz
# Create your quiz JSON file
nano my-quiz.json
```

Then load it:

```bash
prompt-quiz load
# Select your quiz from the list
```

## Sharing Quizzes

Quiz files are portable JSON files that can be easily shared:

1. Create your quiz using `prompt-quiz make`
2. Find it in `src/quiz/<quiz-name>.json`
3. Share the JSON file via GitHub, email, etc.
4. Recipients place it in their `src/quiz/` directory
5. Load it with `prompt-quiz load`

## Examples

### Study Session

```bash
# Load your study quiz
prompt-quiz load
# > Select: python-fundamentals

# Take first 20 questions in random order
prompt-quiz quiz --randomize --range 20
```

### Quick Practice

```bash
# Set up defaults for quick practice
prompt-quiz config --randomize true --range 10 --start-prompt false

# Now just run
prompt-quiz quiz
```

### Category Focus

```bash
# Focus on specific topic
prompt-quiz quiz --category "Data Structures" --randomize
```

## VS Code Extension

This package also works as a VS Code extension! See the main README for VS Code specific features.

## Included Quizzes

- **VS Code Extension Development** (15 questions)
- **JavaScript Basics** (5 questions)

## Contributing

Contributions welcome! Feel free to:

- Submit quiz modules
- Report bugs
- Suggest features
- Improve documentation

## License

MIT
