// prompt-quiz-cmd/src/cliConfig
// Configuration file handler for CLI

import { existsSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

export interface QuizConfig {
	randomize?: boolean;
	order?: 'order' | 'reverse';
	range?: string;
	category?: string;
	startPrompt?: boolean;
}

/**
 * Get the config file path
 * Looks in current directory first, then home directory
 */
function getConfigPath(): string {
	// Check current directory first
	const localConfig = join(process.cwd(), '.prompt-quiz.json');
	if (existsSync(localConfig)) {
		return localConfig;
	}
	
	// Use home directory
	return join(homedir(), '.prompt-quiz.json');
}

/**
 * Load configuration from file
 */
export function loadConfig(): QuizConfig {
	const configPath = getConfigPath();
	
	if (!existsSync(configPath)) {
		return getDefaultConfig();
	}
	
	try {
		const configData = readFileSync(configPath, 'utf8');
		return { ...getDefaultConfig(), ...JSON.parse(configData) };
	} catch (error) {
		console.warn(`Warning: Could not read config file: ${error}`);
		return getDefaultConfig();
	}
}

/**
 * Save configuration to file
 */
export function saveConfig(config: QuizConfig): void {
	const configPath = getConfigPath();
	
	try {
		writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
		console.log(`✅ Configuration saved to: ${configPath}`);
	} catch (error) {
		console.error(`❌ Error saving config: ${error}`);
	}
}

/**
 * Get default configuration
 */
export function getDefaultConfig(): QuizConfig {
	return {
		randomize: false,
		order: 'order',
		range: '0',
		category: 'All Categories',
		startPrompt: true
	};
}

/**
 * Display current configuration
 */
export function displayConfig(): void {
	const config = loadConfig();
	const configPath = getConfigPath();
	
	console.log('\n⚙️  Current Configuration\n');
	console.log('═'.repeat(60));
	console.log(`Config file: ${configPath}`);
	console.log('─'.repeat(60));
	console.log(`Randomize:    ${config.randomize}`);
	console.log(`Order:        ${config.order}`);
	console.log(`Range:        ${config.range}`);
	console.log(`Category:     ${config.category}`);
	console.log(`Start Prompt: ${config.startPrompt}`);
	console.log('═'.repeat(60) + '\n');
}
