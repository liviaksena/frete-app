import { expect, test, type Page } from '@playwright/test'

async function registrar(page: Page, crs: string, valor: string, data?: string) {
  await page.getByRole('button', { name: '+ Novo frete' }).click()
  if (data) await page.getByLabel('Dia').fill(data)
  await page.getByLabel('Número CRS').fill(crs)
  await page.getByLabel('Valor (R$)').fill(valor)
  await page.getByRole('button', { name: 'Salvar' }).click()
}

test('registra o frete do exemplo e ele continua lá depois de reabrir', async ({ page }) => {
  await page.goto('/')
  await registrar(page, '1195676', '70,50')
  await expect(page.getByText('CRS 1195676')).toBeVisible()
  await expect(page.getByText('R$ 70,50')).toBeVisible()
  await expect(page.getByText('Guardado no celular')).toBeVisible()
  await page.reload()
  await expect(page.getByText('CRS 1195676')).toBeVisible()
})

test('recusa CRS repetido e valor inválido, com mensagem em português', async ({ page }) => {
  await page.goto('/')
  await registrar(page, '1195676', '70,50')
  await registrar(page, '1195676', '10')
  await expect(page.getByRole('alert')).toHaveText('Esse número CRS já foi registrado.')
  await page.getByLabel('Número CRS').fill('1197890')
  await page.getByLabel('Valor (R$)').fill('0')
  await page.getByRole('button', { name: 'Salvar' }).click()
  await expect(page.getByRole('alert')).toContainText('Digite o valor')
})

test('permite dois fretes no mesmo dia', async ({ page }) => {
  await page.goto('/')
  await registrar(page, '1195676', '70,50')
  await registrar(page, '1197890', '120')
  await expect(page.getByText('CRS 1195676')).toBeVisible()
  await expect(page.getByText('CRS 1197890')).toBeVisible()
})

test('frete de outro dia não pode ser editado pelo motorista', async ({ page }) => {
  await page.goto('/')
  await registrar(page, '1111', '50', '2020-01-10')
  await expect(page.getByRole('button', { name: /CRS 1111/ })).toBeDisabled()
})

test('apagar frete do dia', async ({ page }) => {
  await page.goto('/')
  await registrar(page, '1195676', '70,50')
  await page.getByRole('button', { name: /CRS 1195676/ }).click()
  page.once('dialog', (d) => d.accept())
  await page.getByRole('button', { name: 'Apagar frete' }).click()
  await expect(page.getByText('CRS 1195676')).toHaveCount(0)
})

test('funciona sem internet: abre e registra com a rede desligada', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready) // espera o app ser guardado no celular
  await page.reload() // agora o service worker controla a página
  await context.setOffline(true)
  await page.reload()
  await registrar(page, '1195676', '70,50')
  await expect(page.getByText('CRS 1195676')).toBeVisible()
  await page.reload()
  await expect(page.getByText('CRS 1195676')).toBeVisible()
})

test('o app é instalável: tem manifesto com nome e ícones', async ({ request }) => {
  const m = await (await request.get('/manifest.webmanifest')).json()
  expect(m.name).toBe('Fretes')
  expect(m.display).toBe('standalone')
  expect(m.icons.map((i: { sizes: string }) => i.sizes)).toEqual(['192x192', '512x512'])
})
