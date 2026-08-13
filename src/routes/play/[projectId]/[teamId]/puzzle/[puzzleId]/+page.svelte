<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import type { ProjectBundle } from '$lib/domain/types';
	import { normalizeAnswer } from '$lib/puzzles';
	import { projectRepository } from '$lib/storage/repository';

	let bundle = $state<ProjectBundle>();
	let answer = $state('');
	let status = $state<'idle' | 'correct' | 'incorrect'>('idle');
	let visibleHints = $state(0);
	const puzzle = $derived(bundle?.puzzles.find((candidate) => candidate.id === page.params.puzzleId));
	const participantMaterials = $derived(puzzle?.materials.filter((material) => ['main_clue', 'external_clue', 'decoder', 'participant_card', 'cutout', 'map_fragment'].includes(material.type)) ?? []);
	const hints = $derived(puzzle?.materials.filter((material) => material.type === 'hint') ?? []);
	const routeSteps = $derived((bundle?.routes.find((route) => route.teamId === page.params.teamId)?.steps ?? []).toSorted((left, right) => left.order - right.order));
	const currentIndex = $derived(routeSteps.findIndex((step) => step.puzzleId === page.params.puzzleId));
	const nextPuzzleId = $derived(routeSteps[currentIndex + 1]?.puzzleId);

	onMount(async () => bundle = await projectRepository.get(page.params.projectId ?? ''));
	function submit() { if (!puzzle) return; status = normalizeAnswer(answer) === normalizeAnswer(puzzle.solution) ? 'correct' : 'incorrect'; }
</script>

<svelte:head><title>{puzzle?.name ?? 'Prueba'} · Juego</title></svelte:head>

<main class="mx-auto min-h-screen max-w-3xl px-5 py-10">
	<a href={`/play/${page.params.projectId}/${page.params.teamId}`} class="font-mono text-xs uppercase tracking-widest text-ink-800/60">← Ruta del equipo</a>
	<h1 class="mt-6 font-display text-4xl font-black">{puzzle?.name ?? 'Cargando prueba…'}</h1>
	<div class="mt-8 grid gap-4">{#each participantMaterials as material}<article class="bg-white p-6 shadow-sm"><p class="font-mono text-[10px] font-bold uppercase tracking-widest text-coral-500">{material.title}</p><p class="mt-4 whitespace-pre-wrap text-lg leading-relaxed">{material.content.text}</p></article>{/each}</div>
	{#if puzzle}<form class="mt-8 bg-ink-950 p-6 text-white" onsubmit={(event) => { event.preventDefault(); submit(); }}><label class="font-bold" for="answer">Tu solución</label><div class="mt-3 flex gap-2"><input id="answer" bind:value={answer} class="min-w-0 flex-1 bg-white px-4 py-3 text-ink-950" autocomplete="off" /><button class="bg-tape-400 px-5 py-3 font-bold text-ink-950">Comprobar</button></div>{#if status === 'incorrect'}<p role="alert" class="mt-3 text-coral-500">Todavía no. Revisa las pistas y prueba otra vez.</p>{:else if status === 'correct'}<p role="status" class="mt-3 text-mint-500">¡Correcto! La ruta continúa.</p>{/if}</form>
	<div class="mt-6 flex flex-wrap gap-3"><button onclick={() => visibleHints = Math.min(visibleHints + 1, hints.length)} disabled={visibleHints >= hints.length} class="border border-ink-950/20 bg-white px-4 py-2 font-bold">Pedir una pista</button>{#if status === 'correct' && nextPuzzleId}<a class="bg-ink-950 px-4 py-2 font-bold text-white" href={`/play/${page.params.projectId}/${page.params.teamId}/puzzle/${nextPuzzleId}`}>Siguiente prueba →</a>{/if}</div>
	{#each hints.slice(0, visibleHints) as hint, index}<aside class="mt-3 border-l-4 border-tape-400 bg-white p-4"><strong>Pista {index + 1}</strong><p>{hint.content.text}</p></aside>{/each}{/if}
</main>
