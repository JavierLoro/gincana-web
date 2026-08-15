import { z } from 'zod';
import type { StructuredGenerationOutput } from './contracts';
import { structuredGenerationOutputSchema } from './schema';

export interface ValidGenerationOutput {
	readonly success: true;
	readonly data: StructuredGenerationOutput;
}

export interface InvalidGenerationOutput {
	readonly success: false;
	readonly errors: readonly string[];
}

export type GenerationOutputValidation = ValidGenerationOutput | InvalidGenerationOutput;

/** Normaliza para comparar sin mayúsculas, tildes, espacios ni signos. */
export function normalizeGenerationText(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLocaleLowerCase('es')
		.replace(/[^\p{L}\p{N}]+/gu, '');
}

function participantText(output: z.output<typeof structuredGenerationOutputSchema>): string {
	return [
		output.participant.introduction,
		output.participant.instructions,
		...output.participant.hints
	].join(' ');
}

function normalizedTokens(value: string): string[] {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLocaleLowerCase('es')
		.match(/[\p{L}\p{N}]+/gu)
		?.map((token) => normalizeGenerationText(token)) ?? [];
}

/**
 * Valida una respuesta de proveedor sin lanzar excepciones.
 * Además de la forma Zod, verifica que la respuesta no altere la solución ni
 * la filtre en contenido destinado a participantes.
 */
export function validateStructuredGenerationOutput(
	value: unknown,
	expectedSolution: string
): GenerationOutputValidation {
	const parsed = structuredGenerationOutputSchema.safeParse(value);
	if (!parsed.success) {
		return { success: false, errors: formatZodErrors(parsed.error) };
	}

	const solution = normalizeGenerationText(expectedSolution);
	if (!solution) {
		return { success: false, errors: ['La solución esperada no puede estar vacía.'] };
	}
	const errors: string[] = [];
	if (normalizeGenerationText(parsed.data.monitor.solution) !== solution) {
		errors.push('La solución del monitor no coincide con la solución inmutable de la prueba.');
	}
	const participant = participantText(parsed.data);
	const leaked = solution.length < 3
		? normalizedTokens(participant).includes(solution)
		: normalizeGenerationText(participant).includes(solution);
	if (leaked) {
		errors.push('El contenido para participantes contiene la solución.');
	}

	return errors.length > 0
		? { success: false, errors }
		: { success: true, data: parsed.data as StructuredGenerationOutput };
}

function formatZodErrors(error: z.ZodError): string[] {
	return error.issues.map((issue) => `${issue.path.join('.') || 'respuesta'}: ${issue.message}`);
}
