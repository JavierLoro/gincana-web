<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { createId } from '$lib/storage/factories';
	import { projectRepository } from '$lib/storage/repository';
	import type { ProjectBundle, LocationTag, PuzzleResource } from '$lib/domain/types';
	import { validateProject } from '$lib/validation/project';
	import { generateQRCode } from '$lib/qr';
	import { generatePuzzle, puzzleRegistry, type PuzzleMaterial } from '$lib/puzzles';
	import type { StructuredGenerationOutput } from '$lib/ai/contracts';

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
	let isSaving = $state(false);
	let saveStatus = $state('');
	let showAiPuzzleCreator = $state(false);
	let aiPuzzleTemplateId = $state('custom');
	let aiPuzzleSolution = $state('');
	let aiPuzzleMechanism = $state('');
	let aiPuzzleStartLocationId = $state('');
	let aiPuzzleDestinationLocationId = $state('');
	let isGeneratingAiPuzzle = $state(false);
	let aiPuzzleStatus = $state('');
	let generatedAiPuzzleId = $state('');
	const aiPuzzleTemplates = puzzleRegistry.list();
	const tags: LocationTag[] = ['indoor', 'outdoor', 'water', 'quiet', 'visible', 'hidden', 'electricity', 'can_attach_paper', 'can_hide_object'];
	const tagInfo: Record<LocationTag, { label: string; description: string }> = {
		indoor: { label: 'Interior', description: 'Está dentro de un edificio o espacio cubierto.' },
		outdoor: { label: 'Exterior', description: 'Está al aire libre y puede depender del tiempo.' },
		water: { label: 'Cerca del agua', description: 'Los materiales podrían mojarse o necesitar protección.' },
		quiet: { label: 'Zona tranquila', description: 'Permite escuchar, concentrarse o dar instrucciones con calma.' },
		visible: { label: 'A la vista', description: 'La pista o el material puede dejarse en un punto visible.' },
		hidden: { label: 'Permite ocultar', description: 'La ubicación admite pistas que deban pasar desapercibidas.' },
		electricity: { label: 'Con electricidad', description: 'Hay un enchufe o una fuente de alimentación disponible.' },
		can_attach_paper: { label: 'Permite fijar papel', description: 'Se puede pegar, colgar o apoyar una hoja sin causar daños.' },
		can_hide_object: { label: 'Permite esconder objetos', description: 'Hay un escondite seguro para colocar una pieza física.' }
	};

	onMount(async () => {
		bundle = await projectRepository.get(page.params.id ?? '');
		if (bundle) { bundle.dependencies ??= []; for (const puzzle of bundle.puzzles) puzzle.resources ??= []; draftName = bundle.project.name; draftDescription = bundle.project.description ?? ''; selectedResourcePuzzleId = bundle.puzzles[0]?.id ?? ''; dependencySourceId = bundle.puzzles[0]?.id ?? ''; dependencyTargetId = bundle.puzzles[1]?.id ?? bundle.puzzles[0]?.id ?? ''; selectedRouteTeamId = bundle.teams[0]?.id ?? ''; }
	});

	async function persist() { if (bundle) await projectRepository.save(bundle); }
	async function save() {
		if (!bundle || isSaving) return;
		isSaving = true;
		saveStatus = '';
		try {
			bundle = { ...bundle, project: { ...bundle.project, name: draftName.trim() || 'Sin nombre', description: draftDescription, updatedAt: new Date().toISOString() } };
			await persist();
			saveStatus = 'Cambios guardados.';
		} catch (reason) {
			saveStatus = reason instanceof Error ? `No se pudieron guardar los cambios: ${reason.message}` : 'No se pudieron guardar los cambios.';
		} finally {
			isSaving = false;
		}
	}
	function updateTheme(value: string) { if (bundle) bundle = { ...bundle, project: { ...bundle.project, theme: value } }; }
	async function duplicatePuzzle(id: string) { if (!bundle) return; const source = bundle.puzzles.find((puzzle) => puzzle.id === id); if (!source) return; const now = new Date().toISOString(); bundle = { ...bundle, puzzles: [...bundle.puzzles, { ...structuredClone(source), id: createId('puzzle'), name: `${source.name} (copia)`, createdAt: now, updatedAt: now }] }; await persist(); }
	async function deletePuzzle(id: string) { if (!bundle) return; bundle = { ...bundle, puzzles: bundle.puzzles.filter((puzzle) => puzzle.id !== id), routes: bundle.routes.map((route) => ({ ...route, steps: route.steps.filter((step) => step.puzzleId !== id) })) }; await persist(); }
	function enrichTemplateMaterials(materials: PuzzleMaterial[], output: StructuredGenerationOutput): PuzzleMaterial[] {
		const participantText = [output.participant.introduction, output.participant.instructions].filter(Boolean).join('\n\n');
		const monitorText = [
			'',
			'Contenido generado con IA:',
			`Ambientación: ${output.participant.introduction}`,
			`Cómo funciona: ${output.monitor.howItWorks}`,
			`Preparación: ${output.monitor.setupInstructions}`,
			`Validación: ${output.monitor.validation}`,
			...output.monitor.notes.map((note) => `Nota: ${note}`)
		].join('\n');
		return materials.map((item) => {
			if (item.type === 'main_clue' || item.type === 'participant_card') {
				return { ...item, title: output.title, content: { ...item.content, text: `${participantText}\n\n${item.content.text}` } };
			}
			if (item.type === 'organizer_card') return { ...item, content: { ...item.content, text: `${item.content.text}${monitorText}` } };
			return item;
		});
	}
	async function generateAiPuzzleFromProject() {
		if (!bundle || isGeneratingAiPuzzle || !aiPuzzleSolution.trim()) return;
		isGeneratingAiPuzzle = true;
		aiPuzzleStatus = '';
		generatedAiPuzzleId = '';
		try {
			const selectedTemplate = aiPuzzleTemplates.find((template) => template.metadata.id === aiPuzzleTemplateId);
			if (!selectedTemplate) throw new Error('Selecciona una plantilla válida.');
			const isCustomTemplate = selectedTemplate.metadata.id === 'custom';
			const defaultConfiguration = Object.fromEntries(selectedTemplate.metadata.fields.map((field) => [field.key, field.defaultValue]));
			const preferredDifficulty = bundle.project.difficulty ?? 'medium';
			const generationDifficulty = selectedTemplate.metadata.supportedDifficulties.includes(preferredDifficulty)
				? preferredDifficulty
				: selectedTemplate.metadata.supportedDifficulties[0]!;
			const mechanism = isCustomTemplate
				? aiPuzzleMechanism.trim() || 'Inventa una mecánica concreta, sencilla de preparar y adecuada al contexto del proyecto.'
				: `Usa estrictamente la plantilla ${selectedTemplate.metadata.name}: ${selectedTemplate.metadata.description}. No sustituyas ni cambies su mecanismo. Configuración base: ${JSON.stringify(defaultConfiguration)}.`;
			const startLocation = bundle.locations.find((location) => location.id === aiPuzzleStartLocationId);
			const destinationLocation = bundle.locations.find((location) => location.id === aiPuzzleDestinationLocationId);
			const response = await fetch('/api/ai/custom-puzzle', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					context: {
						solution: aiPuzzleSolution.trim(),
						mechanism,
						puzzleType: selectedTemplate.metadata.name,
						projectName: draftName.trim() || bundle.project.name,
						projectDescription: draftDescription,
						theme: bundle.project.theme,
						ageRange: bundle.project.ageRange,
						difficulty: generationDifficulty,
						estimatedDuration: bundle.project.estimatedDuration,
						locationName: startLocation?.name,
						locationDescription: startLocation?.description,
						destinationName: destinationLocation?.name
					}
				})
			});
			const output = await response.json() as StructuredGenerationOutput & { error?: string };
			if (!response.ok) throw new Error(output.error ?? 'No se pudo generar la prueba.');
			const participantText = [output.participant.introduction, output.participant.instructions].filter(Boolean).join('\n\n');
			const configuration = isCustomTemplate ? {
				...defaultConfiguration,
				title: output.title,
				participantText,
				howItWorks: output.monitor.howItWorks,
				setupInstructions: output.monitor.setupInstructions,
				validationInstructions: output.monitor.validation,
				hint1: output.participant.hints[0] ?? '',
				hint2: output.participant.hints[1] ?? '',
				hint3: output.participant.hints[2] ?? '',
				monitorNotes: output.monitor.notes.join('\n')
			} : defaultConfiguration;
			const locationNames = Object.fromEntries(bundle.locations.map((location) => [location.id, location.name]));
			const generated = generatePuzzle(selectedTemplate.metadata.id, {
				solution: aiPuzzleSolution.trim(),
				difficulty: generationDifficulty,
				theme: bundle.project.theme,
				config: configuration,
				context: {
					startLocationId: aiPuzzleStartLocationId || undefined,
					destinationLocationId: aiPuzzleDestinationLocationId || undefined,
					locationNames
				}
			});
			const materials = isCustomTemplate ? generated.materials : enrichTemplateMaterials(generated.materials, output);
			const now = new Date().toISOString();
			const puzzleId = createId('puzzle');
			const puzzle = {
				id: puzzleId,
				projectId: bundle.project.id,
				name: output.title,
				templateId: selectedTemplate.metadata.id,
				solution: aiPuzzleSolution.trim(),
				difficulty: generationDifficulty,
				startLocationId: aiPuzzleStartLocationId || undefined,
				destinationLocationId: aiPuzzleDestinationLocationId || undefined,
				configuration,
				generatedData: { ...generated.result, aiContent: output },
				materials,
				resources: [],
				createdAt: now,
				updatedAt: now
			};
			bundle = { ...bundle, project: { ...bundle.project, updatedAt: now }, puzzles: [...bundle.puzzles, puzzle] };
			await persist();
			selectedResourcePuzzleId ||= puzzleId;
			dependencySourceId ||= puzzleId;
			dependencyTargetId ||= puzzleId;
			generatedAiPuzzleId = puzzleId;
			const warnings = output.warnings.length ? ` Avisos: ${output.warnings.join(' ')}` : '';
			aiPuzzleStatus = `Prueba «${output.title}» generada y guardada.${warnings}`;
			aiPuzzleSolution = '';
			aiPuzzleMechanism = '';
			aiPuzzleStartLocationId = '';
			aiPuzzleDestinationLocationId = '';
		} catch (reason) {
			aiPuzzleStatus = reason instanceof Error ? `No se pudo generar la prueba: ${reason.message}` : 'No se pudo generar la prueba.';
		} finally {
			isGeneratingAiPuzzle = false;
		}
	}
	function addLocation() { if (!bundle || !newLocation.trim()) return; bundle = { ...bundle, locations: [...bundle.locations, { id: createId('location'), projectId: bundle.project.id, name: newLocation.trim(), description: newLocationDescription.trim() || undefined, tags: [...selectedTags], order: bundle.locations.length }] }; newLocation = ''; newLocationDescription = ''; selectedTags = []; }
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
		<header class="flex flex-wrap items-start justify-between gap-4"><div><a href="/projects" class="font-mono text-xs uppercase tracking-widest text-ink-800/60">← Proyectos</a><h1 class="mt-4 font-display text-4xl font-bold">{bundle.project.name}</h1><p class="mt-1 text-ink-800/60">La mesa de edición de tu aventura.</p></div><div class="flex flex-wrap items-center justify-end gap-2"><a class="button secondary" href={`/projects/${bundle.project.id}/print`}>Imprimir proyecto</a><button class="button" class:saving={isSaving} onclick={save} disabled={isSaving}>{isSaving ? 'Guardando…' : 'Guardar cambios'}</button>{#if saveStatus}<p role="status" class:text-mint-500={saveStatus === 'Cambios guardados.'} class:text-coral-500={saveStatus !== 'Cambios guardados.'} class="w-full text-right text-sm font-semibold">{saveStatus}</p>{/if}</div></header>
		<div class="mt-8 grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
			<section class="space-y-6">
				<article class="card"><h2 class="section-title">Ficha del proyecto</h2><div class="mt-4 grid gap-4 sm:grid-cols-2"><label><span class="label">Nombre</span><input bind:value={draftName} /></label><label><span class="label">Tema</span><input value={bundle.project.theme ?? ''} oninput={(event) => updateTheme(event.currentTarget.value)} /><span class="field-help">Opcional. Si lo borras, se usará un tono neutro sin ambientación concreta.</span></label><label class="sm:col-span-2"><span class="label">Descripción</span><textarea rows="3" bind:value={draftDescription}></textarea><span class="field-help">Opcional. Si la dejas vacía, la aventura usará solo el nombre, el tema y las pruebas.</span></label></div></article>
				<article class="card"><h2 class="section-title">Lugares <span>{bundle.locations.length}</span></h2><div class="mt-4 grid gap-2 sm:grid-cols-2"><input bind:value={newLocation} placeholder="Nombre del lugar…" /><label><span class="sr-only">Descripción del lugar</span><input bind:value={newLocationDescription} placeholder="Descripción opcional…" /><span class="field-help">Opcional. Si la dejas vacía, se usará solo el nombre y las características seleccionadas; no se supondrán detalles del espacio.</span></label><div class="sm:col-span-2"><p class="mb-2 text-sm font-semibold">Características del lugar</p><p class="muted mb-3">Marca solo lo que sea cierto. Estas características describen qué tipo de pruebas y materiales se pueden colocar aquí.</p><details class="tag-guide"><summary>Qué significa cada característica</summary><dl>{#each tags as tag}<div><dt>{tagInfo[tag].label}</dt><dd>{tagInfo[tag].description}</dd></div>{/each}</dl></details><div class="mt-3 flex flex-wrap gap-2">{#each tags as tag}<label class="tag" title={tagInfo[tag].description}><input type="checkbox" checked={selectedTags.includes(tag)} onchange={() => toggleTag(tag)} /> {tagInfo[tag].label}</label>{/each}</div></div><button class="button sm:col-span-2" onclick={addLocation}>Añadir lugar</button></div><div class="mt-4 space-y-2">{#each bundle.locations as location, index}<div class="item"><div><strong>{location.name}</strong>{#if location.description}<p class="muted">{location.description}</p>{/if}<div class="mt-1 flex flex-wrap gap-1">{#each location.tags as tag}<span class="tag" title={tagInfo[tag].description}>{tagInfo[tag].label}</span>{/each}</div></div><div><button class="icon" onclick={() => moveLocation(index, -1)} aria-label="Subir lugar">↑</button><button class="icon" onclick={() => moveLocation(index, 1)} aria-label="Bajar lugar">↓</button><button class="icon text-coral-500" onclick={() => removeLocation(location.id)} aria-label="Eliminar lugar">×</button></div></div>{:else}<p class="muted">Añade los lugares donde esconderás pistas.</p>{/each}</div></article>
				<article class="card">
					<div class="flex flex-wrap items-center justify-between gap-2">
						<h2 class="section-title">Pruebas <span>{bundle.puzzles.length}</span></h2>
						<div class="flex flex-wrap gap-2"><button type="button" class="button secondary" aria-expanded={showAiPuzzleCreator} onclick={() => { showAiPuzzleCreator = !showAiPuzzleCreator; aiPuzzleStatus = ''; generatedAiPuzzleId = ''; }}>Generar con IA</button><a class="button" href={`/generator?project=${bundle.project.id}`}>Crear manualmente</a></div>
					</div>
					{#if showAiPuzzleCreator}
						<div class="ai-puzzle-creator mt-4">
							<div><h3 class="font-display text-lg font-bold">Creación rápida con IA</h3><p class="muted mt-1">Elige el mecanismo base. La IA lo ambientará con el contexto del proyecto y guardará la prueba para que puedas revisarla después.</p></div>
							<label><span class="label">Tipo de prueba</span><select bind:value={aiPuzzleTemplateId}>{#each aiPuzzleTemplates as template}<option value={template.metadata.id}>{template.metadata.name}</option>{/each}</select><span class="field-help">{aiPuzzleTemplates.find((template) => template.metadata.id === aiPuzzleTemplateId)?.metadata.description}</span></label>
							<label><span class="label">Solución <strong>(obligatoria)</strong></span><input bind:value={aiPuzzleSolution} placeholder="Ej.: BRÚJULA" /><span class="field-help">Respuesta que deberá descubrir el equipo.</span></label>
							{#if aiPuzzleTemplateId === 'custom'}<label><span class="label">Descripción de la prueba <strong>(opcional)</strong></span><textarea rows="3" bind:value={aiPuzzleMechanism} placeholder="Ej.: Ordenar fragmentos de un mapa y leer las letras marcadas…"></textarea><span class="field-help">Si queda vacía, la IA inventará una dinámica usando el contexto del proyecto.</span></label>{/if}
							<div class="grid gap-3 sm:grid-cols-2">
								<label><span class="label">Lugar de la prueba <strong>(opcional)</strong></span><select bind:value={aiPuzzleStartLocationId}><option value="">Sin asignar</option>{#each bundle.locations as location}<option value={location.id}>{location.name}</option>{/each}</select></label>
								<label><span class="label">A dónde continúa <strong>(opcional)</strong></span><select bind:value={aiPuzzleDestinationLocationId}><option value="">Sin asignar</option>{#each bundle.locations as location}<option value={location.id}>{location.name}</option>{/each}</select></label>
							</div>
							<button type="button" class="button" class:generating={isGeneratingAiPuzzle} onclick={generateAiPuzzleFromProject} disabled={isGeneratingAiPuzzle || !aiPuzzleSolution.trim()}>{isGeneratingAiPuzzle ? 'Generando y guardando…' : 'Generar y guardar prueba'}</button>
							{#if !aiPuzzleSolution.trim()}<p class="field-help">Introduce una solución para habilitar la generación.</p>{/if}
							{#if aiPuzzleStatus}<p role="status" class:error-status={aiPuzzleStatus.startsWith('No se pudo')} class="ai-status">{aiPuzzleStatus} {#if generatedAiPuzzleId}<a class="font-bold underline" href={`/generator?project=${bundle.project.id}&puzzle=${generatedAiPuzzleId}`}>Revisar y editar</a>{/if}</p>{/if}
						</div>
					{/if}
					<div class="mt-4 space-y-3">{#each bundle.puzzles as puzzle}<div class="item"><div><strong>{puzzle.name}</strong><p class="muted">{bundle.locations.find((location) => location.id === puzzle.startLocationId)?.name ?? 'Sin punto de partida'} → {bundle.locations.find((location) => location.id === puzzle.destinationLocationId)?.name ?? 'Sin siguiente ubicación'}</p><p class="muted">{puzzle.templateId} · solución: {puzzle.solution} · {puzzle.materials.length} materiales</p></div><div class="flex flex-wrap justify-end gap-1"><a class="mini" href={`/generator?project=${bundle.project.id}&puzzle=${puzzle.id}`}>Editar</a><a class="mini" href={`/puzzles/${puzzle.id}/print?project=${bundle.project.id}`}>Ver / imprimir</a><button class="mini" onclick={() => duplicatePuzzle(puzzle.id)}>Duplicar</button><button class="mini danger" onclick={() => deletePuzzle(puzzle.id)}>Eliminar</button></div></div>{:else}<p class="muted">Todavía no hay pruebas. Puedes generarla con IA o crearla manualmente.</p>{/each}</div>
				</article>
			</section>
			<aside class="space-y-6">
				<article class="card"><h2 class="section-title">Equipos <span>{bundle.teams.length}</span></h2><div class="mt-4 flex gap-2"><input class="flex-1" bind:value={newTeam} placeholder="Equipo azul…" /><input type="color" aria-label="Color del equipo" bind:value={newTeamColor} class="max-w-14" /><button class="button" onclick={addTeam}>+</button></div><div class="mt-3">{#each bundle.teams as team}<div class="item"><strong><span class="mr-2 inline-block h-3 w-3 rounded-full" style={`background:${team.color ?? '#34a98b'}`}></span>{team.name}</strong><span class="flex gap-1"><a class="mini" href={`/play/${bundle.project.id}/${team.id}`}>Jugar</a><button class="mini" onclick={() => addTeamQr(team.id)} disabled={!bundle.puzzles.length}>Crear QR</button><button class="icon" onclick={() => removeTeam(team.id)}>×</button></span></div>{/each}</div></article>
				<article class="card"><h2 class="section-title">Rutas</h2><p class="muted">Orden de pruebas para cada equipo.</p><div class="mt-4 flex gap-2"><select bind:value={selectedRouteTeamId}>{#each bundle.teams as team}<option value={team.id}>{team.name}</option>{/each}</select><button class="button secondary" onclick={addRoute} disabled={!bundle.teams.length || !bundle.puzzles.length}>Crear</button></div>{#if !bundle.teams.length && !bundle.puzzles.length}<p class="empty-feedback">Necesitas al menos un equipo y una prueba para crear una ruta.</p>{:else if !bundle.teams.length}<p class="empty-feedback">Añade al menos un equipo para poder crear su ruta.</p>{:else if !bundle.puzzles.length}<p class="empty-feedback">Crea al menos una prueba para poder ordenar la ruta.</p>{/if}{#each bundle.routes as route}<div class="mt-4 rounded-lg bg-paper-100 p-3 text-sm"><div class="flex justify-between"><strong>{bundle.teams.find((team) => team.id === route.teamId)?.name ?? 'Equipo'}</strong><button class="icon" onclick={() => removeRoute(route.id)}>×</button></div><ol class="mt-2 space-y-2">{#each [...route.steps].sort((left, right) => left.order - right.order) as step, index}<li class="flex items-center justify-between gap-2"><span>{index + 1}. {bundle.puzzles.find((puzzle) => puzzle.id === step.puzzleId)?.name}</span><span><button class="icon" onclick={() => moveRouteStep(route.id, index, -1)}>↑</button><button class="icon" onclick={() => moveRouteStep(route.id, index, 1)}>↓</button></span></li>{/each}</ol></div>{/each}</article>
				<article class="card"><h2 class="section-title">Recursos generados</h2><p class="muted">Claves, letras o fragmentos que una prueba entrega a otra.</p>{#if !bundle.puzzles.length}<p class="empty-feedback">Crea una prueba antes de declarar los recursos que puede entregar.</p>{:else if !bundle.puzzles.some((puzzle) => (puzzle.resources ?? []).length)}<p class="empty-feedback">Todavía no hay recursos. Selecciona una prueba, escribe la clave y declara qué entrega.</p>{/if}<div class="mt-4 grid gap-2"><select bind:value={selectedResourcePuzzleId} disabled={!bundle.puzzles.length}>{#each bundle.puzzles as puzzle}<option value={puzzle.id}>{puzzle.name}</option>{/each}</select><div class="grid grid-cols-2 gap-2"><input bind:value={resourceKey} placeholder="red_key" disabled={!bundle.puzzles.length} /><input bind:value={resourceValue} placeholder="Valor" disabled={!bundle.puzzles.length} /></div><select bind:value={resourceType} disabled={!bundle.puzzles.length}><option value="key">Clave</option><option value="letter">Letra</option><option value="number">Número</option><option value="word">Palabra</option><option value="symbol">Símbolo</option><option value="map_fragment">Fragmento de mapa</option></select><button class="button secondary" onclick={addResource} disabled={!bundle.puzzles.length}>Declarar recurso</button></div>{#each bundle.puzzles as puzzle}{#each puzzle.resources ?? [] as resource}<div class="item text-sm"><span><strong>{resource.key}</strong><br><small>{puzzle.name} · {resource.type}</small></span><button class="icon" onclick={() => removeResource(puzzle.id, resource.key)}>×</button></div>{/each}{/each}</article>
				<article class="card"><h2 class="section-title">Dependencias</h2><p class="muted">Relaciona una prueba con el recurso que necesita otra.</p>{#if bundle.puzzles.length < 2}<p class="empty-feedback">Necesitas al menos dos pruebas para crear una dependencia entre ellas.</p>{:else if !bundle.dependencies.length}<p class="empty-feedback">Todavía no hay dependencias. Indica qué prueba entrega un recurso y cuál lo necesita.</p>{/if}<div class="mt-4 grid gap-2"><select bind:value={dependencySourceId} disabled={bundle.puzzles.length < 2}>{#each bundle.puzzles as puzzle}<option value={puzzle.id}>Origen: {puzzle.name}</option>{/each}</select><select bind:value={dependencyTargetId} disabled={bundle.puzzles.length < 2}>{#each bundle.puzzles as puzzle}<option value={puzzle.id}>Destino: {puzzle.name}</option>{/each}</select><input bind:value={dependencyKey} placeholder="Recurso necesario, p. ej. red_key" disabled={bundle.puzzles.length < 2} /><button class="button secondary" onclick={addDependency} disabled={bundle.puzzles.length < 2}>Añadir relación</button></div>{#each bundle.dependencies as dependency, index}<div class="item text-sm"><span>{bundle.puzzles.find((puzzle) => puzzle.id === dependency.sourcePuzzleId)?.name} <strong>→ {dependency.resourceKey} →</strong> {bundle.puzzles.find((puzzle) => puzzle.id === dependency.targetPuzzleId)?.name}</span><button class="icon" onclick={() => removeDependency(index)}>×</button></div>{/each}</article>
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
	.button { cursor: pointer; border: 0; border-radius: .6rem; background: #10243e; padding: .65rem 1rem; color: white; font-weight: 600; }
	.button:disabled { cursor: not-allowed; opacity: .6; }
	.button.saving:disabled { cursor: wait; }
	.button.generating:disabled { cursor: wait; }
	.button.secondary { background: #edf1f3; color: #10243e; }
	.ai-puzzle-creator { display: grid; gap: 1rem; border: 1px solid #10243e22; border-left: 4px solid #e76551; border-radius: .75rem; background: white; padding: 1rem; }
	.ai-status { border-left: 3px solid #34a98b; background: #34a98b12; padding: .65rem .75rem; color: #1d3a5a; font-size: .82rem; }
	.ai-status.error-status { border-left-color: #e76551; background: #e7655112; }
	.item { display: flex; align-items: center; justify-content: space-between; gap: 1rem; border-top: 1px solid #10243e16; padding: .7rem 0; }
	.icon { border: 0; background: transparent; padding: .25rem .4rem; color: #10243e99; }
	.tag { display: inline-block; border-radius: 999px; background: #f4c95d99; padding: .15rem .45rem; font: .62rem var(--font-mono); color: #10243e; }
	.tag-guide { margin-top: .75rem; border-left: 3px solid #f4c95d; background: #fff; padding: .65rem .8rem; font-size: .78rem; }
	.tag-guide summary { cursor: pointer; font-weight: 700; }
	.tag-guide dl { display: grid; gap: .55rem; margin-top: .75rem; }
	.tag-guide dt { font-weight: 700; }
	.tag-guide dd { color: #1d3a5a99; }
	@media (min-width: 640px) { .tag-guide dl { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
	.mini { border: 1px solid #10243e22; border-radius: .4rem; background: white; padding: .35rem .5rem; font-size: .7rem; font-weight: 700; }
	.mini.danger { color: #e76551; }
	.muted { color: #1d3a5a99; font-size: .85rem; }
	.empty-feedback { margin-top: .75rem; border-left: 3px solid #f4c95d; padding-left: .7rem; color: #1d3a5acc; font-size: .82rem; }
	.field-help { display: block; margin-top: .25rem; color: #1d3a5a99; font-size: .75rem; line-height: 1.35; }
</style>
