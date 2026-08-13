import type {
	Difficulty,
	PuzzleGenerationInput,
	PuzzleGenerationResult,
	PuzzleHint,
	PuzzleMaterial,
	ValidationResult
} from './types';

export const allDifficulties: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

export function requireSolution(input: PuzzleGenerationInput<unknown>): ValidationResult {
	const issues = input.solution.trim()
		? []
		: [{ severity: 'error' as const, code: 'solution.required', message: 'La solución es obligatoria.' }];
	return { valid: issues.length === 0, issues };
}

export function material(
	id: string,
	type: PuzzleMaterial['type'],
	title: string,
	text: string,
	options: Pick<PuzzleMaterial, 'placement' | 'printable'> = { printable: true }
): PuzzleMaterial {
	return { id, type, title, content: { text }, printable: options.printable, placement: options.placement };
}

export function standardHints(hints: [string, string, string]): PuzzleHint[] {
	return hints.map((content, index) => ({ id: `hint-${index + 1}`, level: (index + 1) as 1 | 2 | 3, content }));
}

export function organizerMaterial(
	templateName: string,
	input: PuzzleGenerationInput<unknown>,
	result: PuzzleGenerationResult,
	details: string[] = []
): PuzzleMaterial {
	const locationId = input.context?.externalClueLocationId;
	const locationName = locationId ? input.context?.locationNames?.[locationId] ?? locationId : 'Sin asignar';
	const namedLocation = (id?: string) => id ? input.context?.locationNames?.[id] ?? id : 'Sin asignar';
	const text = [
		`Plantilla: ${templateName}`,
		`Dificultad: ${input.difficulty}`,
		`Inicio: ${namedLocation(input.context?.startLocationId)}`,
		`Destino: ${namedLocation(input.context?.destinationLocationId)}`,
		`Solución original: ${input.solution}`,
		`Prueba generada: ${result.puzzleContent}`,
		`Configuración: ${JSON.stringify(input.config)}`,
		...details,
		`Cómo resolver: ${result.instructions ?? 'Reconstruir la solución a partir de la prueba.'}`,
		`Colocar pista externa en: ${locationName}`
	].join('\n');
	return material('organizer-card', 'organizer_card', 'Ficha del monitor', text, { printable: true });
}
