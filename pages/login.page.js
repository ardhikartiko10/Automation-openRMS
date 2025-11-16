// pages/login.page.js
import { expect } from '@playwright/test';

export class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.inputEmail    = page.getByRole('textbox', { name: 'Username:' });
    this.inputPassword = page.getByLabel('Password:') || page.getByRole('textbox', { name: 'Password:' });
    this.btnSignIn     = page.locator('#loginButton');
    this.btnLogout     = page.locator('a:has-text("Logout")');
    this.togglePassword= page.locator('#togglePassword');
    this.errorLocation = page.locator('#sessionLocationError');
    this.locationSelected = page.getByText('Inpatient Ward');
    this.successLogo   = page.locator("img[src='/openmrs/ms/uiframework/resource/uicommons/images/logo/openmrs-with-title-small.png']");
    this.menuFindPatientRecord = page.getByRole('link', { name: 'Find Patient Record' });
    this.errorAlert    = page.getByRole('alert');
    this.search = page.locator('input[type="text"]');
  }

  async goto() {
    await this.page.goto('https://o2.openmrs.org/openmrs/login.htm', { waitUntil: 'domcontentloaded' });
  }

  /**
   * @param {string} email
   * @param {string} password
   */
  async login(email, password) {
    // fill credentials
    await this.inputEmail.waitFor({ state: 'visible', timeout: 5000 });
    await this.inputEmail.fill(email);
    await this.inputPassword.waitFor({ state: 'visible', timeout: 5000 });
    await this.inputPassword.fill(password);

    // hidepassword
    if (await this.togglePassword.count()) {
      await this.togglePassword.click().catch(() => {});
      await this.page.waitForTimeout(3000);
    }

    await this.btnSignIn.waitFor({ state: 'visible', timeout: 5000 });
    await this.btnSignIn.click();

    if (await this.errorLocation.isVisible({ timeout: 8000 }).catch(() => false)) {      
      await this.page.waitForTimeout(3000);
      // click the location choice
      await this.locationSelected.waitFor({ state: 'visible', timeout: 5000 });
      await this.locationSelected.click();
      //sign in
      await this.btnSignIn.waitFor({ state: 'visible', timeout: 5000 });
      await this.btnSignIn.click();
    }

    const maxWait = 20000; // ms
    const pollInterval = 500; // ms
    const start = Date.now();

    while (Date.now() - start < maxWait) {
      // sukses?
      if (await this.successLogo.isVisible({ timeout: 1000 }).catch(() => false)) {
        await this.menuFindPatientRecord.click();
        await this.search.fill('Test');
        await this.page.waitForTimeout(3000);
        return { status: 'success' };
      }

      // tidak sukses
      if (await this.errorAlert.isVisible({ timeout: 1000 }).catch(() => false)) {
        const msg = await this.errorAlert.textContent().catch(() => 'unknown error');
        return { status: 'failure', message: msg?.trim() || 'error alert shown' };
      }

      await this.page.waitForTimeout(pollInterval);
    }
    return { status: 'failure', message: 'login did not produce success or visible error within timeout' };
  }

  async logout() {
    if (await this.btnLogout.isVisible({ timeout: 2000 }).catch(() => false)) {
      await this.btnLogout.click();
    }
  }
}
