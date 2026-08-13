import { describe, expect, it } from 'vitest';
import { coordinatesTemplate } from './index';
describe('coordinates', () => {
 it('es reproducible por semilla y decodifica posiciones exactas', () => { const input={solution:'CLAVE',difficulty:'medium' as const,config:{size:5,seed:'demo'}}; const a=coordinatesTemplate.generate(input); const b=coordinatesTemplate.generate(input); expect(b).toEqual(a); expect(coordinatesTemplate.decode?.(a,input.config)).toBe('CLAVE'); });
});
