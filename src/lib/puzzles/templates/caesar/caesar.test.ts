import { describe, expect, it } from 'vitest';
import { caesarDecode, caesarEncode, caesarTemplate } from './index';

describe('Cifrado César', () => {
  it('hace round-trip con caja, espacios y puntuación', () => {
    const input = 'Hola, Mundo!';
    expect(caesarDecode(caesarEncode(input, 3), 3)).toBe('Hola, Mundo!');
  });
  it('incluye Ñ y normaliza acentos', () => {
		expect(caesarEncode('Ññ', 1)).toBe('Oo');
		expect(caesarEncode('ñáéíóú', 1)).toBe('obfjpv');
		expect(caesarDecode(caesarEncode('Ñandú', 2), 2)).toBe('Ñandu');
		expect(caesarEncode('PIANO', 3)).toBe('SLDPR');
  });
  it('permite desplazamientos largos y vuelta completa', () => {
    const input = 'A z Ñ';
    expect(caesarDecode(caesarEncode(input, 27), 27)).toBe(input);
    expect(caesarEncode('A', 27)).toBe('A');
  });
  it('maneja texto vacío', () => expect(caesarEncode('', 5)).toBe(''));
  it('valida solución y rango de desplazamiento', () => {
    const valid = caesarTemplate.validate({ solution:'clave', difficulty:'medium', config:{shift:8} });
    expect(valid.valid).toBe(true);
    const invalid = caesarTemplate.validate({ solution:'', difficulty:'easy', config:{shift:0} });
    expect(invalid.valid).toBe(false);
  });
});
