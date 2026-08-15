<svelte:head><title>Taller de pruebas | Diseña tu gincana</title><meta name="description" content="Diseña gincanas completas con pruebas, rutas, materiales imprimibles y generación asistida por IA." /></svelte:head>

<main class="min-h-screen px-6 py-8 md:px-10 lg:px-16">
	<nav class="mx-auto flex max-w-7xl items-center justify-between border-b border-ink-950/15 pb-5">
		<a href="/" class="font-display text-xl font-bold tracking-tight">Taller de pruebas</a>
		<a href="/projects" class="text-sm font-semibold text-ink-800 hover:underline">Mis proyectos</a>
	</nav>
	<section class="mx-auto grid max-w-7xl items-center gap-12 py-16 lg:grid-cols-[1fr_0.9fr] lg:py-24">
		<div>
			<p class="mb-5 font-mono text-xs font-bold uppercase tracking-[.22em] text-coral-500">Del acertijo al montaje físico</p>
			<h1 class="max-w-3xl font-display text-5xl leading-[.98] font-black tracking-[-.04em] md:text-7xl">Una prueba no termina al descubrir la respuesta.</h1>
			<p class="mt-7 max-w-xl text-lg leading-8 text-ink-800/80">Organiza lugares, pruebas, equipos y rutas. Usa una plantilla, diseña una prueba propia o deja que la IA prepare una propuesta que siempre podrás revisar.</p>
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
			<div class="bg-ink-950 p-5 font-mono text-2xl font-bold tracking-[.32em] text-white">SLDPR</div>
		</div>
	</section>
	<section class="mx-auto max-w-7xl border-t border-ink-950/15 py-14 md:py-20">
		<div class="max-w-2xl"><p class="font-mono text-xs font-bold uppercase tracking-[.22em] text-coral-500">De la idea al recorrido</p><h2 class="mt-3 font-display text-4xl font-black tracking-tight md:text-5xl">Todo lo necesario para ponerla en marcha.</h2><p class="mt-4 text-ink-800/70">El proyecto mantiene juntas las decisiones creativas y las instrucciones prácticas para que participantes y monitores reciban solo lo que necesitan.</p></div>
		<div class="mt-9 grid gap-4 md:grid-cols-3">
			<article class="border border-ink-950/15 bg-paper-50 p-6"><span class="font-mono text-xs font-bold text-coral-500">01 · CONTEXTO</span><h3 class="mt-3 font-display text-2xl font-bold">Define el terreno</h3><p class="mt-2 leading-7 text-ink-800/70">Registra el tema, la edad, los lugares disponibles y qué puede colocarse realmente en cada espacio.</p></article>
			<article class="border border-ink-950/15 bg-paper-50 p-6"><span class="font-mono text-xs font-bold text-coral-500">02 · PRUEBAS</span><h3 class="mt-3 font-display text-2xl font-bold">Crea con control</h3><p class="mt-2 leading-7 text-ink-800/70">Elige una plantilla fiable o una prueba personalizada. La IA puede ambientar y proponer contenido sin ocultar la edición manual.</p></article>
			<article class="border border-ink-950/15 bg-paper-50 p-6"><span class="font-mono text-xs font-bold text-coral-500">03 · MONTAJE</span><h3 class="mt-3 font-display text-2xl font-bold">Prepara y dirige</h3><p class="mt-2 leading-7 text-ink-800/70">Genera pistas, materiales, soluciones, fichas para monitores, rutas de equipos y accesos mediante QR.</p></article>
		</div>
		<div class="mt-6 border-l-4 border-tape-400 bg-paper-50 px-5 py-4 text-sm text-ink-800/70"><strong>Prototipo local:</strong> tus proyectos se guardan en este navegador. No hay todavía sincronización entre dispositivos ni copia de seguridad remota.</div>
	</section>
</main>
