<script lang="ts">
 import { onMount } from 'svelte';
 import type { ProjectBundle } from '$lib/domain/types';
 import { projectRepository } from '$lib/storage/repository';
 let projects = $state<ProjectBundle[]>([]);
 onMount(async () => projects = await projectRepository.list());
</script>
<svelte:head><title>Proyectos · Gincana</title></svelte:head>
<main class="mx-auto max-w-6xl px-5 py-10">
 <a href="/" class="mb-8 inline-block font-mono text-xs uppercase tracking-widest text-ink-800/60 hover:text-ink-950 hover:underline">← Volver al inicio</a>
 <header class="mb-10 flex flex-wrap items-end justify-between gap-5"><div><p class="font-mono text-xs uppercase tracking-[.25em] text-coral-500">Taller de gincanas</p><h1 class="mt-2 font-display text-5xl font-bold tracking-tight">Proyectos</h1><p class="mt-2 max-w-xl text-ink-800/70">Diseña una aventura, prepara sus pistas y déjala lista para imprimir.</p></div><a href="/projects/new" class="rounded-xl bg-ink-950 px-5 py-3 font-semibold text-white shadow-[4px_4px_0_#f4c95d] transition hover:-translate-y-0.5">+ Nuevo proyecto</a></header>
 {#if projects.length === 0}<section class="rounded-2xl border-2 border-dashed border-ink-800/25 bg-paper-50/70 px-6 py-16 text-center"><div class="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-tape-400 text-2xl">✦</div><h2 class="font-display text-2xl font-bold">Tu mesa está despejada</h2><p class="mx-auto mt-2 max-w-sm text-ink-800/65">Empieza con un proyecto y convierte una idea en un recorrido jugable.</p></section>
 {:else}<div class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{#each projects as bundle}<a href={`/projects/${bundle.project.id}`} class="group rounded-2xl border border-ink-800/15 bg-paper-50 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"><div class="mb-8 flex justify-between"><span class="rounded-full bg-tape-400/60 px-3 py-1 font-mono text-[11px] uppercase tracking-wider">{bundle.project.theme ?? 'aventura'}</span><span class="font-mono text-xs text-ink-800/50">{bundle.puzzles.length} pruebas</span></div><h2 class="font-display text-2xl font-bold group-hover:text-coral-500">{bundle.project.name}</h2><p class="mt-2 line-clamp-2 text-sm text-ink-800/65">{bundle.project.description || 'Sin descripción todavía.'}</p><div class="mt-6 flex gap-4 border-t border-ink-800/10 pt-4 font-mono text-xs text-ink-800/55"><span>{bundle.locations.length} lugares</span><span>{bundle.teams.length} equipos</span></div></a>{/each}</div>{/if}
</main>
