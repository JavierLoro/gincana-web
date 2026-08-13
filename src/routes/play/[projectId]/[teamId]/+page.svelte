<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import type { ProjectBundle } from '$lib/domain/types';
	import { projectRepository } from '$lib/storage/repository';

	let bundle = $state<ProjectBundle>();
	const team = $derived(bundle?.teams.find((candidate) => candidate.id === page.params.teamId));
	const route = $derived(bundle?.routes.find((candidate) => candidate.teamId === page.params.teamId));
	const steps = $derived((route?.steps ?? []).toSorted((left, right) => left.order - right.order));
	onMount(async () => bundle = await projectRepository.get(page.params.projectId ?? ''));
</script>

<svelte:head><title>{team?.name ?? 'Equipo'} · Juego</title></svelte:head>

<main class="mx-auto min-h-screen max-w-3xl px-5 py-12">
	<p class="font-mono text-xs font-bold uppercase tracking-[.25em] text-coral-500">Partida en curso</p>
	<h1 class="mt-3 font-display text-5xl font-black">{bundle?.project.name ?? 'Cargando aventura…'}</h1>
	<p class="mt-2 text-lg text-ink-800/60">{team?.name ?? ''}</p>
	{#if bundle && !route}<div class="mt-10 border-l-4 border-tape-400 bg-white p-5">Este equipo todavía no tiene una ruta asignada.</div>{/if}
	<ol class="mt-10 grid gap-4">
		{#each steps as step, index}
			{@const puzzle = bundle?.puzzles.find((candidate) => candidate.id === step.puzzleId)}
			{#if puzzle}<li><a class="group flex items-center justify-between bg-white p-5 shadow-sm transition hover:-translate-y-0.5" href={`/play/${page.params.projectId}/${page.params.teamId}/puzzle/${puzzle.id}`}><span><small class="font-mono text-coral-500">PRUEBA {String(index + 1).padStart(2, '0')}</small><strong class="mt-1 block font-display text-2xl">{puzzle.name}</strong></span><span class="text-2xl">→</span></a></li>{/if}
		{/each}
	</ol>
</main>
