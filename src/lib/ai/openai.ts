import { z } from 'zod';
import type { PuzzleGenerationContext, StructuredGenerationOutput } from './contracts';
import { buildCustomPuzzleGenerationPrompt } from './context';
import { structuredGenerationOutputSchema } from './schema';
import { validateStructuredGenerationOutput } from './validate';

export const DEFAULT_OPENAI_MODEL = 'gpt-5.6-luna';
const OPENAI_RESPONSES_URL = 'https://api.openai.com/v1/responses';

export interface OpenAIGenerationOptions {
	readonly apiKey: string;
	readonly model?: string;
	readonly fetcher?: typeof fetch;
}

export class OpenAIGenerationError extends Error {
	readonly code: 'configuration' | 'upstream' | 'output';

	constructor(code: OpenAIGenerationError['code'], message: string) {
		super(message);
		this.name = 'OpenAIGenerationError';
		this.code = code;
	}
}

/** Genera una prueba personalizada usando Responses + Structured Outputs. */
export async function generateCustomPuzzle(
	context: PuzzleGenerationContext,
	options: OpenAIGenerationOptions
): Promise<StructuredGenerationOutput> {
	if (!options.apiKey.trim()) {
		throw new OpenAIGenerationError('configuration', 'La generación de IA no está configurada.');
	}

	const fetcher = options.fetcher ?? fetch;
	const response = await fetcher(OPENAI_RESPONSES_URL, {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${options.apiKey}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			model: options.model?.trim() || DEFAULT_OPENAI_MODEL,
			store: false,
			input: buildCustomPuzzleGenerationPrompt(context),
			text: {
				format: {
					type: 'json_schema',
					name: 'custom_puzzle',
					description: 'Contenido estructurado para una prueba de gincana.',
					strict: true,
					schema: z.toJSONSchema(structuredGenerationOutputSchema)
				}
			}
		})
	});

	if (!response.ok) {
		throw new OpenAIGenerationError('upstream', 'El servicio de generación no está disponible.');
	}

	let payload: unknown;
	try {
		payload = await response.json();
	} catch {
		throw new OpenAIGenerationError('upstream', 'El servicio devolvió una respuesta no válida.');
	}

	const outputText = extractOutputText(payload);
	if (!outputText) {
		throw new OpenAIGenerationError('output', 'La generación no devolvió contenido utilizable.');
	}

	let candidate: unknown;
	try {
		candidate = JSON.parse(outputText);
	} catch {
		throw new OpenAIGenerationError('output', 'La generación devolvió un formato no válido.');
	}

	const validation = validateStructuredGenerationOutput(candidate, context.solution);
	if (!validation.success) {
		throw new OpenAIGenerationError('output', 'La generación no pasó las validaciones de seguridad.');
	}
	return validation.data;
}

/** Soporta output_text del SDK y bloques output/content de la API HTTP. */
export function extractOutputText(payload: unknown): string | undefined {
	if (!payload || typeof payload !== 'object') return undefined;
	const response = payload as { output_text?: unknown; output?: unknown };
	if (typeof response.output_text === 'string' && response.output_text.trim()) return response.output_text;
	if (!Array.isArray(response.output)) return undefined;
	const chunks: string[] = [];
	for (const item of response.output) {
		if (!item || typeof item !== 'object') continue;
		const content = (item as { content?: unknown }).content;
		if (!Array.isArray(content)) continue;
		for (const part of content) {
			if (!part || typeof part !== 'object') continue;
			const typedPart = part as { type?: unknown; text?: unknown };
			if (typedPart.type !== 'output_text') continue;
			const text = typedPart.text;
			if (typeof text === 'string') chunks.push(text);
		}
	}
	return chunks.join('').trim() || undefined;
}
