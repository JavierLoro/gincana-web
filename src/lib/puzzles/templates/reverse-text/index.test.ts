import { describe, expect, it } from 'vitest';
import template from './index';

const input = (mode: 'character'|'word-order'|'mirror-printable') => ({ solution:'SOL', difficulty:'easy' as const, config:{mode} });
describe('reverse-text', () => {
 it('invierte caracteres y puede decodificar', () => { const r=template.generate(input('character')); expect(r.puzzleContent).toBe('LOS'); expect(template.decode!(r,{mode:'character'})).toBe('SOL'); });
 it('invierte el orden de palabras', () => { const r=template.generate({...input('word-order'),solution:'uno dos tres'}); expect(r.puzzleContent).toBe('tres dos uno'); });
 it('genera el modo espejo imprimible', () => { const r=template.generate({...input('mirror-printable'),solution:'abc'}); expect(r.puzzleContent).toBe('ɔqɐ'); });
 it('rechaza solución vacía', () => { expect(template.validate({...input('character'),solution:' '}).valid).toBe(false); });
});
