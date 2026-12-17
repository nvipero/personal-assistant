import { expect, test } from '@playwright/test'

test('a signed-out visitor is sent to the login page with the Google sign-in button', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('button', { name: 'Kirjaudu Google-tilillä' })).toBeVisible()
})
