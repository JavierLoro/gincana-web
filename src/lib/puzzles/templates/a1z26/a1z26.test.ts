import { describe, expect, it } from 'vitest';
import { a1z26Decode, a1z26Encode, a1z26Template } from './index';

describe('Código A1Z26', () => {
  it('codifica y decodifica alfabeto internacional', () => {
    expect(a1z26Encode('ABC XYZ')).toBe('1 2 3   24 25 26');
    expect(a1z26Decode('1 2 3   24 25 26')).toBe('ABCXYZ');
  });
  it('soporta alfabeto español con Ñ', () => {
    const encoded = a1z26Encode('AÑZ', 'spanish');
    expect(encoded).toBe('1 15 27');
    expect(a1z26Decode(encoded, 'spanish')).toBe('AÑZ');
  });
  it('acepta separador configurable y números fuera de rango como texto', () => {
    expect(a1z26Encode('CAT', 'international', '-')).toBe('3-1-20');
    expect(a1z26Decode('3-1-20', 'international', '-')).toBe('CAT');
    expect(a1z26Decode('0 27', 'international')).toBe('0 27');
  });
  it('maneja vacío y genera materiales', () => {
    expect(a1z26Encode('')).toBe('');
    const input = { solution:'SOS', difficulty:'easy' as const, config:{} };
    const result = a1z26Template.generate(input);
    expect(result.puzzleContent).toBe('19 15 19');
    expect(a1z26Template.generateMaterials(input, result)).toHaveLength(4);
  });
});
