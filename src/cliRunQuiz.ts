// prompt-quiz-cmd/src/cliRunQuiz
// Run a quiz in command-line interface

import * as readline from 'readline';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

export interface QuizQuestion {
	id: number;
	question: string;
	answer: string[];
	hints: string[];
	category: string;
	multipleChoice: boolean;
}

export interface QuizData {
	title?: string;
	quiz: QuizQuestion[];
}

export interface QuizOptions {
	randomize?: boolean;
	order?: string;
	range?: string;
	category?: string;
	prompt?: boolean;
}

/**
 * Parse the range setting and return start and end indices
 */
function parseRange(rangeStr: string, totalQuestions: number): { start: number; end: number } {
	const trimmed = rangeStr.trim();
	
	if (trimmed === "0" || trimmed === "") {
		return { start: 0, end: totalQuestions };
	}
	
	if (trimmed.includes("-")) {
		const parts = trimmed.split("-");
		if (parts.length === 2) {
			const start = Math.max(1, parseInt(parts[0], 10)) - 1;
			const end = Math.min(totalQuestions, parseInt(parts[1], 10));
			return { start, end };
		}
	}
	
	const count = parseInt(trimmed, 10);
	if (!isNaN(count) && count > 0) {
		return { start: 0, end: Math.min(count, totalQuestions) };
	}
	
	return { start: 0, end: totalQuestions };
}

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
			resolve(answer);
		});
	});
}

/**
 * Display multiple choice options and get selection
 */
async function askMultipleChoice(question: string, options: string[]): Promise<string> {
	console.log(`\n${question}\n`);
	options.forEach((option, index) => {
		console.log(`  ${index + 1}. ${option}`);
	});
	
	const answer = await askQuestion('\nEnter your choice (number): ');
	const choice = parseInt(answer, 10) - 1;
	
	if (choice >= 0 && choice < options.length) {
		return options[choice];
	}
	
	return '';
}

/**
 * Main quiz runner for CLI
 */
export async function runQuizCLI(options: QuizOptions): Promise<void> {
	// Load config file and merge with command-line options
	const { loadConfig } = await import('./cliConfig');
	const config = loadConfig();
	
	// Command-line options override config file
	const finalOptions: QuizOptions = {
		randomize: options.randomize !== undefined ? options.randomize : config.randomize,
		order: options.order || config.order,
		range: options.range || config.range,
		category: options.category || config.category,
		prompt: options.prompt !== undefined ? options.prompt : config.startPrompt
	};
	
	// Find data.json - look in src folder or current directory
	let dataPath = join(process.cwd(), 'src', 'data.json');
	
	if (!existsSync(dataPath)) {
		dataPath = join(process.cwd(), 'data.json');
	}
	
	if (!existsSync(dataPath)) {
		console.error(`❌ Quiz data file not found at: ${dataPath}`);
		console.error('   Make sure you are in the correct directory or run "node out/cli.js make" to create a quiz.');
		return;
	}

	let quizData: QuizData;
	try {
		quizData = JSON.parse(readFileSync(dataPath, 'utf8'));
	} catch (error) {
		console.error(`❌ Error reading quiz data: ${error}`);
		return;
	}
	
	// Show start prompt if enabled
	if (finalOptions.prompt !== false) {
		const start = await askQuestion('Start the quiz? (yes/no): ');
		if (start.toLowerCase() !== 'yes' && start.toLowerCase() !== 'y') {
			console.log('Quiz cancelled.');
			return;
		}
	}
	
	console.log(`\n📚 Starting quiz: ${quizData.title || 'Untitled Quiz'}\n`);
	
	// Start with all questions
	let questions = [...quizData.quiz];
	
	// Apply category filtering
	if (finalOptions.category && finalOptions.category !== 'All Categories') {
		questions = questions.filter(q => q.category === finalOptions.category);
		
		if (questions.length === 0) {
			console.error(`❌ No questions found for category "${finalOptions.category}".`);
			return;
		}
	}
	
	// Apply ordering (before range)
	if (!finalOptions.randomize) {
		if (finalOptions.order === 'reverse') {
			questions.reverse();
		}
	}
	
	// Apply range filtering
	const { start, end } = parseRange(finalOptions.range || '0', questions.length);
	questions = questions.slice(start, end);
	
	// Apply randomization last
	if (finalOptions.randomize) {
		questions.sort(() => Math.random() - 0.5);
	}
	
	const totalQuestions = questions.length;
	
	if (totalQuestions === 0) {
		console.log('⚠️  No questions available with the current settings.');
		return;
	}
	
	let correctAnswers = 0;
	
	// Ask each question
	for (let i = 0; i < totalQuestions; i++) {
		const question = questions[i];
		console.log(`\n${'─'.repeat(60)}`);
		console.log(`Question ${i + 1} of ${totalQuestions} [${question.category}]`);
		console.log(`${'─'.repeat(60)}\n`);
		
		if (question.multipleChoice) {
			// Multiple choice question
			const shuffledAnswers = [...question.answer].sort(() => Math.random() - 0.5);
			const correctAnswer = question.answer[0];
			
			const userAnswer = await askMultipleChoice(question.question, shuffledAnswers);
			
			if (!userAnswer) {
				console.log('\n⏹️  Quiz ended.');
				break;
			}
			
			if (userAnswer === correctAnswer) {
				correctAnswers++;
				console.log('✅ Correct!\n');
			} else {
				console.log(`❌ Incorrect. The correct answer is: ${correctAnswer}\n`);
			}
		} else {
			// Text input question
			let hintUsed = false;
			let userAnswer = '';
			
			do {
				userAnswer = await askQuestion(`${question.question}\n(Type "hint" for a hint, or "exit" to quit)\nYour answer: `);
				
				if (userAnswer.toLowerCase() === 'exit') {
					console.log(`\n⏹️  Quiz ended. You got ${correctAnswers} out of ${i} correct so far.`);
					return;
				}
				
				if (userAnswer.toLowerCase() === 'hint') {
					const hintIndex = Math.floor(Math.random() * question.hints.length);
					console.log(`\n💡 Hint: ${question.hints[hintIndex]}\n`);
					hintUsed = true;
					continue;
				}
				
				break;
			} while (true);
			
			// Check answer
			const normalizedUserAnswer = userAnswer.toLowerCase().trim();
			let isCorrect = false;
			
			for (const ans of question.answer) {
				const normalizedCorrectAnswer = ans.toLowerCase().trim();
				if (normalizedUserAnswer === normalizedCorrectAnswer || 
						normalizedUserAnswer.includes(normalizedCorrectAnswer) ||
						normalizedCorrectAnswer.includes(normalizedUserAnswer)) {
					isCorrect = true;
					break;
				}
			}
			
			if (isCorrect) {
				correctAnswers++;
				console.log('✅ Correct!\n');
			} else {
				console.log(`❌ Incorrect. The correct answer is: ${question.answer[0]}\n`);
			}
		}
		
		// Brief pause between questions
		await new Promise(resolve => setTimeout(resolve, 500));
	}
	
	// Show final score
	const percentage = Math.round((correctAnswers / totalQuestions) * 100);
	console.log(`\n${'═'.repeat(60)}`);
	console.log(`🎉 Quiz Completed!`);
	console.log(`${'═'.repeat(60)}`);
	console.log(`Score: ${correctAnswers} out of ${totalQuestions} correct (${percentage}%)`);
	
	if (percentage === 100) {
		console.log('🌟 Perfect score! Excellent work!');
	} else if (percentage >= 80) {
		console.log('👏 Great job! You really know your stuff!');
	} else if (percentage >= 60) {
		console.log('👍 Good effort! Keep practicing!');
	} else {
		console.log('💪 Keep learning! Try again to improve your score!');
	}
	console.log(`${'═'.repeat(60)}\n`);
}
