// prompt-quiz-cmd/src/cliLoadQuiz
// Load a saved quiz via command-line interface

import * as readline from 'readline';
import { existsSync, readFileSync, writeFileSync, readdirSync, copyFileSync } from 'fs';
import { join, basename } from 'path';
import { QuizData } from './cliRunQuiz';

/**
 * Ask a question and return the answer
 */
function askQuestion(query: string): Promise<string> {
	const rl = readline.createInterface({
		input: process.stdin,
		output: process.stdout
	});

	return new Promise(resolve => {
		rl.question(query, (answer) => {
			rl.close();
			resolve(answer.trim());
		});
	});
}

/**
 * Sanitize filename for cross-platform compatibility
 */
function sanitizeFileName(name: string): string {
	let sanitized = name.replace(/\s+/g, '-');
	sanitized = sanitized.replace(/[<>:"/\\|?*]/g, '');
	
	if (!sanitized || sanitized.length === 0) {
		return 'untitled-quiz';
	}
	
	return sanitized;
}

/**
 * Save the current quiz if it exists
 * Returns true if user was just prompted for a title (so we should exit instead of showing list)
 */
async function saveCurrentQuiz(workDir: string): Promise<boolean> {
	const dataPath = join(workDir, 'src', 'data.json');
	
	if (!existsSync(dataPath)) {
		return false;
	}

	const quizData: QuizData = JSON.parse(readFileSync(dataPath, 'utf8'));
	let quizTitle = quizData.title;
	let userWasPrompted = false;

	// Ensure quiz directory exists
	const quizDir = join(workDir, 'src', 'quiz');

	// Handle title
	if (!quizTitle) {
		const promptTitle = await askQuestion('Current quiz has no title. Enter a title to save it (or press Enter to skip): ');
		
		if (!promptTitle) {
			console.log('ℹ️  Skipping save of untitled quiz.\n');
			return false;
		}
		
		quizTitle = sanitizeFileName(promptTitle);
		quizData.title = quizTitle;
		writeFileSync(dataPath, JSON.stringify(quizData, null, 2), 'utf8');
		userWasPrompted = true;
	}

	// Save quiz
	const savePath = join(quizDir, `${quizTitle}.json`);
	writeFileSync(savePath, JSON.stringify(quizData, null, 2), 'utf8');
	console.log(`✅ Current quiz saved as: ${quizTitle}.json\n`);
	
	return userWasPrompted;
}

/**
 * List all available quizzes
 */
export async function listQuizzesCLI(): Promise<void> {
	const workDir = process.cwd();
	const quizDir = join(workDir, 'src', 'quiz');
	const dataPath = join(workDir, 'src', 'data.json');
	
	// Check for current quiz
	let currentQuizName = 'None';
	if (existsSync(dataPath)) {
		try {
			const quizData: QuizData = JSON.parse(readFileSync(dataPath, 'utf8'));
			currentQuizName = quizData.title || 'Untitled';
		} catch (error) {
			// Ignore errors reading current quiz
		}
	}
	
	if (!existsSync(quizDir)) {
		console.log('❌ No saved quizzes found. Quiz directory does not exist.');
		console.log('💡 Run "node out/cli.js make" to create your first quiz!');
		return;
	}

	const files = readdirSync(quizDir).filter(f => f.endsWith('.json'));

	if (files.length === 0) {
		console.log('❌ No saved quizzes found.');
		console.log('💡 Run "node out/cli.js make" to create your first quiz!');
		return;
	}

	console.log(`\n📌 Current Quiz: ${currentQuizName}\n`);
	console.log('📚 Available Quizzes:\n');
	console.log('═'.repeat(60));
	
	files.forEach((file, index) => {
		const name = basename(file, '.json');
		const filePath = join(quizDir, file);
		
		try {
			const quizData: QuizData = JSON.parse(readFileSync(filePath, 'utf8'));
			const questionCount = quizData.quiz.length;
			console.log(`${index + 1}. ${name} (${questionCount} question${questionCount !== 1 ? 's' : ''})`);
		} catch (error) {
			console.log(`${index + 1}. ${name} (Error reading file)`);
		}
	});
	
	console.log('═'.repeat(60));
	console.log('\n💡 Run "node out/cli.js load" to load a quiz');
}

/**
 * Main function to load a saved quiz
 */
export async function loadQuizCLI(quizName?: string): Promise<void> {
	console.log('\n📂 Load Quiz\n');
	console.log('═'.repeat(60) + '\n');
	
	const workDir = process.cwd();
	const quizDir = join(workDir, 'src', 'quiz');

	// Step 1 & 2: Save current quiz and check if we should just return
	const userWasPromptedForTitle = await saveCurrentQuiz(workDir);
	
	// If user was just prompted for a title, they're already working with it - no need to load another
	if (userWasPromptedForTitle) {
		console.log('💡 Quiz saved! Run "node out/cli.js load" again to load a different quiz.');
		return;
	}

	// If quiz name was provided, load it directly
	if (quizName) {
		if (!existsSync(quizDir)) {
			console.log('❌ No saved quizzes found. Quiz directory does not exist.');
			console.log('💡 Run "node out/cli.js make" to create your first quiz!');
			return;
		}

		const files = readdirSync(quizDir).filter(f => f.endsWith('.json'));
		
		if (files.length === 0) {
			console.log('❌ No saved quizzes found.');
			console.log('💡 Run "node out/cli.js make" to create your first quiz!');
			return;
		}

		// Check if input is a number (quiz index)
		const quizIndex = parseInt(quizName, 10);
		let sourcePath: string;
		let quizTitle: string;

		if (!isNaN(quizIndex) && quizIndex >= 1 && quizIndex <= files.length) {
			// Load by index
			const selectedFile = files[quizIndex - 1];
			sourcePath = join(quizDir, selectedFile);
			quizTitle = basename(selectedFile, '.json');
			console.log(`✅ Load quiz as: ${selectedFile}\n`);
		} else {
			// Load by name
			const sanitized = sanitizeFileName(quizName);
			const quizFile = `${sanitized}.json`;
			sourcePath = join(quizDir, quizFile);

			if (!existsSync(sourcePath)) {
				console.log(`❌ Quiz "${quizName}" not found.`);
				console.log('\n💡 Available quizzes:');
				await listQuizzesCLI();
				return;
			}
			
			quizTitle = sanitized;
		}

		// Load the specified quiz
		const destPath = join(workDir, 'src', 'data.json');
		copyFileSync(sourcePath, destPath);

		console.log(`${'═'.repeat(60)}`);
		console.log(`✅ Quiz "${quizTitle}" loaded successfully!`);
		console.log(`   - Loaded from: ${sourcePath}`);
		console.log(`   - Active quiz: ${destPath}`);
		console.log(`${'═'.repeat(60)}\n`);
		console.log('💡 Run "node out/cli.js quiz" to start taking this quiz!');
		return;
	}

	// Step 3: List available quizzes for interactive selection
	if (!existsSync(quizDir)) {
		console.log('❌ No saved quizzes found. Quiz directory does not exist.');
		console.log('💡 Run "node out/cli.js make" to create your first quiz!');
		return;
	}

	const files = readdirSync(quizDir).filter(f => f.endsWith('.json'));

	if (files.length === 0) {
		console.log('❌ No saved quizzes found.');
		console.log('💡 Run "node out/cli.js make" to create your first quiz!');
		return;
	}

	console.log('Available quizzes:\n');
	
	files.forEach((file, index) => {
		const name = basename(file, '.json');
		const filePath = join(quizDir, file);
		
		try {
			const quizData: QuizData = JSON.parse(readFileSync(filePath, 'utf8'));
			const questionCount = quizData.quiz.length;
			console.log(`  ${index + 1}. ${name} (${questionCount} question${questionCount !== 1 ? 's' : ''})`);
		} catch (error) {
			console.log(`  ${index + 1}. ${name} (Error reading file)`);
		}
	});

	// Prompt for selection
	const selection = await askQuestion('\nSelect a quiz number (or press Enter to cancel): ');

	if (!selection) {
		console.log('Load quiz cancelled.');
		return;
	}

	const selectedIndex = parseInt(selection, 10) - 1;

	if (isNaN(selectedIndex) || selectedIndex < 0 || selectedIndex >= files.length) {
		console.log('❌ Invalid selection.');
		return;
	}

	// Step 4: Copy selected quiz to data.json
	const selectedFile = files[selectedIndex];
	const sourcePath = join(quizDir, selectedFile);
	const destPath = join(workDir, 'src', 'data.json');

	copyFileSync(sourcePath, destPath);

	const name = basename(selectedFile, '.json');
	console.log(`\n${'═'.repeat(60)}`);
	console.log(`✅ Quiz "${name}" loaded successfully!`);
	console.log(`   - Loaded from: ${sourcePath}`);
	console.log(`   - Active quiz: ${destPath}`);
	console.log(`${'═'.repeat(60)}\n`);
	console.log('💡 Run "node out/cli.js quiz" to start taking this quiz!');
}
