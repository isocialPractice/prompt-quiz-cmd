# Using Both Modes Together

This guide shows you how to leverage both the VS Code extension and CLI tool together for maximum productivity.

## Installation for Dual Mode

### Step 1: Install VS Code Extension

```
1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Search for "prompt-quiz-cmd"
4. Click Install
```

### Step 2: Install CLI Tool

```bash
cd /path/to/prompt-quiz-cmd
npm install
npm run build
npm link
```

Now you have both modes available!

## Workflow Examples

### Scenario 1: Create in VS Code, Practice in Terminal

**Morning (in VS Code):**

```
1. Open your project in VS Code
2. Ctrl+Shift+P → "Tasks: Run Task" → "quiz: Make Quiz"
3. Create your quiz using the visual interface
4. Quiz is saved to src/quiz/my-quiz.json
```

**Evening (in terminal):**

```bash
cd /path/to/project
prompt-quiz load    # Load your quiz
prompt-quiz quiz --randomize --range 10 --no-prompt
```

### Scenario 2: Quick Study Sessions

**Set up once in VS Code:**

```
File → Preferences → Settings → Search "prompt-quiz-cmd"
- Set randomize: true
- Set range: 10
- Set category: "JavaScript Basics"
```

**Use in terminal:**

```bash
# These settings are in VS Code workspace settings
# CLI will use its own config

# Set CLI config to match
prompt-quiz config --randomize true --range 10

# Now quick access
prompt-quiz quiz
```

### Scenario 3: Team Quiz Development

**Developer A (VS Code):**

```
1. Create quiz in VS Code
2. Save to src/quiz/team-training.json
3. Commit to git
```

**Developer B (CLI):**

```bash
git pull
prompt-quiz list              # See team-training quiz
prompt-quiz load              # Select team-training
prompt-quiz quiz --randomize  # Take the quiz
```

### Scenario 4: SSH Remote Learning

**Create locally (VS Code):**

```
1. Develop quiz on local machine
2. Push to repository
```

**Practice remotely (CLI):**

```bash
ssh user@remote-server
git clone repo
cd repo
npm install && npm run build
prompt-quiz quiz
```

### Scenario 5: Automation + Manual Review

**Automated testing (CLI script):**

```bash
#!/bin/bash
# daily-quiz.sh
prompt-quiz load  # Load quiz
prompt-quiz quiz --range 5 --no-prompt > results.log
```

**Review progress (VS Code):**

```
1. Open results.log in VS Code
2. Analyze which questions were missed
3. Update quiz with better hints
4. Ctrl+Shift+P → "quiz" → retake manually
```

## Best Practices

### When to Use VS Code Extension

✅ **Use VS Code when:**

- Creating new quizzes (better visual interface)
- Editing quiz JSON files (syntax highlighting, autocomplete)
- Managing quiz categories (easier in settings UI)
- Debugging quiz structure (JSON validation)
- Teaching others (visual feedback)
- Long study sessions (comfortable IDE environment)

### When to Use CLI Tool

✅ **Use CLI when:**

- Quick practice sessions
- Working in terminal already
- SSH/remote access
- Automation and scripting
- No VS Code available
- Faster access needed
- Building learning bots
- CI/CD integration

## Data Sharing Between Modes

### Automatic Synchronization

Both modes use the same files:

```
src/data.json       # Active quiz (shared)
src/quiz/*.json     # Quiz library (shared)
```

**Changes in VS Code are immediately available in CLI and vice versa!**

### Example: Live Editing

Terminal 1 (taking quiz):

```bash
prompt-quiz quiz
# Taking quiz...
```

VS Code (editing):

```
1. Open src/data.json
2. Fix a typo in question 3
3. Save file
```

Terminal 1:

```
# Question 3 will show corrected text when reached!
```

## Configuration Management

### Separate Configs

VS Code and CLI have separate configurations:

**VS Code Config:**

- Location: `.vscode/settings.json`
- Scope: Workspace or User
- UI: Settings panel

**CLI Config:**

- Location: `.prompt-quiz.json` or `~/.prompt-quiz.json`
- Scope: Local or Global
- UI: Command line

### Keeping Them in Sync

Create a script to sync settings:

```bash
# sync-settings.sh
#!/bin/bash

# Read VS Code settings
RANDOMIZE=$(jq '.[ "prompt-quiz.randomize"]' .vscode/settings.json)
ORDER=$(jq -r '.[ "prompt-quiz.order"]' .vscode/settings.json)
RANGE=$(jq -r '.[ "prompt-quiz.range"]' .vscode/settings.json)

# Update CLI config
prompt-quiz config --randomize "$RANDOMIZE" --order "$ORDER" --range "$RANGE"

echo "Settings synced!"
```

## Mixed Workflows

### Workflow 1: Development + Testing

```
VS Code: Create quiz
   ↓
CLI: Test quiz quickly
   ↓
VS Code: Fix issues
   ↓
CLI: Test again
   ↓
VS Code: Commit to git
```

### Workflow 2: Learning + Tracking

```
CLI: Morning quiz (automated)
   ↓
(Log results to file)
   ↓
VS Code: Review results
   ↓
VS Code: Adjust quiz difficulty
   ↓
CLI: Evening quiz (with updates)
```

### Workflow 3: Collaborative Learning

```
Developer A (VS Code):
- Creates quiz
- Commits to repo

Developer B (CLI):
- Pulls changes
- Takes quiz via CLI
- Reports issues

Developer A (VS Code):
- Reviews feedback
- Updates quiz
- Commits again

Developer B (CLI):
- Pulls updates
- Retakes improved quiz
```

## Tips and Tricks

### Tip 1: Use CLI for Quick Access

Create an alias:

```bash
# In ~/.bashrc or ~/.zshrc
alias quiz='cd ~/quizzes && prompt-quiz quiz --randomize'
```

Now just type `quiz` anywhere!

### Tip 2: Use VS Code for Quiz Management

```
1. Keep VS Code open with quiz project
2. Use terminal for taking quizzes
3. Switch to VS Code to edit
4. Continue in terminal
```

### Tip 3: Different Configs for Different Needs

**Study Mode (CLI):**

```bash
prompt-quiz config --randomize true --range 10
```

**Full Review (VS Code):**

```
Settings → prompt-quiz-cmd.randomize: false
Settings → prompt-quiz-cmd.range: "0"
```

### Tip 4: Git Workflows

```bash
# Create feature branch for new quiz
git checkout -b quiz/javascript-advanced

# Create in VS Code
# (use Make Quiz task)

# Test in CLI
prompt-quiz load
prompt-quiz quiz

# Commit when satisfied
git add src/quiz/javascript-advanced.json
git commit -m "Add JavaScript advanced quiz"
git push
```

### Tip 5: Backup Strategy

**Automatic backup script:**

```bash
#!/bin/bash
# backup-quizzes.sh

DATE=$(date +%Y%m%d)
tar -czf "quiz-backup-$DATE.tar.gz" src/quiz/
echo "Backup created: quiz-backup-$DATE.tar.gz"
```

Run from VS Code terminal or CLI!

## Advanced Integration

### VS Code Tasks for CLI

Add to `.vscode/tasks.json`:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "CLI: Take Quiz",
      "type": "shell",
      "command": "prompt-quiz quiz",
      "problemMatcher": []
    },
    {
      "label": "CLI: List Quizzes",
      "type": "shell",
      "command": "prompt-quiz list",
      "problemMatcher": []
    }
  ]
}
```

Now run CLI commands from VS Code task menu!

### CLI Shortcuts in VS Code

Add to `keybindings.json`:

```json
{
  "key": "ctrl+alt+q",
  "command": "workbench.action.terminal.sendSequence",
  "args": { "text": "prompt-quiz quiz\n" }
}
```

Press Ctrl+Alt+Q to run quiz in integrated terminal!

## Common Questions

### Q: Can I use both at the same time?

**A:** Yes! They share the same data files. Just be careful not to edit the same quiz file simultaneously.

### Q: Do I need both installed?

**A:** No. Choose based on your needs:

- VS Code only: If you never use terminal
- CLI only: If you don't use VS Code
- Both: Maximum flexibility!

### Q: Can I create a quiz in CLI and edit in VS Code?

**A:** Yes! Quizzes are JSON files that work in both modes.

### Q: Will VS Code settings affect CLI?

**A:** No. They have separate configuration systems. Use sync scripts if you want them aligned.

### Q: Can I have different quizzes active in each mode?

**A:** No. Both use `src/data.json` as the active quiz. Loading a quiz in either mode changes it for both.

## Conclusion

Using both modes together gives you:

✅ **Flexibility** - Use the right tool for the task
✅ **Productivity** - Create in VS Code, practice in CLI
✅ **Collaboration** - Share quizzes easily
✅ **Automation** - Script with CLI, manage with VS Code
✅ **Accessibility** - Work anywhere, any time

Choose the mode that fits your current context, and switch seamlessly as needed!
