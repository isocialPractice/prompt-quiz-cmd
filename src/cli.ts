#!/usr/bin/env node
// prompt-quiz-cmd/src/cli
// Command-line entry point for the quiz application

import { Command } from 'commander';
import { runQuizCLI } from './cliRunQuiz';
import { makeQuizCLI } from './cliMakeQuiz';
import { loadQuizCLI } from './cliLoadQuiz';
import { runQuizAgent } from './cliQuizAgent';
import { deleteQuizCLI } from './cliDeleteQuiz';
import { readFileSync } from 'fs';
import { join } from 'path';

const program = new Command();

// Read package.json for version
const packageJson = JSON.parse(
	readFileSync(join(__dirname, '..', 'package.json'), 'utf8')
);

program
	.name('prompt-quiz')
	.description('Interactive quiz application for learning')
	.version(packageJson.version);

// Quiz command - run a quiz
program
	.command('quiz')
	.description('Run the current quiz')
	.option('-r, --randomize', 'Randomize question order')
	.option('-o, --order <type>', 'Question order: "order" or "reverse"', 'order')
	.option('--range <range>', 'Question range (e.g., "0" for all, "5" for first 5, "3-6" for range)', '0')
	.option('-c, --category <category>', 'Filter by category', 'All Categories')
	.option('--no-prompt', 'Skip start confirmation prompt')
	.action(async (options) => {
		await runQuizCLI(options);
	});

// Make command - create a new quiz
program
	.command('make')
	.description('Create a new quiz')
	.action(async () => {
		await makeQuizCLI();
	});

// Load command - load a saved quiz
program
	.command('load')
	.description('Load a saved quiz')
	.argument('[quiz-name]', 'Name of the quiz to load')
	.action(async (quizName?: string) => {
		await loadQuizCLI(quizName);
	});

// List command - show available quizzes
program
	.command('list')
	.description('List all available quizzes')
	.action(async () => {
		const { listQuizzesCLI } = await import('./cliLoadQuiz');
		await listQuizzesCLI();
	});

// Config command - manage configuration
program
	.command('config')
	.description('View or update configuration settings')
	.option('--show', 'Show current configuration')
	.option('--randomize <value>', 'Set randomize option (true/false)')
	.option('--order <type>', 'Set order option (order/reverse)')
	.option('--range <range>', 'Set range option (e.g., "0", "5", "3-6")')
	.option('--category <category>', 'Set category filter')
	.option('--start-prompt <value>', 'Set start prompt option (true/false)')
	.action(async (options) => {
		const { loadConfig, saveConfig, displayConfig } = await import('./cliConfig');
		
		if (options.show || Object.keys(options).length === 0) {
			displayConfig();
			return;
		}
		
		const config = loadConfig();
		
		if (options.randomize !== undefined) {
			config.randomize = options.randomize === 'true';
		}
		if (options.order !== undefined) {
			config.order = options.order;
		}
		if (options.range !== undefined) {
			config.range = options.range;
		}
		if (options.category !== undefined) {
			config.category = options.category;
		}
		if (options.startPrompt !== undefined) {
			config.startPrompt = options.startPrompt === 'true';
		}
		
		saveConfig(config);
	});

// Quiz Agent command - generate quiz using AI
program
	.command('quiz-agent')
	.description('Generate a new quiz using AI (requires llm tool)')
	.argument('[quiz-name]', 'Name for the new quiz (one word)')
	.argument('[quiz-description]', 'Description of what the quiz should cover')
	.action(async (quizName?: string, quizDescription?: string) => {
		await runQuizAgent(quizName, quizDescription);
	});

// Delete command - remove a quiz
program
	.command('delete')
	.description('Delete a quiz from the library')
	.argument('[quiz-name]', 'Name of the quiz to delete')
	.option('-q, --quiet', 'Skip confirmation prompt')
	.action(async (quizName?: string, options?: { quiet?: boolean }) => {
		await deleteQuizCLI(quizName, options);
	});

program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
	program.outputHelp();
}
