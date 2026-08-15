import type { PuzzleTemplate, PuzzleGenerationInput, PuzzleGenerationResult, Difficulty } from '../../core/types';
import { requireSolution, material, organizerMaterial, standardHints } from '../../core/helpers';

export interface CaesarConfig { shift: number; direction?: 'forward' | 'backward'; showAlphabet?: boolean; }
export interface CaesarResult extends PuzzleGenerationResult { shift: number; direction: 'forward' | 'backward'; alphabet: string; }
// Caesar uses the Spanish 27-letter alphabet. Accents fold to their base letter
// while Ñ/ñ participates in the rotation as its own letter.
export const CAESAR_ALPHABET = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
const fold = (s: string) => [...s].map((character) => character === 'Ñ' || character === 'ñ' ? 'Ñ' : character.normalize('NFD').replace(/[\u0300-\u036f]/g, '')).join('').toUpperCase();
export function caesarEncode(text: string, shift: number): string { return transform(text, shift); }
export function caesarDecode(text: string, shift: number): string { return transform(text, -shift); }
function transform(text: string, shift: number) {
  const n = ((shift % CAESAR_ALPHABET.length) + CAESAR_ALPHABET.length) % CAESAR_ALPHABET.length;
  return [...text].map(ch => { const upper = fold(ch); const i = CAESAR_ALPHABET.indexOf(upper); if (i < 0) return ch; const out = CAESAR_ALPHABET[(i + n) % CAESAR_ALPHABET.length]!; return ch === ch.toLowerCase() ? out.toLowerCase() : out; }).join('');
}
const rangeFor: Record<Difficulty, [number, number]> = { easy:[1,5], medium:[6,12], hard:[13,20], expert:[21,27] };
export const caesarTemplate: PuzzleTemplate<CaesarConfig, CaesarResult> = {
  metadata: { id:'caesar', name:'Cifrado César', description:'Desplaza letras del alfabeto español de 27 letras, incluida la Ñ. Los acentos se normalizan.', category:'cipher', supportedDifficulties:['easy','medium','hard','expert'], fields:[{key:'shift',label:'Desplazamiento',type:'number',defaultValue:3,min:1,max:27},{key:'direction',label:'Dirección',type:'select',defaultValue:'forward',options:[{label:'Hacia delante',value:'forward'},{label:'Hacia atrás',value:'backward'}]},{key:'showAlphabet',label:'Mostrar alfabeto',type:'boolean',defaultValue:true}] },
  validate(input) { const base = requireSolution(input); const issues = [...base.issues]; if (!Number.isInteger(input.config?.shift) || input.config.shift < 1 || input.config.shift > 27) issues.push({severity:'error',code:'shift.invalid',message:'El desplazamiento debe ser un entero entre 1 y 27.'}); else { const [a,b]=rangeFor[input.difficulty]; if (input.config.shift < a || input.config.shift > b) issues.push({severity:'warning',code:'shift.difficulty',message:`Para dificultad ${input.difficulty} se recomienda un desplazamiento entre ${a} y ${b}.`}); } return {valid:!issues.some(i=>i.severity==='error'),issues}; },
  generate(input) { const shift=input.config.shift; const direction=input.config.direction ?? 'forward'; const signedShift=direction === 'forward' ? shift : -shift; const puzzleContent=caesarEncode(input.solution,signedShift); return {solution:input.solution,puzzleContent,shift,direction,alphabet:'A–Z, incluida la Ñ (27 letras)',instructions:`Descifra desplazando cada letra ${shift} posiciones ${direction === 'forward' ? 'hacia atrás' : 'hacia delante'} en el alfabeto español. Los acentos se leen como su letra base; la Ñ, espacios y puntuación se conservan.`}; },
  decode(result, config) { const signedShift=(config.direction ?? 'forward') === 'forward' ? config.shift : -config.shift; return caesarDecode(result.puzzleContent, signedShift); },
  generateHints(_input,result) { return standardHints(['Busca una instrucción o clave que indique un desplazamiento.','Prueba a mover cada letra hacia atrás en el alfabeto.','El desplazamiento exacto es '+result.shift+'.']); },
  generateMaterials(input,result) { const items=[material('main-clue','main_clue','Mensaje cifrado',result.puzzleContent), material('hint-card','hint','Pista',result.instructions??''), organizerMaterial('Cifrado César',input,result,[`Desplazamiento: ${result.direction === 'forward' ? '+' : '-'}${result.shift}`])]; if(input.config.showAlphabet !== false) items.splice(1,0,material('decoder','decoder','Alfabeto César',CAESAR_ALPHABET+'\nLos acentos se leen como su letra base; la Ñ, espacios y signos se conservan.')); return items; },
  validateAnswer: (a,e) => fold(a).replace(/\s/g,'')===fold(e).replace(/\s/g,'')
};
export default caesarTemplate;
