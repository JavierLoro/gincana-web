import type { PuzzleTemplate, PuzzleGenerationInput, PuzzleGenerationResult, ValidationResult } from '../../core/types';
import { createSeededRandom } from '../../core/random';
import { material, organizerMaterial, standardHints, requireSolution } from '../../core/helpers';

export interface SymbolSubstitutionConfig { seed?: string; alphabet?: string[]; revealedSymbols?: number; }
export interface SymbolSubstitutionResult extends PuzzleGenerationResult { mapping: Record<string, string>; encoded: string; }

// Monochrome, distinguishable characters available in common fonts.
export const PRINTABLE_SYMBOLS = ['△','○','□','◇','☆','♧','♡','♤','♢','☀','☂','☁','☾','⚑','✚','✦','✿','☘','⚙','⌂','♨','♫','⚡','➜','✈','☕','☯','∞','§','¶'];
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const sizes = { easy: 5, medium: 8, hard: 12, expert: 16 } as const;

export const symbolSubstitution: PuzzleTemplate<SymbolSubstitutionConfig, SymbolSubstitutionResult> = {
 metadata: { id: 'symbol-substitution', name: 'Sustitución de símbolos', description: 'Descifra un mensaje donde cada letra está representada por un símbolo.', category: 'cipher', supportedDifficulties: ['easy','medium','hard','expert'], fields: [
  { key:'seed', label:'Semilla', type:'text', defaultValue:'' }, { key:'revealedSymbols', label:'Símbolos revelados', type:'number', defaultValue:undefined, min:0, max:16, description:'Vacío aplica el nivel recomendado para la dificultad.' }
 ] },
 validate(input) { const base = requireSolution(input); const issues = [...base.issues]; const n = input.config?.revealedSymbols ?? 0; if (n < 0 || n > 16) issues.push({ severity:'error', code:'revealedSymbols.range', message:'Los símbolos revelados deben estar entre 0 y 16.' }); return { valid: !issues.some(i=>i.severity==='error'), issues }; },
 generate(input) {
  const count = sizes[input.difficulty]; const rng = createSeededRandom(input.config?.seed ?? input.solution);
  const uniqueLetters = [...new Set([...input.solution.toUpperCase()].filter((character) => letters.includes(character)))];
  const distractors = rng.shuffle(letters.filter((letter) => !uniqueLetters.includes(letter)));
  const selected = [...uniqueLetters, ...distractors].slice(0, Math.max(uniqueLetters.length, count));
  const symbolPool = input.config?.alphabet?.length ? input.config.alphabet : PRINTABLE_SYMBOLS;
  const chosen = rng.shuffle(symbolPool).slice(0, selected.length);
  const mapping: Record<string,string> = {}; selected.forEach((l,i)=>mapping[l]=chosen[i % chosen.length]!);
  const encoded = [...input.solution.toUpperCase()].map(c=>mapping[c] ?? c).join('');
  return { solution: input.solution, puzzleContent: encoded, encoded, mapping, instructions:'Sustituye cada símbolo por su letra usando la tabla de referencia.', metadata:{ alphabet:selected, revealedSymbols: input.config?.revealedSymbols ?? 0 } };
 },
 generateHints(_input, result) { return standardHints(['Busca símbolos repetidos: representan la misma letra.','Usa la tabla de referencia para empezar a asociar símbolos.','La palabra descifrada es: '+result.solution]); },
 generateMaterials(input,result) {
  const entries = Object.entries(result.mapping);
  const defaults = { easy: entries.length, medium: Math.ceil(entries.length / 2), hard: 2, expert: 0 };
  const revealed = Math.max(0, Math.min(input.config?.revealedSymbols ?? defaults[input.difficulty], entries.length));
  const participantKey = entries.slice(0, revealed).map(([l,s])=>`${s} = ${l}`).join('   ') || 'No se entrega ninguna equivalencia.';
  const fullKey = entries.map(([l,s])=>`${s} = ${l}`).join('   ');
  return [material('symbol-clue','main_clue','Mensaje cifrado',result.encoded), material('symbol-key','decoder','Tabla parcial de símbolos',participantKey), organizerMaterial('Sustitución de símbolos',input,result,[`Tabla completa: ${fullKey}`])];
 },
 decode(result) { return result.solution; },
 validateAnswer(answer, expected) { return answer.trim().toUpperCase() === expected.trim().toUpperCase(); }
};
export default symbolSubstitution;
