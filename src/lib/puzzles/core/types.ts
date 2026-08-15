export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type PuzzleCategory = 'cipher' | 'code' | 'spatial' | 'assembly' | 'wordplay' | 'custom';

export type MaterialType =
	| 'main_clue'
	| 'external_clue'
	| 'decoder'
	| 'hint'
	| 'solution'
	| 'organizer_card'
	| 'participant_card'
	| 'qr'
	| 'map_fragment'
	| 'cutout';

export type FieldType = 'text' | 'textarea' | 'number' | 'boolean' | 'select';

export interface PuzzleFieldOption {
	label: string;
	value: string | number | boolean;
}

export interface PuzzleFieldDefinition {
	key: string;
	label: string;
	type: FieldType;
	defaultValue: unknown;
	required?: boolean;
	description?: string;
	placeholder?: string;
	min?: number;
	max?: number;
	options?: PuzzleFieldOption[];
}

export interface PuzzleTemplateMetadata {
	id: string;
	name: string;
	description: string;
	category: PuzzleCategory;
	supportedDifficulties: Difficulty[];
	fields: PuzzleFieldDefinition[];
}

export interface PuzzleGenerationInput<TConfig> {
	solution: string;
	difficulty: Difficulty;
	theme?: string;
	config: TConfig;
	context?: PuzzleGenerationContext;
}

export interface PuzzleGenerationContext {
	startLocationId?: string;
	destinationLocationId?: string;
	externalClueLocationId?: string;
	locationNames?: Record<string, string>;
	supplementaryInfo?: string;
}

export interface PuzzleGenerationResult {
	solution: string;
	puzzleContent: string;
	instructions?: string;
	metadata?: Record<string, unknown>;
}

export interface PuzzleHint {
	id: string;
	level: 1 | 2 | 3;
	content: string;
}

export interface MaterialPlacement {
	locationId?: string;
	instructions?: string;
}

export interface MaterialContent {
	text: string;
	data?: Record<string, unknown>;
}

export interface PuzzleMaterial {
	id: string;
	type: MaterialType;
	title: string;
	content: MaterialContent;
	placement?: MaterialPlacement;
	printable: boolean;
}

export interface ValidationIssue {
	severity: 'error' | 'warning';
	code: string;
	message: string;
	entityId?: string;
}

export interface ValidationResult {
	valid: boolean;
	issues: ValidationIssue[];
}

export interface GeneratedPuzzle<TResult extends PuzzleGenerationResult = PuzzleGenerationResult> {
	result: TResult;
	hints: PuzzleHint[];
	materials: PuzzleMaterial[];
}

export interface PuzzleTemplate<TConfig, TResult extends PuzzleGenerationResult> {
	metadata: PuzzleTemplateMetadata;
	validate(input: PuzzleGenerationInput<TConfig>): ValidationResult;
	generate(input: PuzzleGenerationInput<TConfig>): TResult;
	generateHints(input: PuzzleGenerationInput<TConfig>, result: TResult): PuzzleHint[];
	generateMaterials(input: PuzzleGenerationInput<TConfig>, result: TResult): PuzzleMaterial[];
	decode?(result: TResult, config: TConfig): string;
	validateAnswer?(submittedAnswer: string, expectedAnswer: string): boolean;
}

export interface AnswerNormalizationOptions {
	ignoreAccents?: boolean;
	ignoreSpaces?: boolean;
	ignorePunctuation?: boolean;
	caseInsensitive?: boolean;
}
