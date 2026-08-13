<svelte:head><title>Taller de pruebas | Gincana</title><meta name="description" content="Diseña pruebas completas y materiales imprimibles para tu próxima gincana." /></svelte:head>

<main class="min-h-screen px-6 py-8 md:px-10 lg:px-16">
	<nav class="mx-auto flex max-w-7xl items-center justify-between border-b border-ink-950/15 pb-5">
		<a href="/" class="font-display text-xl font-bold tracking-tight">Taller de pruebas</a>
		<a href="/projects" class="text-sm font-semibold text-ink-800 hover:underline">Mis proyectos</a>
	</nav>
	<section class="mx-auto grid max-w-7xl items-center gap-12 py-16 lg:grid-cols-[1fr_0.9fr] lg:py-24">
		<div>
			<p class="mb-5 font-mono text-xs font-bold uppercase tracking-[.22em] text-coral-500">Del acertijo al montaje físico</p>
			<h1 class="max-w-3xl font-display text-5xl leading-[.98] font-black tracking-[-.04em] md:text-7xl">Una prueba no termina al descubrir la respuesta.</h1>
			<p class="mt-7 max-w-xl text-lg leading-8 text-ink-800/80">Genera el reto, las pistas, los materiales para participantes y la ficha de montaje del monitor en un mismo taller.</p>
			<div class="mt-9 flex flex-wrap gap-3">
				<a href="/generator" class="cursor-pointer bg-ink-950 px-6 py-3.5 font-bold text-white shadow-[6px_6px_0_#f4c95d] transition hover:-translate-y-0.5">Crear una prueba</a>
				<a href="/projects/new" class="cursor-pointer border border-ink-950/30 bg-paper-50 px-6 py-3.5 font-bold hover:border-ink-950">Montar una gincana</a>
			</div>
		</div>
		<div class="relative mx-auto w-full max-w-xl bg-paper-50 p-6 shadow-[0_24px_70px_rgb(16_36_62/.16)] md:p-9">
			<div class="absolute -top-3 left-12 h-7 w-32 -rotate-2 bg-tape-400/90"></div>
			<div class="mb-8 flex items-start justify-between border-b border-ink-950/15 pb-6">
				<div><p class="font-mono text-xs uppercase tracking-widest text-ink-800/60">Prueba 04</p><h2 class="font-display text-3xl font-bold">La clave del piano</h2></div>
				<span class="rounded-full bg-mint-500/15 px-3 py-1 font-mono text-xs font-bold text-mint-500">LISTA</span>
			</div>
			<div class="grid grid-cols-[28px_1fr] gap-x-4 gap-y-0">
				{#each [['PISCINA','Recoge la pista'],['SOFÁ','Encuentra la clave'],['PIANO','Resuelve el destino']] as step, index}
					<div class="relative flex justify-center"><span class="z-10 mt-1 h-3 w-3 rounded-full border-2 border-ink-950 bg-paper-50"></span>{#if index < 2}<span class="absolute top-4 h-full w-px bg-ink-950/30"></span>{/if}</div>
					<div class="pb-8"><p class="font-mono text-xs font-bold text-coral-500">{step[0]}</p><p class="mt-1 font-semibold">{step[1]}</p></div>
				{/each}
			</div>
			<div class="bg-ink-950 p-5 font-mono text-2xl font-bold tracking-[.32em] text-white">SLDQR</div>
		</div>
	</section>
</main>
