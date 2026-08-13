# Taller de pruebas

> [!WARNING]
> **Estado: idea / prototipo no funcional.** Este repositorio conserva una
> exploración temprana del concepto. La aplicación está incompleta, no está
> preparada para uso real y no debe considerarse una versión utilizable.

Web application for designing complete activities for scavenger hunts, camps and escape rooms. Each template produces structured puzzle content, progressive hints, printable materials and an organizer setup card.

## Development

Requirements: Node.js 22 and pnpm 10.

```sh
pnpm install
pnpm dev
```

Run the quality gates with:

```sh
pnpm check
pnpm test
pnpm test:e2e
pnpm build
```

## Portable deployment

The SvelteKit Node adapter creates a self-contained server. A multi-stage Docker image is also included:

```sh
docker compose up --build
```

The application is available at `http://localhost:3000`. The MVP persists projects with `LocalProjectRepository`; the `ProjectRepository` interface can later be implemented with PostgreSQL/Supabase without coupling the editor to either provider.

## Print and PDF

Each project print page offers separate organizer, solutions, setup-by-location and participant views. The browser print dialog can save any of them as PDF. For an automated PDF from a reachable print URL:

```sh
pnpm pdf http://localhost:3000/projects/PROJECT_ID/print?view=participants exports/participants.pdf
```

Because the MVP repository uses browser-local storage, the automated browser must have access to the same persisted project data. A shared PostgreSQL/Supabase repository removes that limitation in a multi-user deployment.

## Gameplay and QR

Create a team and route in the project editor, then use its `Jugar` link. `Crear QR` adds a printable QR entry that opens the same team route. The gameplay flow presents participant-safe materials, progressive hints, normalized answer validation and navigation to the next route step.

## Architecture

- `src/lib/puzzles`: engine, registry and deterministic templates.
- `src/lib/domain`: entities and Zod schemas.
- `src/lib/storage`: persistence contract and local adapter.
- `src/lib/validation`: project, route and dependency checks.
- `src/lib/materials`: physical setup grouped by location.
- `src/lib/themes`: presentation separated from puzzle logic.
- `src/lib/ai`: future narrative provider contract, never used for deterministic logic.

Code, types, comments and internal technical documentation are written in English. The user interface is in Spanish.
