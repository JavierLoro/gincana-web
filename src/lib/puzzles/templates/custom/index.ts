import type { PuzzleGenerationInput, PuzzleGenerationResult, PuzzleHint, PuzzleTemplate } from '../../core/types';
import { material, organizerMaterial, requireSolution } from '../../core/helpers';
import { validateNormalizedAnswer } from '../../core/answer';

/** Contenido escrito manualmente por la persona que monta la prueba personalizada. */
export interface CustomConfig {
	title?: string;
	participantText?: string;
	howItWorks?: string;
	setupInstructions?: string;
	validationInstructions?: string;
	hint1?: string;
	hint2?: string;
	hint3?: string;
	monitorNotes?: string;
	/** Alias de compatibilidad para configuraciones creadas antes de la propuesta IA. */
	monitorHowItWorks?: string;
	preparation?: string;
	validation?: string;
	hints?: string;
	notes?: string;
	supportClue?: string;
}

export interface CustomResult extends PuzzleGenerationResult {
	participantText: string;
	howItWorks: string;
	setupInstructions: string;
	validationInstructions: string;
	hints: string[];
	notes: string;
	supportClue?: string;
}

function clean(value: unknown): string {
	return typeof value === 'string' ? value.trim() : '';
}

function lines(value: unknown): string[] {
	return clean(value).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function validationIssues(input: PuzzleGenerationInput<CustomConfig>) {
	const issues = [...requireSolution(input).issues];
	const required: Array<[keyof CustomConfig, string, string]> = [
		['participantText', 'custom.participantText.required', 'El texto para participantes es obligatorio.'],
		['howItWorks', 'custom.howItWorks.required', 'La explicación de funcionamiento para monitores es obligatoria.']
	];
	for (const [key, code, message] of required) {
		const aliases: Partial<Record<keyof CustomConfig, string[]>> = {
			howItWorks: ['monitorHowItWorks'], setupInstructions: ['preparation'], validationInstructions: ['validation'],
			hints: ['hint1', 'hint2', 'hint3'], monitorNotes: ['notes']
		};
		const value = clean(input.config?.[key]) || ((aliases[key] ?? []).map((alias) => clean(input.config?.[alias as keyof CustomConfig])).find(Boolean) ?? '');
		if (!value) issues.push({ severity: 'error' as const, code, message });
	}
	return { valid: !issues.some((issue) => issue.severity === 'error'), issues };
}

export const customTemplate: PuzzleTemplate<CustomConfig, CustomResult> = {
	metadata: {
		id: 'custom',
		name: 'Personalizada',
		description: 'Diseña una prueba propia manualmente o pide a la IA una propuesta editable.',
		category: 'custom',
		supportedDifficulties: ['medium'],
		fields: [
			{ key: 'title', label: 'Título (opcional)', type: 'text', defaultValue: '', placeholder: 'Ej.: El mensaje de la torre', description: 'Si queda vacío, el material se llamará «Prueba personalizada».' },
			{ key: 'participantText', label: 'Texto para participantes', type: 'textarea', defaultValue: '', required: true, placeholder: 'Ej.: Habéis encontrado una caja cerrada. Observad las tarjetas y descubrid la palabra que abre el candado…', description: 'Lo que leerá o recibirá el equipo. No incluyas aquí la solución.' },
			{ key: 'howItWorks', label: 'Cómo funciona para monitores', type: 'textarea', defaultValue: '', required: true, placeholder: 'Ej.: El equipo debe ordenar las tarjetas por color y leer la primera letra de cada una para formar la respuesta.', description: 'Explicación del funcionamiento y de la dinámica.' },
			{ key: 'setupInstructions', label: 'Preparación y montaje (opcional)', type: 'textarea', defaultValue: '', placeholder: 'Ej.: Imprime y recorta las seis tarjetas. Mézclalas y colócalas dentro de un sobre junto a la caja.', description: 'Pasos y materiales necesarios antes de empezar.' },
			{ key: 'validationInstructions', label: 'Validación de la respuesta (opcional)', type: 'textarea', defaultValue: '', placeholder: 'Ej.: La prueba se considera superada cuando el equipo dice la palabra correcta al monitor.', description: 'Cómo comprobar que el equipo ha resuelto la prueba.' },
			{ key: 'hint1', label: 'Pista 1 (opcional)', type: 'textarea', defaultValue: '', placeholder: 'Ej.: Fijaos en los colores de las tarjetas.', description: 'Primera pista, sutil y orientativa.' },
			{ key: 'hint2', label: 'Pista 2 (opcional)', type: 'textarea', defaultValue: '', placeholder: 'Ej.: Los colores indican en qué orden colocarlas.', description: 'Segunda pista, más directa.' },
			{ key: 'hint3', label: 'Pista 3 (opcional)', type: 'textarea', defaultValue: '', placeholder: 'Ej.: Una vez ordenadas, leed la primera letra de cada tarjeta.', description: 'Tercera pista, casi resolutiva.' },
			{ key: 'monitorNotes', label: 'Notas para monitores (opcional)', type: 'textarea', defaultValue: '', placeholder: 'Ej.: Si pasan cinco minutos sin avances, entrega la primera pista.', description: 'Incidencias, consejos y detalles que conviene recordar.' },
			{ key: 'supportClue', label: 'Pista de apoyo (opcional)', type: 'textarea', defaultValue: '', placeholder: 'Ej.: El orden del arcoíris puede ayudaros.', description: 'Se generará como material separado solo si escribes un texto.' }
		]
	},
	validate(input) {
		return validationIssues(input);
	},
	generate(input) {
		const config = input.config ?? {};
		const participantText = clean(config.participantText);
		const howItWorks = clean(config.howItWorks) || clean(config.monitorHowItWorks);
		const setupInstructions = clean(config.setupInstructions) || clean(config.preparation);
		const validationInstructions = clean(config.validationInstructions) || clean(config.validation);
		const hints = [config.hint1, config.hint2, config.hint3].map(clean).filter(Boolean);
		const manualHints = lines(config.hints);
		const notes = clean(config.monitorNotes) || clean(config.notes);
		const supportClue = clean(config.supportClue) || undefined;
		return {
			solution: input.solution,
			puzzleContent: participantText,
			instructions: howItWorks,
			participantText,
			howItWorks,
			setupInstructions,
			validationInstructions,
			hints: hints.length ? hints : manualHints,
			notes,
			supportClue,
			metadata: { custom: true }
		};
	},
	generateHints(_input, result) {
		return result.hints.slice(0, 3).map((content, index) => ({ id: `hint-${index + 1}`, level: (index + 1) as 1 | 2 | 3, content }));
	},
	generateMaterials(input, result) {
		const details = [
			result.setupInstructions && `Preparación y montaje: ${result.setupInstructions}`,
			result.validationInstructions && `Validación: ${result.validationInstructions}`,
			result.notes && `Notas para monitores: ${result.notes}`
		].filter((detail): detail is string => Boolean(detail));
		const title = clean(input.config.title) || 'Prueba personalizada';
		const materials = [material('custom-main', 'main_clue', title, result.participantText), organizerMaterial('Personalizada', input, result, details)];
		if (result.supportClue) {
			materials.push(material('custom-support-clue', 'external_clue', 'Pista de apoyo', result.supportClue, { printable: true, placement: { locationId: input.context?.externalClueLocationId, instructions: 'Colocar separada del material principal.' } }));
		}
		return materials;
	},
	validateAnswer(submittedAnswer, expectedAnswer) {
		return validateNormalizedAnswer(submittedAnswer, expectedAnswer);
	}
};

export default customTemplate;
