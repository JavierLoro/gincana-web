<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { createProjectBundle } from '$lib/storage/factories';
	import { projectRepository } from '$lib/storage/repository';
	import type { Difficulty } from '$lib/puzzles/core/types';

	let name = $state('');
	let description = $state('');
	let theme = $state('pirates');
	let ageRange = $state('');
	let difficulty = $state<Difficulty>('medium');
	let duration = $state(90);
	let error = $state('');
	let isReady = $state(false);
	let isSaving = $state(false);

	onMount(() => { isReady = true; });

	async function create() {
		if (!name.trim()) { error = 'Ponle un nombre al proyecto.'; return; }
		isSaving = true;
		try {
			const bundle = createProjectBundle(name.trim());
			bundle.project = { ...bundle.project, description, theme, ageRange, difficulty, estimatedDuration: duration };
			await projectRepository.save(bundle);
			await goto(`/projects/${bundle.project.id}`);
		} catch (reason) {
			error = reason instanceof Error ? reason.message : 'No se pudo crear el proyecto.';
			isSaving = false;
		}
	}
</script>

<main class="mx-auto max-w-3xl px-5 py-10">
	<a href="/projects" class="font-mono text-xs uppercase tracking-widest text-ink-800/60">← Proyectos</a>
	<div class="mt-10"><p class="font-mono text-xs uppercase tracking-[.25em] text-coral-500">Nueva mesa de trabajo</p><h1 class="mt-2 font-display text-5xl font-bold">Una aventura empieza aquí.</h1></div>
	<form onsubmit={(event) => { event.preventDefault(); if (isReady && !isSaving) create(); }} class="mt-10 space-y-6 rounded-2xl border border-ink-800/15 bg-paper-50 p-6 shadow-sm">
		<label class="block"><span class="label">Nombre del proyecto</span><input bind:value={name} placeholder="La noche del faro" /></label>
		<label class="block"><span class="label">Descripción</span><textarea bind:value={description} rows="3" placeholder="Qué descubrirán los equipos…"></textarea><span class="field-help">Opcional. Si la dejas vacía, la aventura se generará usando solo el nombre, el tema y las pruebas.</span></label>
		<div class="grid gap-5 sm:grid-cols-2">
			<label><span class="label">Tema</span><input bind:value={theme} placeholder="piratas, espacio…" /><span class="field-help">Opcional. Si lo borras, se usará un tono neutro sin ambientación concreta.</span></label>
			<label><span class="label">Edad</span><input bind:value={ageRange} placeholder="8–12 años" /><span class="field-help">Opcional. Si queda vacío, se empleará un lenguaje claro para público general.</span></label>
			<label><span class="label">Dificultad</span><select bind:value={difficulty}><option value="easy">Fácil</option><option value="medium">Media</option><option value="hard">Difícil</option><option value="expert">Experta</option></select></label>
			<label><span class="label">Duración (minutos)</span><input type="number" min="1" bind:value={duration} /><span class="field-help">Opcional. Si la dejas vacía, no se ajustará el contenido a un tiempo concreto.</span></label>
		</div>
		{#if error}<p class="text-sm font-semibold text-coral-500">{error}</p>{/if}
		<button type="button" onclick={create} disabled={!isReady || isSaving} class="w-full rounded-xl bg-ink-950 px-5 py-3 font-semibold text-white shadow-[4px_4px_0_#f4c95d] disabled:cursor-wait disabled:opacity-60">{isSaving ? 'Creando…' : 'Crear proyecto'}</button>
	</form>
</main>

<style>
	.label { display: block; margin-bottom: .45rem; font-family: var(--font-mono); font-size: .7rem; text-transform: uppercase; letter-spacing: .12em; color: #1d3a5a99; }
	.field-help { display: block; margin-top: .35rem; color: #1d3a5a99; font-size: .75rem; line-height: 1.35; }
	input, textarea, select { width: 100%; border: 1px solid #10243e33; border-radius: .65rem; background: #fff; padding: .7rem .8rem; color: #10243e; }
	input:focus, textarea:focus, select:focus { outline: 2px solid #f4c95d; }
</style>
