import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

interface QuizFile {
    name: string;
    path: string;
    title: string;
}

/**
 * Get all quiz files
 */
function getQuizFiles(): QuizFile[] {
    const quizDir = path.join(__dirname, '..', 'src', 'quiz');
    
    if (!fs.existsSync(quizDir)) {
        return [];
    }

    const files = fs.readdirSync(quizDir);
    const quizFiles: QuizFile[] = [];

    for (const file of files) {
        if (file.endsWith('.json')) {
            const filePath = path.join(quizDir, file);
            try {
                const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
                quizFiles.push({
                    name: file.replace('.json', ''),
                    path: filePath,
                    title: content.title || content.quiz || file.replace('.json', '')
                });
            } catch (error) {
                console.error(`Error reading ${file}:`, error);
            }
        }
    }

    return quizFiles;
}

/**
 * Display list of quizzes for selection
 */
function displayQuizList(quizzes: QuizFile[]): void {
    console.log('\n📚 Available Quizzes:\n');
    quizzes.forEach((quiz, index) => {
        console.log(`  ${index + 1}. ${quiz.title} (${quiz.name}.json)`);
    });
    console.log();
}

/**
 * Prompt for confirmation
 */
function confirmDeletion(quizName: string): Promise<boolean> {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question(`⚠️  Are you sure you want to delete "${quizName}"? (yes/no): `, (answer) => {
            rl.close();
            const normalized = answer.toLowerCase().trim();
            resolve(normalized === 'yes' || normalized === 'y');
        });
    });
}

/**
 * Prompt for quiz selection
 */
function selectQuiz(quizzes: QuizFile[]): Promise<QuizFile | null> {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise((resolve) => {
        rl.question('Enter the number of the quiz to delete (or "cancel" to abort): ', (answer) => {
            rl.close();
            
            if (answer.toLowerCase().trim() === 'cancel') {
                resolve(null);
                return;
            }

            const index = parseInt(answer.trim()) - 1;
            if (isNaN(index) || index < 0 || index >= quizzes.length) {
                console.log('❌ Invalid selection.');
                resolve(null);
                return;
            }

            resolve(quizzes[index]);
        });
    });
}

/**
 * Delete a quiz file
 */
function deleteQuizFile(filePath: string): void {
    fs.unlinkSync(filePath);
}

/**
 * Find quiz by name
 */
function findQuizByName(quizzes: QuizFile[], name: string): QuizFile | undefined {
    const normalized = name.toLowerCase().replace(/\.json$/, '');
    return quizzes.find(q => 
        q.name.toLowerCase() === normalized || 
        q.title.toLowerCase() === normalized
    );
}

/**
 * Main delete quiz function
 */
export async function deleteQuizCLI(quizName?: string, options?: { quiet?: boolean }): Promise<void> {
    const quiet = options?.quiet || false;
    const quizzes = getQuizFiles();

    if (quizzes.length === 0) {
        console.log('\n📭 No quizzes found.\n');
        return;
    }

    let quizToDelete: QuizFile | null = null;

    // Case 1: Quiz name provided
    if (quizName) {
        const found = findQuizByName(quizzes, quizName);
        
        if (!found) {
            console.log(`\n❌ Quiz "${quizName}" not found.\n`);
            displayQuizList(quizzes);
            return;
        }
        
        quizToDelete = found;
    }
    // Case 2: No quiz name - show selection
    else {
        displayQuizList(quizzes);
        quizToDelete = await selectQuiz(quizzes);
        
        if (!quizToDelete) {
            console.log('\n❌ Deletion cancelled.\n');
            return;
        }
    }

    // Confirm deletion unless quiet mode
    if (!quiet) {
        const confirmed = await confirmDeletion(quizToDelete.title);
        if (!confirmed) {
            console.log('\n❌ Deletion cancelled.\n');
            return;
        }
    }

    // Delete the file
    try {
        deleteQuizFile(quizToDelete.path);
        console.log(`\n✅ Successfully deleted "${quizToDelete.title}" (${quizToDelete.name}.json)\n`);
    } catch (error) {
        console.error(`\n❌ Error deleting quiz:`, error);
        if (error instanceof Error) {
            console.error('Details:', error.message);
        }
        console.log();
    }
}
