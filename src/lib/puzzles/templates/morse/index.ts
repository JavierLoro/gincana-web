import { createSeededRandom } from '../../core/random';
import { material, organizerMaterial, requireSolution, standardHints } from '../../core/helpers';
import { validateNormalizedAnswer } from '../../core/answer';
import type { Difficulty, PuzzleGenerationInput, PuzzleTemplate, ValidationResult, PuzzleGenerationResult, PuzzleMaterial, PuzzleHint } from '../../core/types';

export interface MorseConfig { letterSeparator?: string; wordSeparator?: string; provideDecoder?: boolean; includeDecoder?: boolean; splitIntoFragments?: boolean; }
export interface MorseResult extends PuzzleGenerationResult { encoded: string; source: string; }
const CODES: Record<string,string> = { A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',Ñ:'--.--',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..', '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.' };
const REVERSE = Object.fromEntries(Object.entries(CODES).map(([k,v]) => [v,k]));
export function encodeMorse(text:string, config:MorseConfig = {}):string { const ls=config.letterSeparator ?? ' / '; const ws=config.wordSeparator ?? '   '; return text.toLocaleUpperCase('es').split(' ').map(word => [...word].map(ch => CODES[ch] ?? ch).join(ls)).join(ws); }
export function decodeMorse(encoded:string, config:MorseConfig = {}):string { const ls=config.letterSeparator ?? ' / '; const ws=config.wordSeparator ?? '   '; return encoded.split(ws).map(word => word.split(ls).map(code => REVERSE[code] ?? code).join('')).join(' '); }
export const morseTemplate: PuzzleTemplate<MorseConfig, MorseResult> = {
 metadata:{id:'morse',name:'Código Morse',description:'Descifra un mensaje en código Morse.',category:'cipher',supportedDifficulties:['easy','medium','hard','expert'],fields:[{key:'letterSeparator',label:'Separador de letras',type:'text',defaultValue:' / '},{key:'wordSeparator',label:'Separador de palabras',type:'text',defaultValue:'   '},{key:'provideDecoder',label:'Incluir tabla',type:'boolean',defaultValue:true},{key:'splitIntoFragments',label:'Separar por palabras',type:'boolean',defaultValue:false}]},
 validate(input){ const base=requireSolution(input); const issues=[...base.issues]; if (input.config.letterSeparator === input.config.wordSeparator) issues.push({severity:'error',code:'separator.same',message:'Los separadores deben ser distintos.'}); return {valid:!issues.length,issues}; },
 generate(input){ const encoded=encodeMorse(input.solution,input.config); return {solution:input.solution,puzzleContent:encoded,encoded,source:input.solution,instructions:'Separa letras y palabras y traduce cada grupo con la tabla Morse.'}; },
 generateHints(_input,result){ return standardHints(['Busca una tabla del código Morse.','Cada grupo entre separadores representa una letra.','La prueba empieza por: '+result.encoded.slice(0,12)]); },
 generateMaterials(input,result){ const out: PuzzleMaterial[] = input.config.splitIntoFragments ? result.encoded.split(input.config.wordSeparator ?? '   ').map((fragment,index)=>material(`morse-fragment-${index+1}`,'cutout',`Fragmento Morse ${index+1}`,fragment,{placement:{locationId:input.context?.startLocationId},printable:true})) : [material('morse-clue','main_clue','Mensaje en Morse',result.encoded,{placement:{locationId:input.context?.startLocationId},printable:true})]; if(input.config.provideDecoder!==false && input.config.includeDecoder!==false) out.push(material('morse-decoder','decoder','Tabla Morse',Object.entries(CODES).map(([k,v])=>`${k}: ${v}`).join('\n'))); out.push(organizerMaterial('Código Morse',input,result)); return out; },
 decode(result,config){ return decodeMorse(result.encoded,config); }, validateAnswer(submitted,expected){ return validateNormalizedAnswer(submitted,expected,{ignoreSpaces:true}); }
};
export const template = morseTemplate;
export default morseTemplate;
