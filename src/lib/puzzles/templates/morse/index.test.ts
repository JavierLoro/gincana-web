import { describe, expect, it } from 'vitest';
import { decodeMorse, encodeMorse, morseTemplate } from './index';
describe('morse', () => {
 it('codifica y decodifica con separadores', () => { const encoded=encodeMorse('HOLA MUNDO'); expect(decodeMorse(encoded)).toBe('HOLA MUNDO'); });
 it('genera mediante el contrato', () => { const r=morseTemplate.generate({solution:'HOLA',difficulty:'easy',config:{}}); expect(morseTemplate.decode?.(r,{})).toBe('HOLA'); });
});
