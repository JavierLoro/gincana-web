import { env } from '$env/dynamic/private';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { createGenerationContext } from '$lib/ai/context';
import { generateCustomPuzzle, OpenAIGenerationError } from '$lib/ai/openai';
import type { PuzzleGenerationInput } from '$lib/ai/contracts';
import type { RequestHandler } from './$types';

const requestSchema = z.strictObject({
	context: z.strictObject({
		solution: z.string().min(1),
		mechanism: z.string().min(1),
		puzzleType: z.string().min(1),
		projectName: z.string().optional(),
		projectDescription: z.string().optional(),
		theme: z.string().optional(),
		ageRange: z.string().optional(),
		difficulty: z.string().optional(),
		estimatedDuration: z.number().positive().optional(),
		locationName: z.string().optional(),
		locationDescription: z.string().optional(),
		destinationName: z.string().optional(),
		complementaryInformation: z.string().optional()
	})
});

export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'El cuerpo de la petición no es JSON válido.' }, { status: 400 });
	}

	const parsed = requestSchema.safeParse(body);
	if (!parsed.success) return json({ error: 'Los datos de la prueba no son válidos.' }, { status: 400 });

	try {
		const context = createGenerationContext(parsed.data.context as PuzzleGenerationInput);
		const result = await generateCustomPuzzle(context, {
			apiKey: env.OPENAI_API_KEY ?? '',
			model: env.OPENAI_MODEL
		});
		return json(result);
	} catch (error) {
		if (error instanceof OpenAIGenerationError && error.code === 'configuration') {
			return json({ error: error.message }, { status: 503 });
		}
		if (error instanceof OpenAIGenerationError && error.code === 'output') {
			return json({ error: error.message }, { status: 502 });
		}
		return json({ error: 'No se pudo generar la prueba en este momento.' }, { status: 502 });
	}
};
