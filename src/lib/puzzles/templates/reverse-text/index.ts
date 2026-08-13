import type { PuzzleTemplate, PuzzleGenerationInput, PuzzleGenerationResult, ValidationResult, Difficulty } from '../../core/types';
import { material, organizerMaterial, standardHints, requireSolution } from '../../core/helpers';

export type ReverseMode = 'character' | 'word-order' | 'mirror-printable';
export interface ReverseTextConfig { mode?: ReverseMode; separator?: string; }
export interface ReverseTextResult extends PuzzleGenerationResult { mode: ReverseMode; encodedText: string; }

const mirror: Record<string, string> = { a:'ɐ', b:'q', c:'ɔ', d:'p', e:'ǝ', f:'ɟ', g:'ƃ', h:'ɥ', i:'ᴉ', j:'ɾ', k:'ʞ', l:'ן', m:'ɯ', n:'u', p:'d', q:'b', r:'ɹ', t:'ʇ', u:'ʍ', v:'ʌ', w:'ʍ', y:'ʎ', '.':'˙', ',':"'", '?':'¿', '!':'¡', '(' : ')', ')':'(' , '[':']', ']':'[' , '{':'}', '}':'{' };
function encode(text: string, mode: ReverseMode, separator = ' '): string {
  if (mode === 'character') return [...text].reverse().join('');
  if (mode === 'word-order') return text.split(/(\s+)/).reverse().join('');
  return [...text].reverse().map(c => mirror[c.toLowerCase()] ?? c).join('');
}
function decodeText(text: string, mode: ReverseMode, separator = ' '): string { return encode(text, mode, separator); }

export const reverseTextTemplate: PuzzleTemplate<ReverseTextConfig, ReverseTextResult> = {
  metadata: { id:'reverse-text', name:'Texto invertido', description:'Descifra un mensaje escrito al revés.', category:'wordplay', supportedDifficulties:['easy','medium','hard','expert'], fields:[
    { key:'mode', label:'Modo', type:'select', defaultValue:'character', options:[{label:'Caracteres',value:'character'},{label:'Orden de palabras',value:'word-order'},{label:'Espejo imprimible',value:'mirror-printable'}] },
    { key:'separator', label:'Separador', type:'text', defaultValue:' ' }
  ] },
  validate(input) { const base = requireSolution(input); const issues = [...base.issues]; if (input.config?.mode && !['character','word-order','mirror-printable'].includes(input.config.mode)) issues.push({severity:'error',code:'mode.invalid',message:'El modo no es válido.'}); return {valid:!issues.length,issues}; },
  generate(input) { const mode = input.config?.mode ?? 'character'; const encodedText = encode(input.solution, mode, input.config?.separator); return {solution:input.solution,puzzleContent:encodedText,encodedText,mode,instructions: mode==='word-order'?'Lee las palabras en orden inverso.':'Invierte el mensaje para descubrir la solución.',metadata:{mode}}; },
  decode(result, config) { return decodeText(result.encodedText ?? result.puzzleContent, config?.mode ?? result.mode, config?.separator); },
  validateAnswer(submitted, expected) { return submitted.trim().toLocaleLowerCase() === expected.trim().toLocaleLowerCase(); },
  generateHints(input) { const mode=input.config?.mode ?? 'character'; return standardHints([mode==='word-order'?'Observa los espacios entre palabras.':'Observa la dirección de lectura.','Prueba a invertir el texto.','La respuesta completa es la solución original.']); },
  generateMaterials(input,result) { return [material('main-clue','main_clue','Mensaje invertido',result.puzzleContent,{printable:true}), organizerMaterial('Texto invertido',input,result,[`Modo: ${result.mode}`])]; }
};
export default reverseTextTemplate;
