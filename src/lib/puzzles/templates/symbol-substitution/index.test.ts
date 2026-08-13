import { describe, expect, it } from 'vitest';
import { PRINTABLE_SYMBOLS, symbolSubstitution } from './index';

const input = (seed = 'test') => ({ solution: 'CASA', difficulty: 'easy' as const, config: { seed } });

describe('symbolSubstitution', () => {
 it('genera el mismo cifrado con la misma semilla', () => {
  expect(symbolSubstitution.generate(input('fixed')).encoded).toBe(symbolSubstitution.generate(input('fixed')).encoded);
 });
 it('usa únicamente símbolos imprimibles y conserva espacios/puntuación', () => {
  const result = symbolSubstitution.generate({ ...input(), solution: 'CASA!' });
  expect([...result.encoded.slice(0, 4)].every(symbol => PRINTABLE_SYMBOLS.includes(symbol))).toBe(true);
  expect(result.encoded.endsWith('!')).toBe(true);
 });
 it('valida solución vacía y genera materiales', () => {
  expect(symbolSubstitution.validate({ ...input(), solution: ' ', config: {} }).valid).toBe(false);
 const result = symbolSubstitution.generate(input());
 expect(symbolSubstitution.generateMaterials(input(), result).length).toBeGreaterThanOrEqual(2);
 });
	it('changes key complexity by difficulty and keeps the full key for organizers', () => {
		const easyInput = { solution: 'CASA', difficulty: 'easy' as const, config: { seed: 'levels' } };
		const expertInput = { ...easyInput, difficulty: 'expert' as const };
		const easy = symbolSubstitution.generate(easyInput);
		const expert = symbolSubstitution.generate(expertInput);
		expect(Object.keys(expert.mapping).length).toBeGreaterThan(Object.keys(easy.mapping).length);
		expect(symbolSubstitution.generateMaterials(expertInput, expert).find((item) => item.type === 'decoder')?.content.text).toContain('No se entrega');
		expect(symbolSubstitution.generateMaterials(expertInput, expert).find((item) => item.type === 'organizer_card')?.content.text).toContain('Tabla completa');
	});
});
