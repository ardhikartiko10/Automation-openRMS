
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import loginData from '../data/loginData.json';

loginData.forEach((data, index) => {
  const emailKey = `email${index + 1}`;
  const passwordKey = `password${index + 1}`;

  test(`Login #${index + 1} with ${data[emailKey]} — expect success: ${data.expectSuccess}`, async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    console.log(`login with email: ${data[emailKey]}, password: ${data[passwordKey]}`);

    if (!data[emailKey] || !data[passwordKey]) {
      throw new Error(`Email or password is undefined: ${emailKey} or ${passwordKey}`);
    }

    const result = await loginPage.login(data[emailKey], data[passwordKey]);

    if (data.expectSuccess) {
      expect(result.status).toBe('success');
      await expect(page.getByRole('link', { name: 'Find Patient Record' })).toBeVisible({ timeout: 5000 });
    } else {
      expect(result.status).toBe('failure');
      console.log('Login failed. message:', result.message);
      await expect(page.getByRole('alert')).toBeVisible({ timeout: 5000 });
    }

    await loginPage.logout().catch(() => {});
  });
});
