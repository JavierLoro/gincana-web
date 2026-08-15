import { describe, expect, it } from 'vitest';
import { puzzleRegistry } from '../index';

describe('puzzle registry', () => {
	it('exposes every MVP template', () => {
		expect(puzzleRegistry.list().map((template) => template.metadata.id)).toEqual([
			'caesar', 'a1z26', 'morse', 'coordinates', 'symbol-substitution', 'fragments', 'reverse-text', 'acrostic', 'custom'
		]);
	});

	it('keeps metadata sufficient to build configuration forms', () => {
		for (const template of puzzleRegistry.list()) {
			expect(template.metadata.fields).toBeDefined();
			expect(template.metadata.supportedDifficulties.length).toBeGreaterThan(0);
		}
	});
});
