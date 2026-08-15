/** Datos que el motor determinista entrega al generador de contenido. */
export interface PuzzleGenerationInput {
	readonly solution: string;
	readonly mechanism: string;
	readonly puzzleType: string;
	readonly projectName?: string;
	readonly projectDescription?: string;
	readonly theme?: string;
	readonly ageRange?: string;
	readonly difficulty?: string;
	readonly estimatedDuration?: number;
	readonly locationName?: string;
	readonly locationDescription?: string;
	readonly destinationName?: string;
	readonly complementaryInformation?: string;
}

/** Contexto limpio: los campos opcionales vacíos no forman parte del contexto. */
export interface PuzzleGenerationContext {
	readonly solution: string;
	readonly mechanism: string;
	readonly puzzleType: string;
	readonly projectName?: string;
	readonly projectDescription?: string;
	readonly theme?: string;
	readonly ageRange?: string;
	readonly difficulty?: string;
	readonly estimatedDuration?: number;
	readonly locationName?: string;
	readonly locationDescription?: string;
	readonly destinationName?: string;
	readonly complementaryInformation?: string;
}

export type GenerationAudience = 'participant' | 'monitor';

export interface ParticipantContent {
	readonly introduction: string;
	readonly instructions: string;
	readonly hints: readonly string[];
}

export interface MonitorContent {
	readonly howItWorks: string;
	readonly setupInstructions: string;
	readonly solution: string;
	readonly validation: string;
	readonly notes: readonly string[];
}

/** Forma única que deben devolver los proveedores LLM. */
export interface StructuredGenerationOutput {
	readonly title: string;
	readonly participant: ParticipantContent;
	readonly monitor: MonitorContent;
	readonly warnings: readonly string[];
}
