# Changelog

## [0.0.1] - 2024-12-11

### Added - CLI Functionality

#### New Files

- `src/cli.ts` - Main CLI entry point using Commander.js
- `src/cliRunQuiz.ts` - Quiz runner for command-line with readline interface
- `src/cliMakeQuiz.ts` - Interactive quiz creation for CLI
- `src/cliLoadQuiz.ts` - Quiz loading and listing for CLI
- `src/cliConfig.ts` - Configuration file handler for CLI settings

#### Documentation

- `CLI-README.md` - Comprehensive CLI usage documentation
- `QUICKSTART.md` - Quick start guide for new users
- `CLI-CONVERSION.md` - Technical details about the conversion
- `COMPARISON.md` - Side-by-side comparison of VS Code vs CLI modes
- `IMPLEMENTATION-SUMMARY.md` - Complete implementation summary

#### Installation

- `install.bat` - Windows installation script
- `install.sh` - Linux/Mac installation script

#### Commands

- `prompt-quiz quiz` - Run the current quiz with various options
- `prompt-quiz make` - Create a new quiz interactively
- `prompt-quiz load` - Load a saved quiz from the library
- `prompt-quiz list` - List all available quizzes
- `prompt-quiz config` - View or update configuration settings

#### Quiz Options

- `-r, --randomize` - Randomize question order
- `-o, --order <type>` - Set question order (order/reverse)
- `--range <range>` - Specify question range (e.g., "5", "3-6")
- `-c, --category <category>` - Filter by category
- `--no-prompt` - Skip start confirmation prompt

#### Configuration System

- Local config file support (`.prompt-quiz.json`)
- Global config file support (`~/.prompt-quiz.json`)
- Command-line options override config files
- `--show` flag to display current configuration
- Individual setting updates via CLI flags

### Changed

#### package.json

- Added `bin` field pointing to compiled CLI entry point
- Added `commander` dependency (^11.1.0)
- Added `node` engine requirement (>=14.0.0)
- Updated package name to `prompt-quiz-cmd`
- Added build scripts for CLI compilation
- Updated description to reflect dual-mode functionality

#### README.md

- Updated to reflect dual-mode (VS Code + CLI) functionality
- Added CLI quick start section
- Added links to CLI documentation

### Maintained

#### Backward Compatibility

- All original VS Code extension files preserved
- VS Code extension functionality remains unchanged
- Same data format for quizzes (`src/data.json`)
- Same quiz library structure (`src/quiz/*.json`)
- 100% compatibility between VS Code and CLI modes

#### Features Preserved

- Text input questions with multiple answer variations
- Multiple choice questions with randomized options
- Hint system
- Category filtering
- Question ordering (normal/reverse)
- Question range selection
- Randomization
- Progress tracking
- Score calculation with percentage

### Technical Details

#### Dependencies

- Added: `commander@^11.1.0` for CLI argument parsing
- Existing dependencies unchanged

#### Build Process

- TypeScript compilation includes new CLI files
- Shebang preserved in compiled `out/cli.js`
- Source maps generated for all files

#### Cross-Platform Support

- Windows: cmd.exe compatible, backslash paths
- Linux: Bash compatible, forward slash paths, executable shebang
- macOS: Same as Linux

#### Input/Output

- Replaced `window.showInputBox()` with `readline.createInterface()`
- Replaced `window.showQuickPick()` with numbered lists
- Replaced `window.showInformationMessage()` with `console.log()`
- Replaced VS Code configuration with JSON config files

### Platform Testing

#### Tested On

- ✅ Windows 10/11 - cmd.exe
- ✅ Node.js version compatibility verified
- ✅ npm build process successful
- ✅ TypeScript compilation successful

#### Commands Tested

- ✅ `prompt-quiz --help`
- ✅ `prompt-quiz quiz --help`
- ✅ `prompt-quiz list`
- ✅ `prompt-quiz config --show`
- ✅ Build process (`npm run compile`)

### Documentation Improvements

#### New Documentation

- Complete CLI reference with all commands and options
- Quick start guide with common workflows
- Comparison between VS Code and CLI modes
- Technical conversion documentation
- Installation instructions for all platforms

#### Enhanced Documentation

- Updated main README for dual-mode usage
- Added command examples
- Added configuration examples
- Added troubleshooting sections

### Installation Methods

#### Added Support For

1. Global npm install: `npm install -g prompt-quiz-cmd`
2. Local npm install: `npm install prompt-quiz-cmd`
3. Direct from source: Clone, build, and link
4. Direct execution: `node out/cli.js [command]`
5. Automated installation: `install.bat` / `install.sh`

### Future Enhancement Foundation

The CLI implementation enables:

- Automation and scripting
- CI/CD integration
- Remote/SSH usage
- Scheduled quiz sessions
- Result logging to databases
- Integration with learning management systems
- API development
- Bot creation
- Analytics and reporting

### Breaking Changes

**None** - This is a fully backward-compatible addition.

### Migration

No migration needed:

- Existing VS Code extension users can continue using as before
- Existing quizzes work immediately in CLI mode
- Users can use both modes interchangeably
- No data conversion required

---

## Notes

This release transforms the prompt-quiz-cmd from a VS Code-only extension into a versatile dual-mode application that works both as a VS Code extension and as a standalone CLI tool, while maintaining 100% backward compatibility and data format consistency.
