import { expect, test } from '@playwright/test';

test('creates a project and opens its editor', async ({ page }) => {
	await page.addInitScript(() => Object.defineProperty(Crypto.prototype, 'randomUUID', { configurable: true, value: undefined }));
	await page.goto('/projects/new');
	await page.getByLabel('Nombre del proyecto').fill('Proyecto de prueba');
	await page.getByRole('button', { name: 'Crear proyecto' }).click();
	await expect(page).toHaveURL(/\/projects\/project-/);
	await expect(page.getByRole('heading', { name: 'Proyecto de prueba' })).toBeVisible();
	await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('gincana.projects.v1') ?? '[]').length)).toBe(1);

	await page.getByPlaceholder('Nombre del lugar…').fill('Piscina');
	await page.getByPlaceholder('Descripción opcional…').fill('Junto al trampolín');
	await page.getByRole('button', { name: 'Añadir lugar' }).click();
	await expect(page.getByText('Piscina', { exact: true })).toBeVisible();

	await page.getByPlaceholder('Equipo azul…').fill('Equipo coral');
	await page.getByRole('button', { name: '+', exact: true }).click();
	const teamsCard = page.locator('article').filter({ has: page.getByRole('heading', { name: /Equipos/ }) });
	await expect(teamsCard.getByText('Equipo coral', { exact: true })).toBeVisible();

	await page.getByRole('button', { name: 'Guardar cambios' }).click();
	await page.reload();
	await expect(page.getByText('Piscina', { exact: true })).toBeVisible();
	await expect(teamsCard.getByText('Equipo coral', { exact: true })).toBeVisible();
});

test('landing actions work without relying on client-side button handlers', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('link', { name: 'Montar una gincana' }).click();
	await expect(page).toHaveURL(/\/projects\/new$/);
	await page.goto('/');
	await page.getByRole('link', { name: 'Crear una prueba' }).click();
	await expect(page).toHaveURL(/\/generator$/);
});
