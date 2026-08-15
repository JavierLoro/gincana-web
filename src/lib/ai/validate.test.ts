import { describe, expect, it } from 'vitest';
import { parseStructuredGenerationOutput } from './schema';
import { normalizeGenerationText, validateStructuredGenerationOutput } from './validate';

function validOutput() {
	return {
		title: 'El mensaje oculto',
		participant: {
			introduction: 'Busca el mensaje escondido.',
			instructions: 'Lee las primeras letras.',
			hints: ['Observa el comienzo de cada palabra.']
		},
		monitor: {
			howItWorks: 'La respuesta se obtiene con un acróstico.',
			setupInstructions: 'Coloca las tarjetas en orden.',
			solution: 'Piano',
			validation: 'Comprueba la palabra completa.',
			notes: ['No des la respuesta directamente.']
		},
		warnings: []
	};
}

describe('structured AI output validation', () => {
	it('normalizes accents, case, spaces and punctuation', () => {
		expect(normalizeGenerationText(' Áb-c Ñ! ')).toBe('abcn');
	});

	it('rejects malformed output through the Zod schema', () => {
		const result = validateStructuredGenerationOutput({ title: 'incompleto' }, 'PIANO');
		expect(result.success).toBe(false);
		if (!result.success) expect(result.errors.some((error) => error.startsWith('participant'))).toBe(true);
		expect(() => parseStructuredGenerationOutput({ title: 'incompleto' })).toThrow();
	});

	it('rejects unexpected fields at every output level', () => {
		const output = validOutput() as Record<string, unknown>;
		(output.participant as Record<string, unknown>).extra = 'no permitido';
		const result = validateStructuredGenerationOutput(output, 'PIANO');
		expect(result.success).toBe(false);
		if (!result.success) expect(result.errors.some((error) => error.includes('Unrecognized'))).toBe(true);
	});

	it('accepts a valid separated output', () => {
		const result = validateStructuredGenerationOutput(validOutput(), 'PIANO');
		expect(result.success).toBe(true);
	});

	it('rejects a solution leaked with accents or punctuation', () => {
		const output = validOutput();
		output.participant.hints = ['La respuesta es P-I-Á-N-O.'];
		const result = validateStructuredGenerationOutput(output, 'PIANO');
		expect(result.success).toBe(false);
		if (!result.success) expect(result.errors).toContain('El contenido para participantes contiene la solución.');
	});

	it('rejects a monitor solution that was changed', () => {
		const output = validOutput();
		output.monitor.solution = 'CASA';
		const result = validateStructuredGenerationOutput(output, 'PIANO');
		expect(result.success).toBe(false);
		if (!result.success) expect(result.errors).toContain('La solución del monitor no coincide con la solución inmutable de la prueba.');
	});

	it('requires short solutions to be complete tokens', () => {
		const output = validOutput();
		output.monitor.solution = 'A';
		output.participant.instructions = 'Busca la palabra casa.';
		expect(validateStructuredGenerationOutput(output, 'A').success).toBe(true);
		output.participant.instructions = 'La respuesta es A.';
		const result = validateStructuredGenerationOutput(output, 'A');
		expect(result.success).toBe(false);
	});

	it('still detects normalized obfuscation for solutions of three or more characters', () => {
		const output = validOutput();
		output.participant.hints = ['La respuesta aparece como P-I-Á-N-O.'];
		const result = validateStructuredGenerationOutput(output, 'PIANO');
		expect(result.success).toBe(false);
	});
});
