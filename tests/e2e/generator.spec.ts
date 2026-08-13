import { expect, test } from '@playwright/test';

test('generates and edits a complete Caesar puzzle', async ({ page }) => {
	await page.goto('/generator');
	await page.getByLabel('Solución').fill('PIANO');
	await page.getByLabel('Desplazamiento').fill('3');
	await page.getByRole('button', { name: 'Generar prueba completa' }).click();
	await expect(page.getByText('SLDQR', { exact: true }).first()).toBeVisible();
	await expect(page.getByText('Materiales listos para montar')).toBeVisible();
	const externalCard = page.locator('article').filter({ hasText: 'Clave externa' });
	await expect(externalCard).toBeVisible();
	await externalCard.locator('textarea').fill('La marea mueve las letras.');
	await expect(externalCard.locator('textarea')).toHaveValue('La marea mueve las letras.');
});
