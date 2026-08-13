import { describe, expect, it } from 'vitest';
import { normalizeAnswer, validateNormalizedAnswer } from './answer';

describe('answer normalization', () => {
	it('treats case and surrounding whitespace as equivalent by default', () => {
		expect(validateNormalizedAnswer(' Piano ', 'PIANO')).toBe(true);
	});

	it('supports optional space and punctuation removal', () => {
		expect(normalizeAnswer('¡Bajo el sofá!', { ignoreSpaces: true, ignorePunctuation: true })).toBe('BAJOELSOFA');
	});
});
