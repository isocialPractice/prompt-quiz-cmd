import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

interface QuizItem {
    question: string;
    answer: string;
    hint: string;
}

interface LLMSchemaResponse {
    items: QuizItem[];
}

interface Quiz {
    title: string;
    quiz: Array<{
        id: number;
        question: string;
        answer: string[];
        hints: string[];
        category: string;
        multipleChoice: boolean;
    }>;
}

/**
 * Check if a template exists in llm
 */
function templateExists(templateName: string): boolean {
    try {
        const output = execSync('llm templates list', { encoding: 'utf-8' });
        return output.includes(templateName);
    } catch (error) {
        console.error('Error checking templates:', error);
        return false;
    }
}

/**
 * Create the quiz-name-from-description template if it doesn't exist
 */
function ensureQuizNameTemplate(): void {
    if (!templateExists('quiz-name-from-description')) {
        const templatePrompt = 'Summarize the following description into a one word title or file name. IMPORTANT - the response can have no space characters, and MUST BE ONE WORD. - $input';
        try {
            execSync(`llm "${templatePrompt}" --save quiz-name-from-description`, { 
                stdio: 'inherit'
            });
            console.log('✓ Created template: quiz-name-from-description');
        } catch (error) {
            console.error('Error creating quiz-name template:', error);
        }
    }
}

/**
 * Create the quiz-description-from-name template if it doesn't exist
 */
function ensureQuizDescriptionTemplate(): void {
    if (!templateExists('quiz-description-from-name')) {
        const templatePrompt = 'Create a quiz covering the basics for - $input';
        try {
            execSync(`llm "${templatePrompt}" --save quiz-description-from-name`, { 
                stdio: 'inherit'
            });
            console.log('✓ Created template: quiz-description-from-name');
        } catch (error) {
            console.error('Error creating quiz-description template:', error);
        }
    }
}

/**
 * Sanitize special characters for shell commands
 */
function sanitizeForShell(input: string): string {
    // Escape double quotes and other special characters
    return input.replace(/"/g, '\\"').replace(/\$/g, '\\$').replace(/`/g, '\\`');
}

/**
 * Generate quiz name from description using llm
 */
function generateQuizName(description: string): string {
    ensureQuizNameTemplate();
    
    try {
        const sanitized = sanitizeForShell(description);
        const cmd = `llm -t quiz-name-from-description "${sanitized}"`;
        const result = execSync(cmd, { encoding: 'utf-8' });
        return result.trim().replace(/\s+/g, '-').toLowerCase();
    } catch (error) {
        console.error('Error generating quiz name:', error);
        throw error;
    }
}

/**
 * Prompt user for missing information
 */
async function promptForMissingInfo(): Promise<{ name: string; description: string }> {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    const question = (prompt: string): Promise<string> => {
        return new Promise((resolve) => {
            rl.question(prompt, (answer) => {
                resolve(answer);
            });
        });
    };

    console.log('\nNo name was passed for the quiz. What should the new quiz focus on?');
    const name = await question('Quiz topic: ');
    
    console.log('\nLastly, any additional details you would like the new quiz to focus on?');
    console.log('(Leave blank to use just the topic name)');
    const description = await question('Additional details: ');
    
    rl.close();
    
    return {
        name: name.trim(),
        description: description.trim() || `Create a quiz covering the basics for - ${name.trim()}`
    };
}

/**
 * Convert LLM schema response to quiz format
 */
function convertToQuizFormat(llmResponse: LLMSchemaResponse, quizName: string): Quiz {
    return {
        title: quizName,
        quiz: llmResponse.items.map((item, index) => ({
            id: index + 1,
            question: item.question,
            answer: [item.answer],
            hints: [item.hint],
            category: quizName,
            multipleChoice: false
        }))
    };
}

/**
 * Create quiz object template for a single question
 */
function quizAgentTemplate(obj: QuizItem, index: number, quizName: string): string {
    return `    {
      "id": ${index + 1},
      "question": ${JSON.stringify(obj.question)},
      "answer": [
        ${JSON.stringify(obj.answer)}
      ],
      "hints": [
        ${JSON.stringify(obj.hint)}
      ],
      "category": ${JSON.stringify(quizName)},
      "multipleChoice": false
    }`;
}

/**
 * Save quiz to file with proper formatting
 */
function saveQuiz(quiz: Quiz, filename: string): string {
    // Use path relative to project root, not __dirname (which points to out/ folder)
    const projectRoot = path.join(__dirname, '..');
    const quizDir = path.join(projectRoot, 'src', 'quiz');
    if (!fs.existsSync(quizDir)) {
        fs.mkdirSync(quizDir, { recursive: true });
    }

    const filepath = path.join(quizDir, filename);
    
    // Build the quiz file manually with proper formatting
    let content = `{\n  "title": ${JSON.stringify(quiz.title)},\n  "quiz": [\n`;
    
    // Add each quiz question object
    quiz.quiz.forEach((item, index) => {
        const itemObj = {
            id: item.id,
            question: item.question,
            answer: item.answer,
            hints: item.hints,
            category: item.category,
            multipleChoice: item.multipleChoice
        };
        
        content += JSON.stringify(itemObj, null, 4)
            .split('\n')
            .map(line => '    ' + line)
            .join('\n');
        
        // Add comma if not last item
        if (index < quiz.quiz.length - 1) {
            content += ',';
        }
        content += '\n';
    });
    
    content += '  ]\n}';
    
    // Clean up any trailing commas before closing brackets (safety measure)
    content = content.replace(/,(\s*[\]}])/g, '$1');
    
    fs.writeFileSync(filepath, content);
    return filepath;
}

/**
 * Main quiz agent function
 */
export async function runQuizAgent(quizName?: string, quizDescription?: string): Promise<void> {
    console.log('\n🤖 Quiz Agent - Generating quiz using AI...\n');

    let finalName = quizName;
    let finalDescription = quizDescription;

    // Case 1: No arguments provided - prompt user
    if (!quizName && !quizDescription) {
        const userInput = await promptForMissingInfo();
        finalName = userInput.name;
        finalDescription = userInput.description;
    }
    // Case 2: Only description provided - generate name from description
    else if (!quizName && quizDescription) {
        console.log('Generating quiz name from description...');
        finalName = generateQuizName(quizDescription);
        finalDescription = quizDescription;
    }
    // Case 3: Only name provided - use template for description
    else if (quizName && !quizDescription) {
        ensureQuizDescriptionTemplate();
        finalName = quizName;
        finalDescription = `Create a quiz covering the basics for - ${quizName}`;
    }
    // Case 4: Both provided - use as-is
    else {
        finalName = quizName!;
        finalDescription = quizDescription!;
    }

    console.log(`\n📝 Quiz Name: ${finalName}`);
    console.log(`📋 Description: ${finalDescription}\n`);

    // Generate quiz using llm with schema-multi
    console.log('Calling LLM to generate quiz questions...');
    
    try {
        const sanitized = sanitizeForShell(finalDescription);
        const schema = 'question, answer, hint';
        const cmd = `llm --schema-multi "${schema}" "${sanitized}"`;
        
        console.log('Executing:', cmd);
        const result = execSync(cmd, { encoding: 'utf-8' });
        
        // Parse the JSON response
        const llmResponse: LLMSchemaResponse = JSON.parse(result);
        
        // Convert to quiz format
        const quiz = convertToQuizFormat(llmResponse, finalName!);
        
        // Save to file
        const filename = `${finalName!.toLowerCase().replace(/\s+/g, '-')}.json`;
        const filepath = saveQuiz(quiz, filename);
        
        console.log(`\n✅ Quiz generated successfully!`);
        console.log(`📁 Saved to: ${filepath}`);
        console.log(`\n📊 Generated ${quiz.quiz.length} questions\n`);
        
        // Show first question as preview
        if (quiz.quiz.length > 0) {
            console.log('Preview of first question:');
            console.log(`Q: ${quiz.quiz[0].question}`);
            console.log(`A: ${quiz.quiz[0].answer.join(', ')}`);
            console.log(`💡 Hint: ${quiz.quiz[0].hints.join(', ')}\n`);
        }
        
    } catch (error) {
        console.error('\n❌ Error generating quiz:', error);
        if (error instanceof Error) {
            console.error('Details:', error.message);
        }
        throw error;
    }
}
