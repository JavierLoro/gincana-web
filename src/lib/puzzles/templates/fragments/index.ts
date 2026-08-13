import type { PuzzleTemplate, PuzzleGenerationInput, PuzzleGenerationResult } from '../../core/types';
import { createSeededRandom } from '../../core/random';
import { material, organizerMaterial, standardHints, requireSolution } from '../../core/helpers';

export type FragmentStrategy = 'words' | 'characters' | 'phrases';
export type OrderingMechanism = 'numbers' | 'colors' | 'symbols' | 'none';
export interface FragmentsConfig { strategy?: FragmentStrategy; numberOfFragments?: number; fragmentCount?: number; seed?: string; shuffle?: boolean; orderingMechanism?: OrderingMechanism; }
export interface FragmentsResult extends PuzzleGenerationResult { fragments: string[]; order: number[]; strategy: FragmentStrategy; orderingMechanism: OrderingMechanism; }

function splitSolution(solution: string, strategy: FragmentStrategy): string[] {
 if (strategy === 'characters') return [...solution].filter(c=>c.trim());
 if (strategy === 'phrases') return solution.split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(Boolean);
 return solution.trim().split(/\s+/).filter(Boolean);
}

export const fragments: PuzzleTemplate<FragmentsConfig, FragmentsResult> = {
 metadata: { id:'fragments', name:'Fragmentos', description:'Reconstruye una solución a partir de fragmentos desordenados.', category:'assembly', supportedDifficulties:['easy','medium','hard','expert'], fields:[
  {key:'strategy',label:'Estrategia',type:'select',defaultValue:'words',options:[{label:'Palabras',value:'words'},{label:'Caracteres',value:'characters'},{label:'Frases',value:'phrases'}]},
  {key:'numberOfFragments',label:'Número de fragmentos',type:'number',defaultValue:4,min:1,max:100},{key:'seed',label:'Semilla',type:'text',defaultValue:''},{key:'shuffle',label:'Desordenar',type:'boolean',defaultValue:true},{key:'orderingMechanism',label:'Mecanismo de orden',type:'select',defaultValue:'numbers',options:[{label:'Números',value:'numbers'},{label:'Colores',value:'colors'},{label:'Símbolos',value:'symbols'},{label:'Ninguno',value:'none'}]}
 ]},
 validate(input) { const base=requireSolution(input); const issues=[...base.issues]; const count=input.config?.numberOfFragments ?? input.config?.fragmentCount ?? 4; if(count<1||count>100) issues.push({severity:'error',code:'fragmentCount.range',message:'El número de fragmentos debe estar entre 1 y 100.'}); return {valid:!issues.some(i=>i.severity==='error'),issues}; },
 generate(input) { const strategy=input.config?.strategy ?? 'words'; const units=splitSolution(input.solution,strategy); const configured=input.config?.numberOfFragments ?? input.config?.fragmentCount; const requested=configured === undefined || configured <= 0 ? units.length : Math.max(1,Math.min(configured,units.length)); const fragments=Array.from({length:requested},(_,index)=>{const start=Math.floor(index*units.length/requested);const end=Math.floor((index+1)*units.length/requested);return units.slice(start,end).join(strategy==='characters'?'':' ');}); const order=fragments.map((_,i)=>i); const finalOrder=input.config?.shuffle === false ? order : createSeededRandom(input.config?.seed ?? input.solution).shuffle(order); const orderingMechanism=input.config?.orderingMechanism ?? 'numbers'; return {solution:input.solution,puzzleContent:finalOrder.map(i=>fragments[i]!).join(' | '),fragments,order:finalOrder,strategy,orderingMechanism,instructions:'Ordena los fragmentos para reconstruir la solución.'}; },
 generateHints(_input,result) { return standardHints(['Busca el inicio y el final naturales del mensaje.','Cada fragmento debe encajar con el siguiente.','La solución reconstruida es: '+result.solution]); },
 generateMaterials(input,result) { const colors=['Azul','Coral','Amarillo','Verde']; const symbols=['●','▲','■','◆']; const label=(originalIndex:number)=>result.orderingMechanism==='numbers'?String(originalIndex+1):result.orderingMechanism==='colors'?colors[originalIndex%colors.length]!:result.orderingMechanism==='symbols'?symbols[originalIndex%symbols.length]!:''; return [material('fragments-main','main_clue','Fragmentos',result.order.map(i=>`${label(i)} ${result.fragments[i]}`).join('\n')), ...result.order.map((i,n)=>material(`fragment-${n+1}`,'cutout',`Fragmento ${label(i) || n+1}`,result.fragments[i]!)), organizerMaterial('Fragmentos',input,result,[`Estrategia: ${result.strategy}`,`Orden: ${result.orderingMechanism}`])]; },
 decode(result) { return result.fragments.join(result.strategy === 'characters' ? '' : ' '); }, validateAnswer(answer,expected) { return answer.trim()===expected.trim(); }
};
export default fragments;
