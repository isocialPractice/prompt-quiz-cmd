// prompt-quiz-cmd/src/cliMakeQuiz
// Create a new quiz via command-line interface

import * as readline from 'readline';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { QuizQuestion, QuizData } from './cliRunQuiz';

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
 */
async function saveCurrentQuiz(workDir: string): Promise<void> {
	const dataPath = join(workDir, 'src', 'data.json');
	
	if (!existsSync(dataPath)) {
		console.log('ℹ️  No current quiz to save.');
		return;
	}

	const quizData: QuizData = JSON.parse(readFileSync(dataPath, 'utf8'));
	let quizTitle = quizData.title;

	// Ensure quiz directory exists
	const quizDir = join(workDir, 'src', 'quiz');
	if (!existsSync(quizDir)) {
		mkdirSync(quizDir, { recursive: true });
		console.log(`📁 Created quiz directory: ${quizDir}`);
	}

	// Handle title
	if (!quizTitle) {
		const promptTitle = await askQuestion('Current quiz has no title. Enter a title to save it (or press Enter to skip): ');
		
		if (!promptTitle) {
			console.log('ℹ️  Skipping save of untitled quiz.');
			return;
		}
		
		quizTitle = sanitizeFileName(promptTitle);
		quizData.title = quizTitle;
		writeFileSync(dataPath, JSON.stringify(quizData, null, 2), 'utf8');
	}

	// Save quiz
	const savePath = join(quizDir, `${quizTitle}.json`);
	writeFileSync(savePath, JSON.stringify(quizData, null, 2), 'utf8');
	console.log(`✅ Current quiz saved as: ${quizTitle}.json\n`);
}

/**
 * Main function to create a new quiz
 */
export async function makeQuizCLI(): Promise<void> {
	console.log('\n📝 Make Quiz\n');
	console.log('═'.repeat(60) + '\n');
	
	const workDir = process.cwd();

	// Step 1 & 2: Save current quiz
	await saveCurrentQuiz(workDir);

	// Step 3: Prompt for new quiz title
	const newTitle = await askQuestion('Enter the title for the new quiz: ');
	
	if (!newTitle) {
		console.log('❌ Quiz creation cancelled (no title provided).');
		return;
	}

	const sanitizedTitle = sanitizeFileName(newTitle);
	console.log(`\n📚 Creating new quiz: ${sanitizedTitle}\n`);

	const questions: QuizQuestion[] = [];
	let questionNumber = 1;

	// Step 4-7: Collect questions
	console.log('Add questions to your quiz (type "done" when finished)\n');
	
	while (true) {
		console.log(`─`.repeat(60));
		const question = await askQuestion(`\nQuestion ${questionNumber}: (or "done" to finish)\n> `);
		
		if (!question || question.toLowerCase() === 'done') {
			break;
		}

		// Ask if multiple choice
		const isMultipleChoice = await askQuestion('Is this multiple choice? (yes/no, default: no): ');
		const multipleChoice = isMultipleChoice.toLowerCase() === 'yes' || isMultipleChoice.toLowerCase() === 'y';
		
		let answers: string[] = [];

		if (multipleChoice) {
			// Multiple choice
			console.log('\n📋 Multiple Choice Question');
			const correctAnswer = await askQuestion('Enter the CORRECT answer: ');
			
			if (!correctAnswer) {
				console.log('⚠️  Skipping question (no correct answer provided).');
				continue;
			}

			answers.push(correctAnswer);

			// Collect wrong answers
			console.log('Enter wrong answers (you need at least 2, up to 4 total):');
			while (answers.length < 5) {
				const wrongAnswer = await askQuestion(`Wrong answer ${answers.length} (or "done" if finished): `);
				
				if (!wrongAnswer || wrongAnswer.toLowerCase() === 'done') {
					if (answers.length < 2) {
						console.log('⚠️  You need at least 1 wrong answer for multiple choice.');
						continue;
					}
					break;
				}
				
				answers.push(wrongAnswer);
			}
		} else {
			// Text input - multiple correct answers
			console.log('\n✍️  Text Input Question');
			console.log('Enter correct answer(s) separated by commas:');
			const answersInput = await askQuestion('Answers: ');
			
			if (!answersInput) {
				console.log('⚠️  Skipping question (no answers provided).');
				continue;
			}

			answers = answersInput.split(',').map(a => a.trim()).filter(a => a.length > 0);
		}

		// Prompt for category
		const category = await askQuestion('Category (or "all" for all categories, default: General): ');
		const finalCategory = !category || category.toLowerCase() === 'all' ? 'General' : category;

		// Prompt for hints
		console.log('Enter hints separated by commas (or press Enter to skip):');
		const hintsInput = await askQuestion('Hints: ');
		
		const hints = hintsInput
			? hintsInput.split(',').map(h => h.trim()).filter(h => h.length > 0)
			: ['Think carefully about the question', 'Consider the context'];

		// Add question
		questions.push({
			id: questionNumber,
			question: question,
			answer: answers,
			hints: hints,
			category: finalCategory,
			multipleChoice: multipleChoice
		});

		console.log(`✅ Question ${questionNumber} added successfully.\n`);
		questionNumber++;
	}

	if (questions.length === 0) {
		console.log('❌ No questions were added. Quiz creation cancelled.');
		return;
	}

	// Step 8: Generate new data.json
	const newQuizData: QuizData = {
		title: sanitizedTitle,
		quiz: questions
	};

	// Ensure src directory exists
	const srcDir = join(workDir, 'src');
	if (!existsSync(srcDir)) {
		mkdirSync(srcDir, { recursive: true });
	}

	const dataPath = join(srcDir, 'data.json');
	writeFileSync(dataPath, JSON.stringify(newQuizData, null, 2), 'utf8');

	console.log(`\n${'═'.repeat(60)}`);
	console.log(`✅ New quiz "${sanitizedTitle}" created successfully!`);
	console.log(`   - ${questions.length} question${questions.length !== 1 ? 's' : ''} added`);
	console.log(`   - Saved to: ${dataPath}`);
	console.log(`${'═'.repeat(60)}\n`);
	console.log('💡 Run "node out/cli.js quiz" to start taking your new quiz!');
}
