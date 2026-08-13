import type { PuzzleTemplate, PuzzleGenerationInput, PuzzleGenerationResult } from '../../core/types';
import { material, organizerMaterial, standardHints, requireSolution } from '../../core/helpers';

export interface AcrosticConfig { lines?: string[] | string; phrases?: string[] | string; }
export interface AcrosticResult extends PuzzleGenerationResult { lines: string[]; extraction: string; }
const defaults = ['Al comenzar la aventura, mira con atención.', 'Cada detalle puede ser una pista.', 'Recorre el camino con paciencia.', 'Observa lo que otros pasan por alto.'];
function asLines(value: string[] | string | undefined): string[] { return Array.isArray(value) ? value : value?.split(/\r?\n/).map((line) => line.trim()).filter(Boolean) ?? []; }
function makeLines(solution:string, config:AcrosticConfig): string[] { const lines=asLines(config.lines); const phrases=asLines(config.phrases); const source=lines.length ? lines : phrases.length ? phrases : defaults; return [...solution].map((letter,i)=>{ const raw=source[i % source.length] ?? ''; return letter + raw.replace(/^\S+\s*/, ''); }); }
export const acrosticTemplate: PuzzleTemplate<AcrosticConfig,AcrosticResult> = {
 metadata:{id:'acrostic',name:'Acrostico',description:'Encuentra la solución leyendo la primera letra de cada línea.',category:'wordplay',supportedDifficulties:['easy','medium','hard','expert'],fields:[{key:'lines',label:'Líneas',type:'text',defaultValue:[],description:'Líneas editables; cada una se ajusta a la inicial de la solución.'},{key:'phrases',label:'Frases predefinidas',type:'text',defaultValue:[],description:'Banco de frases para generar el texto de forma determinista.'}]},
 validate(input){const base=requireSolution(input); const issues=[...base.issues]; return {valid:!issues.length,issues};},
 generate(input){const lines=makeLines(input.solution,input.config??{}); return {solution:input.solution,puzzleContent:lines.join('\n'),lines,extraction:input.solution,instructions:'Lee la primera letra de cada línea, de arriba abajo.',metadata:{lineCount:lines.length,source:asLines(input.config?.lines).length?'custom':asLines(input.config?.phrases).length?'phrases':'default'}};},
 decode(result){return result.lines.map(l=>[...l.trim()][0]??'').join('');},
 validateAnswer(submitted,expected){return submitted.trim().toLocaleLowerCase()===expected.trim().toLocaleLowerCase();},
 generateHints(){return standardHints(['Mira el principio de cada línea.','Toma una sola letra por línea.','Lee esas letras de arriba abajo.']);},
 generateMaterials(input,result){return [material('main-clue','main_clue','Mensaje acrostico',result.puzzleContent),organizerMaterial('Acrostico',input,result)];}
};
export default acrosticTemplate;
