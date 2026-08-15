import { PuzzleRegistry, type RegisteredPuzzleTemplate } from './core/registry';
import caesarTemplate from './templates/caesar';
import a1z26Template from './templates/a1z26';
import morseTemplate from './templates/morse';
import coordinatesTemplate from './templates/coordinates';
import symbolSubstitutionTemplate from './templates/symbol-substitution';
import fragmentsTemplate from './templates/fragments';
import reverseTextTemplate from './templates/reverse-text';
import acrosticTemplate from './templates/acrostic';
import customTemplate from './templates/custom';
import { material, organizerMaterial } from './core/helpers';

export * from './core/types';
export * from './core/answer';
export * from './core/random';

export const puzzleRegistry = new PuzzleRegistry();
for (const template of [caesarTemplate, a1z26Template, morseTemplate, coordinatesTemplate, symbolSubstitutionTemplate, fragmentsTemplate, reverseTextTemplate, acrosticTemplate, customTemplate]) {
	puzzleRegistry.register(template as unknown as RegisteredPuzzleTemplate);
}

export function generatePuzzle(templateId: string, input: Parameters<RegisteredPuzzleTemplate['generate']>[0]) {
	const template = puzzleRegistry.get(templateId);
	const validation = template.validate(input);
	if (!validation.valid) throw new Error(validation.issues.map((issue) => issue.message).join(' '));
	const result = template.generate(input);
	const hints = template.generateHints(input, result);
	let materials = template.generateMaterials(input, result);
	const has = (type: (typeof materials)[number]['type']) => materials.some((item) => item.type === type);
	if (!has('main_clue')) materials.unshift(material('main-clue', 'main_clue', 'Prueba', result.puzzleContent));
	if (!has('external_clue') && template.metadata.id !== 'custom') materials.push(material('external-clue', 'external_clue', 'Clave externa', `Algo ha cambiado la forma de leer el mensaje. Busca el mecanismo de ${template.metadata.name.toLocaleLowerCase('es')}.`, { printable: true, placement: { locationId: input.context?.externalClueLocationId, instructions: 'Colocar separada del material principal.' } }));
	for (const hint of hints) if (!materials.some((item) => item.id === hint.id)) materials.push(material(hint.id, 'hint', `Pista ${hint.level}`, hint.content));
	if (!has('solution')) materials.push(material('solution', 'solution', 'Solución', input.solution));
	if (!has('participant_card')) materials.push(material('participant-card', 'participant_card', 'Tarjeta de participante', result.puzzleContent));
	if (!has('organizer_card')) materials.push(organizerMaterial(template.metadata.name, input, result));
	materials = materials.map((item) => item.type === 'organizer_card' ? { ...item, content: { ...item.content, text: `${item.content.text}\n${hints.map((hint) => `Pista ${hint.level}: ${hint.content}`).join('\n')}` } } : item);
	if (input.difficulty === 'hard' || input.difficulty === 'expert') materials = materials.filter((item) => item.type !== 'decoder');
	return { result, hints, materials, validation };
}
