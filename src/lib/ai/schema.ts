import { z } from 'zod';
import type { StructuredGenerationOutput } from './contracts';

export const participantContentSchema = z.strictObject({
	introduction: z.string().min(1),
	instructions: z.string().min(1),
	hints: z.array(z.string().min(1))
});

export const monitorContentSchema = z.strictObject({
	howItWorks: z.string().min(1),
	setupInstructions: z.string().min(1),
	solution: z.string().min(1),
	validation: z.string().min(1),
	notes: z.array(z.string().min(1))
});

export const structuredGenerationOutputSchema = z.strictObject({
	title: z.string().min(1),
	participant: participantContentSchema,
	monitor: monitorContentSchema,
	warnings: z.array(z.string().min(1))
});

export type StructuredGenerationOutputInput = z.input<typeof structuredGenerationOutputSchema>;
export type StructuredGenerationOutputParsed = z.output<typeof structuredGenerationOutputSchema>;

/** Mantiene el contrato público alineado con el esquema runtime de Zod. */
export function parseStructuredGenerationOutput(value: unknown): StructuredGenerationOutput {
	return structuredGenerationOutputSchema.parse(value) as StructuredGenerationOutput;
}
