import { describe, expect, it } from 'vitest';
import template from './index';

describe('acrostic', () => {
 it('crea líneas deterministas con la inicial de la solución', () => { const r=template.generate({solution:'CASA',difficulty:'easy',config:{}}); expect(r.lines).toHaveLength(4); expect(template.decode!(r,{})).toBe('CASA'); });
 it('acepta frases configurables', () => { const r=template.generate({solution:'AB',difficulty:'medium',config:{phrases:['Primera frase','Segunda frase']}}); expect(r.lines[0][0]).toBe('A'); expect(r.lines[1][0]).toBe('B'); });
	it('accepts newline-separated values from the metadata-driven editor', () => { const r=template.generate({solution:'AB',difficulty:'medium',config:{lines:'Primera línea\nSegunda línea'}}); expect(r.lines).toHaveLength(2); expect(template.decode!(r,{})).toBe('AB'); });
 it('rechaza solución vacía', () => { expect(template.validate({solution:'',difficulty:'easy',config:{}}).valid).toBe(false); });
});
