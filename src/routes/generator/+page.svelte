<script lang="ts">
	import { puzzleRegistry, generatePuzzle, type Difficulty, type PuzzleMaterial, type PuzzleHint } from '$lib/puzzles';
	import { onMount } from 'svelte';
	import { projectRepository } from '$lib/storage/repository';
	import { createId, createProjectBundle } from '$lib/storage/factories';
	import type { ProjectBundle } from '$lib/domain/types';

	const templates = puzzleRegistry.list();
	let solution = $state('PIANO');
	let templateId = $state('caesar');
	let difficulty = $state<Difficulty>('medium');
	let theme = $state('Piratas');
	let externalLocation = $state('Piscina');
	let startLocationId = $state('');
	let destinationLocationId = $state('');
	let config = $state<Record<string, unknown>>({});
	let puzzleContent = $state('');
	let materials = $state<PuzzleMaterial[]>([]);
	let hints = $state<PuzzleHint[]>([]);
	let error = $state('');
	let activeTab = $state('main');
	let projects = $state<ProjectBundle[]>([]);
	let selectedProjectId = $state('');
	let savedMessage = $state('');
	let lastResult = $state<Record<string, unknown>>({});
	let editingPuzzleId = $state('');
	let isReady = $state(false);
	const selectedTemplate = $derived(templates.find((item) => item.metadata.id === templateId) ?? templates[0]!);
	const selectedProject = $derived(projects.find((item) => item.project.id === selectedProjectId));

	function defaultsForCurrentTemplate() {
		config = Object.fromEntries(selectedTemplate.metadata.fields.map((field) => [field.key, field.defaultValue]));
	}

	function handleTemplateChange() { defaultsForCurrentTemplate(); materials = []; puzzleContent = ''; }
	function createGeneration() {
		const locationNames = Object.fromEntries((selectedProject?.locations ?? []).map((location) => [location.id, location.name]));
		return generatePuzzle(templateId, { solution, difficulty, theme, config, context: { startLocationId: startLocationId || undefined, destinationLocationId: destinationLocationId || undefined, externalClueLocationId: externalLocation, locationNames: { ...locationNames, [externalLocation]: externalLocation } } });
	}
	function generate() {
		try {
			const generated = createGeneration();
			puzzleContent = generated.result.puzzleContent;
			hints = generated.hints;
			materials = generated.materials;
			lastResult = generated.result as unknown as Record<string, unknown>;
			error = '';
			activeTab = 'main';
		} catch (reason) { error = reason instanceof Error ? reason.message : 'No se pudo generar la prueba.'; }
	}

	function updateMaterial(index: number, text: string) { materials[index] = { ...materials[index]!, content: { ...materials[index]!.content, text } }; }
	function updateHint(index: number, text: string) { hints[index] = { ...hints[index]!, content: text }; }
	function setBooleanConfig(key: string, checked: boolean) { config[key] = checked; }
	function regenerateMaterial(index: number) {
		try {
			const generated = createGeneration();
			const current = materials[index];
			const replacement = generated.materials.find((item) => item.id === current?.id)
				?? generated.materials.find((item) => item.type === current?.type);
			if (replacement) materials[index] = replacement;
			error = '';
		} catch (reason) { error = reason instanceof Error ? reason.message : 'No se pudo regenerar el material.'; }
	}
	function regenerateHint(index: number) {
		try {
			const replacement = createGeneration().hints[index];
			if (replacement) hints[index] = replacement;
			error = '';
		} catch (reason) { error = reason instanceof Error ? reason.message : 'No se pudo regenerar la pista.'; }
	}
	async function saveToProject() {
		if (!puzzleContent) generate();
		let bundle = projects.find((item) => item.project.id === selectedProjectId);
		if (!bundle) { bundle = createProjectBundle('Pruebas sueltas'); projects = [...projects, bundle]; selectedProjectId = bundle.project.id; }
		const now = new Date().toISOString();
		let location = bundle.locations.find((item) => item.name.toLocaleLowerCase('es') === externalLocation.trim().toLocaleLowerCase('es'));
		if (!location && externalLocation.trim()) { location = { id: createId('location'), projectId: bundle.project.id, name: externalLocation.trim(), tags: ['visible', 'can_attach_paper'], order: bundle.locations.length }; bundle.locations.push(location); }
		const savedMaterials = structuredClone(materials).map((item) => item.type === 'external_clue' && location ? { ...item, placement: { ...item.placement, locationId: location.id } } : item);
		const existing = editingPuzzleId ? bundle.puzzles.find((item) => item.id === editingPuzzleId) : undefined;
		const puzzle = { id: existing?.id ?? createId('puzzle'), projectId: bundle.project.id, name: existing?.name ?? `Prueba · ${solution}`, templateId, solution, difficulty, startLocationId: startLocationId || undefined, destinationLocationId: destinationLocationId || undefined, externalClueLocationId: location?.id, configuration: { ...config }, generatedData: { ...lastResult }, materials: savedMaterials, resources: existing?.resources ?? [], createdAt: existing?.createdAt ?? now, updatedAt: now };
		if (existing) bundle.puzzles[bundle.puzzles.indexOf(existing)] = puzzle; else bundle.puzzles.push(puzzle);
		editingPuzzleId = puzzle.id;
		bundle.project.updatedAt = now;
		await projectRepository.save(bundle);
		savedMessage = `Guardada en ${bundle.project.name}`;
	}
	onMount(async () => {
		projects = await projectRepository.list();
		const params = new URLSearchParams(location.search);
		selectedProjectId = params.get('project') ?? projects[0]?.project.id ?? '';
		editingPuzzleId = params.get('puzzle') ?? '';
		const existing = projects.find((item) => item.project.id === selectedProjectId)?.puzzles.find((item) => item.id === editingPuzzleId);
		if (existing) { solution = existing.solution; templateId = existing.templateId; difficulty = existing.difficulty; config = { ...existing.configuration }; materials = structuredClone(existing.materials); puzzleContent = String(existing.generatedData.puzzleContent ?? existing.materials.find((item) => item.type === 'main_clue')?.content.text ?? ''); lastResult = { ...existing.generatedData }; externalLocation = projects.find((item) => item.project.id === selectedProjectId)?.locations.find((item) => item.id === existing.externalClueLocationId)?.name ?? ''; startLocationId = existing.startLocationId ?? ''; destinationLocationId = existing.destinationLocationId ?? ''; }
		isReady = true;
	});
	defaultsForCurrentTemplate();
</script>

<svelte:head><title>Generador de pruebas | Taller de pruebas</title></svelte:head>

<main class="min-h-screen">
	<header class="no-print flex flex-wrap items-center justify-between gap-4 border-b border-ink-950/15 bg-paper-50 px-5 py-4 lg:px-8">
		<div class="flex items-center gap-4"><a href="/" class="font-display text-xl font-black">Taller de pruebas</a><span class="hidden h-5 w-px bg-ink-950/20 sm:block"></span><span class="font-mono text-xs font-bold uppercase tracking-wider text-ink-800/60">Generador</span></div>
		<div class="flex gap-2"><a href="/projects" class="px-4 py-2 text-sm font-bold hover:underline">Proyectos</a><button type="button" onclick={saveToProject} disabled={!isReady} class="cursor-pointer bg-ink-950 px-4 py-2 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60">Guardar</button><button type="button" onclick={() => print()} disabled={!isReady} class="cursor-pointer border border-ink-950/20 bg-white px-4 py-2 text-sm font-bold disabled:cursor-wait disabled:opacity-60">Imprimir</button></div>
	</header>
	<div class="grid min-h-[calc(100vh-73px)] lg:grid-cols-[390px_1fr]">
		<aside class="no-print border-r border-ink-950/15 bg-paper-50 p-5 lg:p-7">
			<p class="font-mono text-[11px] font-bold uppercase tracking-[.2em] text-coral-500">Configuración del reto</p>
			<h1 class="mt-2 font-display text-3xl font-black">Diseña la prueba</h1>
			<form class="mt-7 space-y-5" onsubmit={(event) => event.preventDefault()}>
				<label class="block"><span class="mb-2 block text-sm font-bold">Solución</span><input bind:value={solution} class="w-full border border-ink-950/25 bg-white px-3 py-3 font-mono font-bold focus:border-ink-950" /></label>
				<label class="block"><span class="mb-2 block text-sm font-bold">Plantilla</span><select bind:value={templateId} onchange={handleTemplateChange} class="w-full border border-ink-950/25 bg-white px-3 py-3"><option disabled value="">Selecciona</option>{#each templates as template}<option value={template.metadata.id}>{template.metadata.name}</option>{/each}</select><small class="mt-2 block leading-5 text-ink-800/60">{selectedTemplate.metadata.description}</small></label>
				<div class="grid grid-cols-2 gap-3"><label><span class="mb-2 block text-sm font-bold">Dificultad</span><select bind:value={difficulty} class="w-full border border-ink-950/25 bg-white px-3 py-3"><option value="easy">Fácil</option><option value="medium">Media</option><option value="hard">Difícil</option><option value="expert">Experta</option></select></label><label><span class="mb-2 block text-sm font-bold">Tema</span><input bind:value={theme} class="w-full border border-ink-950/25 bg-white px-3 py-3" /></label></div>
				{#each selectedTemplate.metadata.fields as field}
					<label class="block"><span class="mb-2 block text-sm font-bold">{field.label}</span>
						{#if field.type === 'select'}<select bind:value={config[field.key]} class="w-full border border-ink-950/25 bg-white px-3 py-3">{#each field.options ?? [] as option}<option value={option.value}>{option.label}</option>{/each}</select>
						{:else if field.type === 'boolean'}<input type="checkbox" checked={Boolean(config[field.key])} onchange={(event) => setBooleanConfig(field.key, event.currentTarget.checked)} class="h-5 w-5 accent-ink-950" />
						{:else}<input type={field.type === 'number' ? 'number' : 'text'} min={field.min} max={field.max} bind:value={config[field.key]} class="w-full border border-ink-950/25 bg-white px-3 py-3" />{/if}
					</label>
				{/each}
				<label class="block"><span class="mb-2 block text-sm font-bold">Lugar de la pista externa</span><input bind:value={externalLocation} class="w-full border border-ink-950/25 bg-white px-3 py-3" /></label>
				<label class="block"><span class="mb-2 block text-sm font-bold">Guardar en proyecto</span><select bind:value={selectedProjectId} class="w-full border border-ink-950/25 bg-white px-3 py-3"><option value="">Pruebas sueltas (crear)</option>{#each projects as project}<option value={project.project.id}>{project.project.name}</option>{/each}</select></label>
				{#if selectedProject?.locations.length}<div class="grid grid-cols-2 gap-3"><label><span class="mb-2 block text-sm font-bold">Inicio</span><select bind:value={startLocationId} class="w-full border border-ink-950/25 bg-white px-3 py-3"><option value="">Sin asignar</option>{#each selectedProject.locations as location}<option value={location.id}>{location.name}</option>{/each}</select></label><label><span class="mb-2 block text-sm font-bold">Destino</span><select bind:value={destinationLocationId} class="w-full border border-ink-950/25 bg-white px-3 py-3"><option value="">Sin asignar</option>{#each selectedProject.locations as location}<option value={location.id}>{location.name}</option>{/each}</select></label></div>{/if}
				{#if error}<p role="alert" class="border-l-4 border-coral-500 bg-coral-500/10 p-3 text-sm">{error}</p>{/if}
				{#if savedMessage}<p role="status" class="border-l-4 border-mint-500 bg-mint-500/10 p-3 text-sm">{savedMessage}</p>{/if}
				<button type="button" onclick={generate} disabled={!isReady} class="w-full cursor-pointer bg-ink-950 px-5 py-3.5 font-bold text-white shadow-[5px_5px_0_#f4c95d] disabled:cursor-wait disabled:opacity-60">Generar prueba completa</button>
			</form>
		</aside>
		<section class="p-5 md:p-8 lg:p-12">
			<div class="mx-auto max-w-5xl">
				<div class="mb-7 flex items-end justify-between"><div><p class="font-mono text-[11px] font-bold uppercase tracking-[.2em] text-ink-800/50">Vista previa en vivo</p><h2 class="mt-1 font-display text-3xl font-black">Materiales listos para montar</h2></div>{#if materials.length}<span class="rounded-full bg-mint-500/15 px-3 py-1 font-mono text-xs font-bold text-mint-500">{materials.length + hints.length} PIEZAS</span>{/if}</div>
				{#if !puzzleContent}
					<div class="grid min-h-96 place-items-center border border-dashed border-ink-950/25 bg-paper-50 p-8 text-center"><div><div class="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-tape-400 font-display text-2xl font-black">?</div><h3 class="font-display text-2xl font-bold">La mesa está despejada</h3><p class="mt-2 max-w-sm text-ink-800/60">Configura la solución y genera una prueba. Aquí aparecerán todas las piezas físicas.</p></div></div>
				{:else}
					<div class="relative overflow-hidden bg-white p-7 shadow-[0_18px_60px_rgb(16_36_62/.12)] md:p-10">
						<div class="absolute top-0 left-10 h-4 w-28 -rotate-1 bg-tape-400"></div><p class="font-mono text-xs font-bold uppercase tracking-widest text-coral-500">Prueba participante</p><pre class="mt-6 overflow-auto whitespace-pre-wrap font-mono text-2xl leading-relaxed font-bold tracking-[.12em]">{puzzleContent}</pre>
					</div>
					<div class="no-print mt-8 flex gap-1 overflow-x-auto border-b border-ink-950/15"><button onclick={() => activeTab='main'} class:bg-ink-950={activeTab==='main'} class:text-white={activeTab==='main'} class="cursor-pointer px-4 py-2.5 text-sm font-bold">Materiales</button><button onclick={() => activeTab='hints'} class:bg-ink-950={activeTab==='hints'} class:text-white={activeTab==='hints'} class="cursor-pointer px-4 py-2.5 text-sm font-bold">Pistas</button><button onclick={() => activeTab='solution'} class:bg-ink-950={activeTab==='solution'} class:text-white={activeTab==='solution'} class="cursor-pointer px-4 py-2.5 text-sm font-bold">Solución</button></div>
					<div class="mt-5 space-y-4">
						{#if activeTab === 'main'}{#each materials as item, index}<article class="bg-paper-50 p-5"><div class="mb-3 flex items-center justify-between gap-3"><div><span class="font-mono text-[10px] font-bold uppercase tracking-widest text-coral-500">{item.type}</span><h3 class="font-display text-xl font-bold">{item.title}</h3></div><button type="button" onclick={() => regenerateMaterial(index)} class="cursor-pointer text-xs font-bold underline">Regenerar solo esta pieza</button></div><textarea value={item.content.text} oninput={(event) => updateMaterial(index, event.currentTarget.value)} rows="5" class="w-full resize-y border border-ink-950/15 bg-white p-3 font-mono text-sm"></textarea></article>{/each}
						{:else if activeTab === 'hints'}{#each hints as hint, index}<article class="flex gap-4 bg-paper-50 p-5"><span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-tape-400 font-mono text-sm font-bold">{hint.level}</span><textarea value={hint.content} oninput={(event) => updateHint(index,event.currentTarget.value)} rows="3" class="w-full border border-ink-950/15 bg-white p-3"></textarea><button type="button" onclick={() => regenerateHint(index)} class="h-fit cursor-pointer text-xs font-bold underline">Regenerar</button></article>{/each}
						{:else}<article class="border-l-4 border-coral-500 bg-white p-6"><p class="font-mono text-xs font-bold uppercase tracking-widest text-coral-500">Solo para organización</p><p class="mt-3 font-display text-4xl font-black">{solution}</p></article>{/if}
					</div>
				{/if}
			</div>
		</section>
	</div>
</main>
