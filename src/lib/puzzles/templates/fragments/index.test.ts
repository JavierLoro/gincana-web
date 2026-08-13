import { describe, expect, it } from 'vitest';
import { fragments } from './index';

describe('fragments', () => {
 it('divide por palabras y baraja de forma determinista', () => {
  const input = { solution: 'uno dos tres cuatro', difficulty: 'medium' as const, config: { strategy: 'words' as const, seed: 'x' } };
  const a = fragments.generate(input); const b = fragments.generate(input);
  expect(a.fragments).toEqual(['uno', 'dos', 'tres', 'cuatro']); expect(a.order).toEqual(b.order);
 });
 it('soporta caracteres y frases', () => {
  const base = { solution: 'Hola. Adiós!', difficulty: 'easy' as const, config: { shuffle: false } };
  expect(fragments.generate({ ...base, config: { ...base.config, strategy: 'characters' as const } }).fragments).toEqual(['H','o','l','a','.','A','d','i','ó','s','!']);
  expect(fragments.generate({ ...base, config: { ...base.config, strategy: 'phrases' as const } }).fragments).toEqual(['Hola.', 'Adiós!']);
 });
 it('limita fragmentos y produce material por fragmento', () => {
  const input = { solution: 'a b c d', difficulty: 'easy' as const, config: { fragmentCount: 2, shuffle: false } };
 const result = fragments.generate(input);
 expect(result.fragments).toHaveLength(2); expect(fragments.generateMaterials(input, result).length).toBe(4);
 });
	it('decodes from the generated fragments instead of returning the stored solution', () => {
		const input = { solution: 'uno dos tres', difficulty: 'easy' as const, config: { strategy: 'words' as const, shuffle: true, seed: 'decode' } };
		const result = fragments.generate(input);
		expect(fragments.decode?.(result, input.config)).toBe('uno dos tres');
	});
});
