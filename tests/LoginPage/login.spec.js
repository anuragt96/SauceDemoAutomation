import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage/LoginPage.js';
import { loginMessages, users } from '../../test-data/users.js';

test.describe('Login Page Test Cases', () => {
  test.describe('Positive Test Cases', () => {
    test('Verify that standard user lands on inventory', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.login(users.standard.username, users.standard.password);
      await loginPage.expectLoginSuccess();
    });

    test('Verify that problem user can sign in successfully', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.login(users.problem.username, users.problem.password);
      await loginPage.expectLoginSuccess();
    });

    test('Verify that performance glitch user can sign in successfully', async ({ page }) => {
      test.setTimeout(120_000);
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.login(users.performanceGlitch.username, users.performanceGlitch.password);
      await loginPage.expectLoginSuccess();
    });

    test('Verify that error user can sign in successfully', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.login(users.error.username, users.error.password);
      await loginPage.expectLoginSuccess();
    });

    test('Verify that visual user can sign in successfully', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.login(users.visual.username, users.visual.password);
      await loginPage.expectLoginSuccess();
    });

    test('Verify that login page shows the sign-in form', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.expectSignInFormVisible();
    });
  });

  test.describe('Negative Test Cases', () => {
    test('Verify that locked out user sees an error', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.login(users.lockedOut.username, users.lockedOut.password);
      await loginPage.expectError(loginMessages.lockedOut);
      await loginPage.expectOnLoginUrl();
    });

    test('Verify that empty username shows an error', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.submit();
      await loginPage.expectError(loginMessages.usernameRequired);
    });

    test('Verify that empty password shows an error', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.login(users.standard.username, '');
      await loginPage.expectError(loginMessages.passwordRequired);
    });

    test('Verify that username without password on submit shows an error', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.fillUsername(users.standard.username);
      await loginPage.submit();
      await loginPage.expectError(loginMessages.passwordRequired);
    });

    test('Verify that wrong credentials show an error', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.login(users.invalid.username, users.invalid.password);
      await loginPage.expectError(loginMessages.invalidCredentials);
    });

    test('Verify that valid username with wrong password shows an error', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.login(users.standard.username, users.invalid.password);
      await loginPage.expectError(loginMessages.invalidCredentials);
    });

    test('Verify that error can be dismissed and user stays on login page', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.submit();
      await loginPage.expectError(loginMessages.usernameRequired);
      await loginPage.dismissError();
      await loginPage.expectErrorHidden();
      await loginPage.expectOnLoginUrl();
    });
  });

  test.describe('Smoke Test Cases', () => {
    test('Verify that standard user can sign in and open inventory', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.login(users.standard.username, users.standard.password);
      await loginPage.expectLoginSuccess();
    });
  });

  test.describe('Sanity Test Cases', () => {
    test('Verify that login screen shows username, password, and login button', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.expectLoginFieldsVisible();
    });

    test('Verify that user remains on login page after a failed sign-in attempt', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.goto();
      await loginPage.login(users.lockedOut.username, users.lockedOut.password);
      await loginPage.expectOnLoginUrl();
    });
  });

  test.describe('UI Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      await LoginPage(page).goto();
    });

    test('Verify that the page title is Swag Labs', async ({ page }) => {
      await LoginPage(page).expectPageTitle();
    });

    test('Verify that the Swag Labs logo is visible on the login screen', async ({ page }) => {
      await LoginPage(page).expectLogoVisible();
    });

    test('Verify that the login box and wrapper layout are visible', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.assert.hard.isVisible(loginPage.Container.loginBox);
      await loginPage.assert.hard.isVisible(loginPage.Container.wrapper);
    });

    test('Verify that accepted usernames are shown in the credentials panel', async ({ page }) => {
      await LoginPage(page).expectCredentialsHelpVisible();
    });

    test('Verify that the password hint is shown for all users', async ({ page }) => {
      await LoginPage(page).expectPasswordHintVisible();
    });

    test('Verify that username and password fields show the correct placeholders', async ({
      page,
    }) => {
      await LoginPage(page).expectFieldPlaceholders();
    });

    test('Verify that the password field is masked', async ({ page }) => {
      await LoginPage(page).expectPasswordFieldMasked();
    });

    test('Verify that the login button displays the Login label', async ({ page }) => {
      await LoginPage(page).expectLoginButtonLabel();
    });

    test('Verify that the full login UI layout matches expectations', async ({ page }) => {
      await LoginPage(page).expectLoginUILayout();
    });

    test('Verify that an error message displays the error icon and dismiss control', async ({
      page,
    }) => {
      const loginPage = LoginPage(page);
      await loginPage.submit();
      await loginPage.expectError(loginMessages.usernameRequired);
      await loginPage.assert.hard.isVisible(loginPage.Button.errorDismiss);
      await loginPage.assert.hard.isVisible(page.locator('[data-test="error"] .error-button'));
    });

    test('Verify that dismissed error clears the error banner', async ({ page }) => {
      const loginPage = LoginPage(page);
      await loginPage.login(users.lockedOut.username, users.lockedOut.password);
      await loginPage.expectError(loginMessages.lockedOut);
      await loginPage.dismissError();
      await loginPage.expectErrorHidden();
    });
  });
});