<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { projectRepository } from '$lib/storage/repository';
	import type { ProjectBundle } from '$lib/domain/types';

	let bundle = $state<ProjectBundle | undefined>();
	let includeSecrets = $state(false);
	let puzzle = $derived(bundle?.puzzles.find((candidate) => candidate.id === page.params.id));
	onMount(async () => bundle = await projectRepository.get(page.url.searchParams.get('project') ?? ''));
</script>

<svelte:head><title>{puzzle?.name ?? 'Pista'} · Imprimir</title></svelte:head>

{#if puzzle}
	<main class="mx-auto max-w-3xl px-6 py-10">
		<header class="no-print mb-8 flex justify-between">
			<a href={`/projects/${bundle?.project.id}`} class="font-mono text-xs uppercase">← Editor</a>
			<div class="flex gap-3"><label><input type="checkbox" bind:checked={includeSecrets} /> ficha organizador</label><button onclick={() => window.print()}>Imprimir</button></div>
		</header>
		<h1 class="font-display text-4xl font-bold">{puzzle.name}</h1><p class="mt-2 text-ink-800/60">Ficha para participantes</p>
		<div class="mt-8 grid gap-4">
			{#each puzzle.materials.filter((material) => includeSecrets || !['solution', 'hint', 'organizer_card'].includes(material.type)) as material}
				<article class="rounded-xl border border-ink-800/20 bg-white p-5"><h2 class="font-semibold">{material.title}</h2><p class="mt-4 whitespace-pre-wrap">{material.content.text}</p></article>
			{/each}
		</div>
		{#if includeSecrets}<aside class="mt-8 rounded-xl border-2 border-coral-500/40 bg-coral-500/10 p-5"><h2 class="font-display text-xl font-bold">Ficha del organizador</h2><p class="mt-3 whitespace-pre-wrap">Solución: {puzzle.solution}</p></aside>{/if}
	</main>
{:else}<main class="p-10">Pista no encontrada.</main>{/if}

<style>button { border: 0; border-radius: .6rem; background: #10243e; padding: .6rem 1rem; color: white; font-weight: 600; }</style>
