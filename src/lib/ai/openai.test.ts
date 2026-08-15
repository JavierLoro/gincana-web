import { describe, expect, it, vi } from 'vitest';
import { createGenerationContext } from './context';
import { DEFAULT_OPENAI_MODEL, extractOutputText, generateCustomPuzzle, OpenAIGenerationError } from './openai';

const context = createGenerationContext({ solution: 'PIANO', mechanism: 'Acróstico', puzzleType: 'acróstico' });

const output = {
	title: 'Mensaje oculto',
	participant: { introduction: 'Busca el mensaje.', instructions: 'Lee las iniciales.', hints: ['Mira el comienzo.'] },
	monitor: { howItWorks: 'Se leen iniciales.', setupInstructions: 'Coloca las tarjetas.', solution: 'PIANO', validation: 'Comprueba la palabra.', notes: [] },
	warnings: []
};

describe('OpenAI custom puzzle integration', () => {
	it('extracts text from output_text and nested output content', () => {
		expect(extractOutputText({ output_text: '{"ok":true}' })).toBe('{"ok":true}');
		expect(extractOutputText({ output: [{ content: [{ type: 'output_text', text: '{' }, { type: 'output_text', text: '"ok":true}' }] }] })).toBe('{"ok":true}');
		expect(extractOutputText({ output: [] })).toBeUndefined();
	});

	it('uses native fetch, Structured Outputs and the configured default model', async () => {
		const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ output_text: JSON.stringify(output) }), { status: 200 }));
		await generateCustomPuzzle(context, { apiKey: 'test-key', fetcher });
		const request = JSON.parse(String(fetcher.mock.calls[0][1]?.body));
		expect(fetcher.mock.calls[0][0]).toBe('https://api.openai.com/v1/responses');
		expect(request.model).toBe(DEFAULT_OPENAI_MODEL);
		expect(request.store).toBe(false);
		expect(request.text.format.type).toBe('json_schema');
		expect(request.text.format.strict).toBe(true);
	});

	it('does not expose upstream details or accept leaked output', async () => {
		const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ output_text: JSON.stringify({ ...output, participant: { ...output.participant, hints: ['PIANO'] } }) }), { status: 200 }));
		await expect(generateCustomPuzzle(context, { apiKey: 'test-key', fetcher })).rejects.toMatchObject({ code: 'output' });
		const failing = vi.fn<typeof fetch>().mockResolvedValue(new Response('secret provider details', { status: 500 }));
		await expect(generateCustomPuzzle(context, { apiKey: 'test-key', fetcher: failing })).rejects.toThrow('servicio de generación');
	});

	it('rejects missing server configuration before making a request', async () => {
		const fetcher = vi.fn<typeof fetch>();
		await expect(generateCustomPuzzle(context, { apiKey: '', fetcher })).rejects.toBeInstanceOf(OpenAIGenerationError);
		expect(fetcher).not.toHaveBeenCalled();
	});
});
