import { describe, expect, it } from 'vitest';
import { customTemplate } from './index';

const config = {
	participantText: 'Busca la palabra escondida.',
	howItWorks: 'El monitor entrega el texto y observa el proceso.',
	setupInstructions: 'Coloca la tarjeta sobre la mesa.',
	validationInstructions: 'Comprueba que la respuesta coincide con la solución.',
	hint1: 'Lee el texto con calma.',
	monitorNotes: 'No confirmes la respuesta antes de tiempo.'
};

describe('Prueba personalizada', () => {
	it('valida los campos obligatorios y permite omitir la pista de apoyo', () => {
		const result = customTemplate.validate({ solution: 'PISTA', difficulty: 'medium', config });
		expect(result.valid).toBe(true);
	});

	it('permite crearla manualmente sin rellenar los apartados opcionales', () => {
		const minimalConfig = {
			participantText: 'Encuentra la respuesta.',
			howItWorks: 'El equipo resuelve la dinámica preparada por el monitor.'
		};
		const input = { solution: 'PISTA', difficulty: 'medium' as const, config: minimalConfig };
		expect(customTemplate.validate(input).valid).toBe(true);
		expect(customTemplate.generate(input).hints).toEqual([]);
	});

	it('rechaza el contenido obligatorio ausente', () => {
		const result = customTemplate.validate({ solution: '', difficulty: 'medium', config: {} });
		expect(result.valid).toBe(false);
		expect(result.issues.map((issue) => issue.code)).toEqual(expect.arrayContaining(['solution.required', 'custom.participantText.required', 'custom.howItWorks.required']));
	});

	it('produce material de apoyo solo cuando se rellena', () => {
		const input = { solution: 'PISTA', difficulty: 'medium' as const, config };
		const result = customTemplate.generate(input);
		const withoutSupport = customTemplate.generateMaterials(input, result);
		expect(withoutSupport.some((item) => item.type === 'external_clue')).toBe(false);
		const withSupport = customTemplate.generateMaterials({ ...input, config: { ...config, supportClue: 'Mira detrás de la tarjeta.' } }, customTemplate.generate({ ...input, config: { ...config, supportClue: 'Mira detrás de la tarjeta.' } }));
		expect(withSupport.some((item) => item.type === 'external_clue')).toBe(true);
	});
});
