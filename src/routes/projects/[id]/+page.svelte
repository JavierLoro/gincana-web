<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { createId } from '$lib/storage/factories';
	import { projectRepository } from '$lib/storage/repository';
	import type { ProjectBundle, LocationTag, PuzzleResource } from '$lib/domain/types';
	import { validateProject } from '$lib/validation/project';
	import { generateQRCode } from '$lib/qr';

	let bundle = $state<ProjectBundle | undefined>();
	let draftName = $state('');
	let draftDescription = $state('');
	let newLocation = $state('');
	let newLocationDescription = $state('');
	let newTeam = $state('');
	let newTeamColor = $state('#34a98b');
	let selectedTags = $state<LocationTag[]>(['visible']);
	let selectedRouteTeamId = $state('');
	let selectedResourcePuzzleId = $state('');
	let resourceKey = $state('');
	let resourceValue = $state('');
	let resourceType = $state<PuzzleResource['type']>('key');
	let dependencySourceId = $state('');
	let dependencyTargetId = $state('');
	let dependencyKey = $state('');
	const tags: LocationTag[] = ['indoor', 'outdoor', 'water', 'quiet', 'visible', 'hidden', 'electricity', 'can_attach_paper', 'can_hide_object'];

	onMount(async () => {
		bundle = await projectRepository.get(page.params.id ?? '');
		if (bundle) { bundle.dependencies ??= []; for (const puzzle of bundle.puzzles) puzzle.resources ??= []; draftName = bundle.project.name; draftDescription = bundle.project.description ?? ''; selectedResourcePuzzleId = bundle.puzzles[0]?.id ?? ''; dependencySourceId = bundle.puzzles[0]?.id ?? ''; dependencyTargetId = bundle.puzzles[1]?.id ?? bundle.puzzles[0]?.id ?? ''; selectedRouteTeamId = bundle.teams[0]?.id ?? ''; }
	});

	async function persist() { if (bundle) await projectRepository.save(bundle); }
	async function save() { if (!bundle) return; bundle = { ...bundle, project: { ...bundle.project, name: draftName.trim() || 'Sin nombre', description: draftDescription, updatedAt: new Date().toISOString() } }; await persist(); }
	function updateTheme(value: string) { if (bundle) bundle = { ...bundle, project: { ...bundle.project, theme: value } }; }
	async function duplicatePuzzle(id: string) { if (!bundle) return; const source = bundle.puzzles.find((puzzle) => puzzle.id === id); if (!source) return; const now = new Date().toISOString(); bundle = { ...bundle, puzzles: [...bundle.puzzles, { ...structuredClone(source), id: createId('puzzle'), name: `${source.name} (copia)`, createdAt: now, updatedAt: now }] }; await persist(); }
	async function deletePuzzle(id: string) { if (!bundle) return; bundle = { ...bundle, puzzles: bundle.puzzles.filter((puzzle) => puzzle.id !== id), routes: bundle.routes.map((route) => ({ ...route, steps: route.steps.filter((step) => step.puzzleId !== id) })) }; await persist(); }
	function addLocation() { if (!bundle || !newLocation.trim()) return; bundle = { ...bundle, locations: [...bundle.locations, { id: createId('location'), projectId: bundle.project.id, name: newLocation.trim(), description: newLocationDescription.trim() || undefined, tags: selectedTags, order: bundle.locations.length }] }; newLocation = ''; newLocationDescription = ''; }
	function toggleTag(tag: LocationTag) { selectedTags = selectedTags.includes(tag) ? selectedTags.filter((item) => item !== tag) : [...selectedTags, tag]; }
	function removeLocation(id: string) { if (bundle) bundle = { ...bundle, locations: bundle.locations.filter((location) => location.id !== id) }; }
	function moveLocation(index: number, delta: number) { if (!bundle) return; const locations = [...bundle.locations]; const target = index + delta; if (target < 0 || target >= locations.length) return; [locations[index], locations[target]] = [locations[target]!, locations[index]!]; bundle = { ...bundle, locations: locations.map((location, order) => ({ ...location, order })) }; }
	function addTeam() { if (!bundle || !newTeam.trim()) return; const team = { id: createId('team'), projectId: bundle.project.id, name: newTeam.trim(), color: newTeamColor }; bundle = { ...bundle, teams: [...bundle.teams, team] }; selectedRouteTeamId ||= team.id; newTeam = ''; }
	function removeTeam(id: string) { if (bundle) bundle = { ...bundle, teams: bundle.teams.filter((team) => team.id !== id), routes: bundle.routes.filter((route) => route.teamId !== id) }; }
	function addRoute() { if (!bundle?.puzzles[0] || !selectedRouteTeamId || bundle.routes.some((route) => route.teamId === selectedRouteTeamId)) return; bundle = { ...bundle, routes: [...bundle.routes, { id: createId('route'), projectId: bundle.project.id, teamId: selectedRouteTeamId, steps: bundle.puzzles.map((puzzle, order) => ({ puzzleId: puzzle.id, order })) }] }; }
	function removeRoute(routeId: string) { if (bundle) bundle = { ...bundle, routes: bundle.routes.filter((route) => route.id !== routeId) }; }
	function moveRouteStep(routeId: string, index: number, delta: number) { if (!bundle) return; bundle = { ...bundle, routes: bundle.routes.map((route) => { if (route.id !== routeId) return route; const steps = [...route.steps]; const target = index + delta; if (target < 0 || target >= steps.length) return route; [steps[index], steps[target]] = [steps[target]!, steps[index]!]; return { ...route, steps: steps.map((step, order) => ({ ...step, order })) }; }) }; }
	function addResource() { if (!bundle || !selectedResourcePuzzleId || !resourceKey.trim()) return; bundle = { ...bundle, puzzles: bundle.puzzles.map((puzzle) => puzzle.id === selectedResourcePuzzleId ? { ...puzzle, resources: [...(puzzle.resources ?? []).filter((resource) => resource.key !== resourceKey.trim()), { key: resourceKey.trim(), value: resourceValue.trim(), type: resourceType }] } : puzzle) }; resourceKey = ''; resourceValue = ''; }
	function removeResource(puzzleId: string, key: string) { if (bundle) bundle = { ...bundle, puzzles: bundle.puzzles.map((puzzle) => puzzle.id === puzzleId ? { ...puzzle, resources: (puzzle.resources ?? []).filter((resource) => resource.key !== key) } : puzzle) }; }
	function addDependency() { if (!bundle || !dependencySourceId || !dependencyTargetId || !dependencyKey.trim() || dependencySourceId === dependencyTargetId) return; bundle = { ...bundle, dependencies: [...bundle.dependencies, { sourcePuzzleId: dependencySourceId, targetPuzzleId: dependencyTargetId, resourceKey: dependencyKey.trim() }] }; dependencyKey = ''; }
	function removeDependency(index: number) { if (bundle) bundle = { ...bundle, dependencies: bundle.dependencies.filter((_, itemIndex) => itemIndex !== index) }; }
	function issues() { return bundle ? validateProject(bundle) : []; }
	async function addTeamQr(teamId: string) { if (!bundle?.puzzles[0]) return; const url = `${location.origin}/play/${bundle.project.id}/${teamId}`; const dataUrl = await generateQRCode(url); const firstPuzzle = bundle.puzzles[0]; const qr = { id: `qr-${teamId}`, type: 'qr' as const, title: `Acceso de ${bundle.teams.find((team) => team.id === teamId)?.name ?? 'equipo'}`, content: { text: url, data: { dataUrl } }, printable: true }; bundle = { ...bundle, puzzles: bundle.puzzles.map((puzzle) => puzzle.id === firstPuzzle.id ? { ...puzzle, materials: [...puzzle.materials.filter((material) => material.id !== qr.id), qr] } : puzzle) }; await persist(); }
</script>

<svelte:head><title>{bundle?.project.name ?? 'Proyecto'} · Gincana</title></svelte:head>

{#if !bundle}
	<main class="mx-auto max-w-3xl px-5 py-16"><p>Buscando proyecto…</p></main>
{:else}
	<main class="mx-auto max-w-6xl px-5 py-8">
		<header class="flex flex-wrap items-start justify-between gap-4"><div><a href="/projects" class="font-mono text-xs uppercase tracking-widest text-ink-800/60">← Proyectos</a><h1 class="mt-4 font-display text-4xl font-bold">{bundle.project.name}</h1><p class="mt-1 text-ink-800/60">La mesa de edición de tu aventura.</p></div><div class="flex gap-2"><a class="button secondary" href={`/projects/${bundle.project.id}/print`}>Imprimir proyecto</a><button class="button" onclick={save}>Guardar cambios</button></div></header>
		<div class="mt-8 grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
			<section class="space-y-6">
				<article class="card"><h2 class="section-title">Ficha del proyecto</h2><div class="mt-4 grid gap-4 sm:grid-cols-2"><label><span class="label">Nombre</span><input bind:value={draftName} /></label><label><span class="label">Tema</span><input value={bundle.project.theme ?? ''} oninput={(event) => updateTheme(event.currentTarget.value)} /></label><label class="sm:col-span-2"><span class="label">Descripción</span><textarea rows="3" bind:value={draftDescription}></textarea></label></div></article>
				<article class="card"><h2 class="section-title">Lugares <span>{bundle.locations.length}</span></h2><div class="mt-4 grid gap-2 sm:grid-cols-2"><input bind:value={newLocation} placeholder="Nombre del lugar…" /><input bind:value={newLocationDescription} placeholder="Descripción opcional…" /><div class="sm:col-span-2 flex flex-wrap gap-2">{#each tags as tag}<label class="tag"><input type="checkbox" checked={selectedTags.includes(tag)} onchange={() => toggleTag(tag)} /> {tag.replaceAll('_', ' ')}</label>{/each}</div><button class="button sm:col-span-2" onclick={addLocation}>Añadir lugar</button></div><div class="mt-4 space-y-2">{#each bundle.locations as location, index}<div class="item"><div><strong>{location.name}</strong>{#if location.description}<p class="muted">{location.description}</p>{/if}<div class="mt-1">{#each location.tags as tag}<span class="tag">{tag.replaceAll('_', ' ')}</span>{/each}</div></div><div><button class="icon" onclick={() => moveLocation(index, -1)} aria-label="Subir lugar">↑</button><button class="icon" onclick={() => moveLocation(index, 1)} aria-label="Bajar lugar">↓</button><button class="icon text-coral-500" onclick={() => removeLocation(location.id)} aria-label="Eliminar lugar">×</button></div></div>{:else}<p class="muted">Añade los lugares donde esconderás pistas.</p>{/each}</div></article>
				<article class="card"><div class="flex items-center justify-between"><h2 class="section-title">Pruebas <span>{bundle.puzzles.length}</span></h2><a class="button" href={`/generator?project=${bundle.project.id}`}>Crear prueba</a></div><div class="mt-4 space-y-3">{#each bundle.puzzles as puzzle}<div class="item"><div><strong>{puzzle.name}</strong><p class="muted">{bundle.locations.find((location) => location.id === puzzle.startLocationId)?.name ?? 'Sin inicio'} → {bundle.locations.find((location) => location.id === puzzle.destinationLocationId)?.name ?? 'Sin destino'}</p><p class="muted">{puzzle.templateId} · solución: {puzzle.solution} · {puzzle.materials.length} materiales</p></div><div class="flex flex-wrap justify-end gap-1"><a class="mini" href={`/generator?project=${bundle.project.id}&puzzle=${puzzle.id}`}>Editar</a><a class="mini" href={`/puzzles/${puzzle.id}/print?project=${bundle.project.id}`}>Ver / imprimir</a><button class="mini" onclick={() => duplicatePuzzle(puzzle.id)}>Duplicar</button><button class="mini danger" onclick={() => deletePuzzle(puzzle.id)}>Eliminar</button></div></div>{:else}<p class="muted">Todavía no hay pruebas. Crea la primera desde este proyecto.</p>{/each}</div></article>
			</section>
			<aside class="space-y-6">
				<article class="card"><h2 class="section-title">Equipos <span>{bundle.teams.length}</span></h2><div class="mt-4 flex gap-2"><input class="flex-1" bind:value={newTeam} placeholder="Equipo azul…" /><input type="color" aria-label="Color del equipo" bind:value={newTeamColor} class="max-w-14" /><button class="button" onclick={addTeam}>+</button></div><div class="mt-3">{#each bundle.teams as team}<div class="item"><strong><span class="mr-2 inline-block h-3 w-3 rounded-full" style={`background:${team.color ?? '#34a98b'}`}></span>{team.name}</strong><span class="flex gap-1"><a class="mini" href={`/play/${bundle.project.id}/${team.id}`}>Jugar</a><button class="mini" onclick={() => addTeamQr(team.id)} disabled={!bundle.puzzles.length}>Crear QR</button><button class="icon" onclick={() => removeTeam(team.id)}>×</button></span></div>{/each}</div></article>
				<article class="card"><h2 class="section-title">Rutas</h2><p class="muted">Orden de pruebas para cada equipo.</p><div class="mt-4 flex gap-2"><select bind:value={selectedRouteTeamId}>{#each bundle.teams as team}<option value={team.id}>{team.name}</option>{/each}</select><button class="button secondary" onclick={addRoute} disabled={!bundle.teams.length || !bundle.puzzles.length}>Crear</button></div>{#each bundle.routes as route}<div class="mt-4 rounded-lg bg-paper-100 p-3 text-sm"><div class="flex justify-between"><strong>{bundle.teams.find((team) => team.id === route.teamId)?.name ?? 'Equipo'}</strong><button class="icon" onclick={() => removeRoute(route.id)}>×</button></div><ol class="mt-2 space-y-2">{#each [...route.steps].sort((left, right) => left.order - right.order) as step, index}<li class="flex items-center justify-between gap-2"><span>{index + 1}. {bundle.puzzles.find((puzzle) => puzzle.id === step.puzzleId)?.name}</span><span><button class="icon" onclick={() => moveRouteStep(route.id, index, -1)}>↑</button><button class="icon" onclick={() => moveRouteStep(route.id, index, 1)}>↓</button></span></li>{/each}</ol></div>{/each}</article>
				<article class="card"><h2 class="section-title">Recursos generados</h2><p class="muted">Claves, letras o fragmentos que una prueba entrega a otra.</p><div class="mt-4 grid gap-2"><select bind:value={selectedResourcePuzzleId}>{#each bundle.puzzles as puzzle}<option value={puzzle.id}>{puzzle.name}</option>{/each}</select><div class="grid grid-cols-2 gap-2"><input bind:value={resourceKey} placeholder="red_key" /><input bind:value={resourceValue} placeholder="Valor" /></div><select bind:value={resourceType}><option value="key">Clave</option><option value="letter">Letra</option><option value="number">Número</option><option value="word">Palabra</option><option value="symbol">Símbolo</option><option value="map_fragment">Fragmento de mapa</option></select><button class="button secondary" onclick={addResource}>Declarar recurso</button></div>{#each bundle.puzzles as puzzle}{#each puzzle.resources ?? [] as resource}<div class="item text-sm"><span><strong>{resource.key}</strong><br><small>{puzzle.name} · {resource.type}</small></span><button class="icon" onclick={() => removeResource(puzzle.id, resource.key)}>×</button></div>{/each}{/each}</article>
				<article class="card"><h2 class="section-title">Dependencias</h2><div class="mt-4 grid gap-2"><select bind:value={dependencySourceId}>{#each bundle.puzzles as puzzle}<option value={puzzle.id}>Origen: {puzzle.name}</option>{/each}</select><select bind:value={dependencyTargetId}>{#each bundle.puzzles as puzzle}<option value={puzzle.id}>Destino: {puzzle.name}</option>{/each}</select><input bind:value={dependencyKey} placeholder="Recurso necesario, p. ej. red_key" /><button class="button secondary" onclick={addDependency}>Añadir relación</button></div>{#each bundle.dependencies as dependency, index}<div class="item text-sm"><span>{bundle.puzzles.find((puzzle) => puzzle.id === dependency.sourcePuzzleId)?.name} <strong>→ {dependency.resourceKey} →</strong> {bundle.puzzles.find((puzzle) => puzzle.id === dependency.targetPuzzleId)?.name}</span><button class="icon" onclick={() => removeDependency(index)}>×</button></div>{/each}</article>
				<article class="card"><h2 class="section-title">Validación <span>{issues().length}</span></h2>{#if !issues().length}<p class="mt-3 text-sm text-mint-500">✓ El proyecto está listo para exportar.</p>{:else}<ul class="mt-3 space-y-2">{#each issues() as issue}<li class:border-coral-500={issue.severity === 'error'} class="border-l-2 border-tape-400 pl-3 text-sm"><strong>{issue.severity === 'error' ? 'Error' : 'Aviso'}:</strong> {issue.message}</li>{/each}</ul>{/if}</article>
			</aside>
		</div>
	</main>
{/if}

<style>
	.card { border: 1px solid #10243e26; border-radius: 1rem; background: #f7f9fa; padding: 1.25rem; box-shadow: 0 2px 5px #10243e0b; }
	.section-title { font-family: var(--font-display); font-size: 1.4rem; font-weight: 700; }
	.section-title span { font-family: var(--font-mono); font-size: .7rem; color: #1d3a5a88; }
	.label { display: block; margin-bottom: .35rem; font: .65rem var(--font-mono); text-transform: uppercase; letter-spacing: .12em; color: #1d3a5a99; }
	input, textarea, select { width: 100%; border: 1px solid #10243e33; border-radius: .6rem; background: white; padding: .6rem .7rem; color: #10243e; }
	.button { border: 0; border-radius: .6rem; background: #10243e; padding: .65rem 1rem; color: white; font-weight: 600; }
	.button.secondary { background: #edf1f3; color: #10243e; }
	.item { display: flex; align-items: center; justify-content: space-between; gap: 1rem; border-top: 1px solid #10243e16; padding: .7rem 0; }
	.icon { border: 0; background: transparent; padding: .25rem .4rem; color: #10243e99; }
	.tag { display: inline-block; border-radius: 999px; background: #f4c95d99; padding: .15rem .45rem; font: .62rem var(--font-mono); color: #10243e; }
	.mini { border: 1px solid #10243e22; border-radius: .4rem; background: white; padding: .35rem .5rem; font-size: .7rem; font-weight: 700; }
	.mini.danger { color: #e76551; }
	.muted { color: #1d3a5a99; font-size: .85rem; }
</style>
