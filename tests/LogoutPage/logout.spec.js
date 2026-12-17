import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage/LoginPage.js';
import { LogoutPage } from '../../pages/LogoutPage/LogoutPage.js';
import { users } from '../../test-data/users.js';

test.describe('Logout Page Test Cases', () => 
{
  test.describe('Positive Test Cases', () => 
  {
    test.beforeEach(async ({ page }) => {
      const logoutPage = LogoutPage(page);
      await logoutPage.gotoInventory();
      await logoutPage.expectAuthenticatedInventory();
    });

    test('Verify that standard user can log out from inventory', async ({ page }) => {
      const logoutPage = LogoutPage(page);
      await logoutPage.logout();
      await logoutPage.expectLogoutSuccess();
    });

    test('Verify that logout redirects the user to the login page', async ({ page }) => {
      const logoutPage = LogoutPage(page);
      await logoutPage.logout();
      await LoginPage(page).expectOnLoginUrl();
    });

    test('Verify that user can sign in again after logout', async ({ page }) => {
      const logoutPage = LogoutPage(page);
      const loginPage = LoginPage(page);
      await logoutPage.logout();
      await logoutPage.expectLogoutSuccess();
      await loginPage.login(users.standard.username, users.standard.password);
      await loginPage.expectLoginSuccess();
    });

    test('Verify that opening the menu shows the logout option before signing out', async ({
      page,
    }) => {
      await LogoutPage(page).expectLogoutLinkVisibleInMenu();
    });
  });

  test.describe('Positive Test Cases — session login', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('Verify that problem user can log out successfully', async ({ page }) => {
      const logoutPage = LogoutPage(page);
      await logoutPage.loginAs(users.problem);
      await logoutPage.logout();
      await logoutPage.expectLogoutSuccess();
    });

    test('Verify that visual user can log out successfully', async ({ page }) => {
      const logoutPage = LogoutPage(page);
      await logoutPage.loginAs(users.visual);
      await logoutPage.logout();
      await logoutPage.expectLogoutSuccess();
    });

    test('Verify that error user can log out successfully', async ({ page }) => {
      const logoutPage = LogoutPage(page);
      await logoutPage.loginAs(users.error);
      await logoutPage.logout();
      await logoutPage.expectLogoutSuccess();
    });
  });

  test.describe('Negative Test Cases', () => {
    test.describe('Unauthenticated', () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test('Verify that the logout menu is not available on the login page', async ({ page }) => {
        const logoutPage = LogoutPage(page);
        await LoginPage(page).goto();
        await logoutPage.expectLoginPageWithoutMenu();
      });

      test('Verify that unauthenticated user cannot access inventory without logging in', async ({
        page,
      }) => {
        const logoutPage = LogoutPage(page);
        await logoutPage.expectProtectedRouteRequiresLogin(() => logoutPage.gotoInventory());
      });

      test('Verify that unauthenticated user cannot access cart without logging in', async ({
        page,
      }) => {
        const logoutPage = LogoutPage(page);
        await logoutPage.expectProtectedRouteRequiresLogin(() => logoutPage.gotoCart());
      });
    });

    test.describe('After logout', () => {
      test.beforeEach(async ({ page }) => {
        const logoutPage = LogoutPage(page);
        await logoutPage.gotoInventory();
        await logoutPage.logout();
        await logoutPage.expectLogoutSuccess();
      });

      test('Verify that inventory is not accessible after logout', async ({ page }) => {
        const logoutPage = LogoutPage(page);
        await logoutPage.gotoInventory();
        await LoginPage(page).expectSignInFormVisible();
      });

      test('Verify that cart is not accessible after logout', async ({ page }) => {
        const logoutPage = LogoutPage(page);
        await logoutPage.gotoCart();
        await LoginPage(page).expectSignInFormVisible();
      });

      test('Verify that inventory container is not shown after logout', async ({ page }) => {
        const logoutPage = LogoutPage(page);
        await logoutPage.gotoInventory();
        await logoutPage.assert.hard.isHidden(logoutPage.Container.inventory);
      });
    });
  });

  test.describe('Smoke Test Cases', () => {
    test('Verify that authenticated user can open menu and log out quickly', async ({ page }) => {
      const logoutPage = LogoutPage(page);
      await logoutPage.gotoInventory();
      await logoutPage.logout();
      await logoutPage.expectLogoutSuccess();
    });
  });

  test.describe('Sanity Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      await LogoutPage(page).gotoInventory();
    });

    test('Verify that inventory loads for an authenticated user before logout', async ({ page }) => {
      await LogoutPage(page).expectAuthenticatedInventory();
    });

    test('Verify that the burger menu can be opened and closed on inventory', async ({ page }) => {
      const logoutPage = LogoutPage(page);
      await logoutPage.openMenu();
      await logoutPage.expectMenuOpen();
      await logoutPage.closeMenu();
      await logoutPage.expectMenuClosed();
    });
  });

  test.describe('UI Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      const logoutPage = LogoutPage(page);
      await logoutPage.gotoInventory();
      await logoutPage.expectAuthenticatedInventory();
    });

    test('Verify that the open menu button is visible on the inventory page', async ({ page }) => {
      await LogoutPage(page).expectMenuButtonVisible();
    });

    test('Verify that the inventory header and cart link are visible before logout', async ({
      page,
    }) => {
      await LogoutPage(page).expectInventoryHeaderVisible();
    });

    test('Verify that all sidebar navigation links are visible when the menu is open', async ({
      page,
    }) => {
      await LogoutPage(page).expectSidebarNavigationLinks();
    });

    test('Verify that the logout link is visible and labelled in the sidebar', async ({ page }) => {
      await LogoutPage(page).expectLogoutLinkVisibleInMenu();
    });

    test('Verify that the side menu can be closed and hides logout', async ({ page }) => {
      const logoutPage = LogoutPage(page);
      await logoutPage.openMenu();
      await logoutPage.expectMenuOpen();
      await logoutPage.closeMenu();
      await logoutPage.expectMenuClosed();
    });

    test('Verify that the authenticated logout menu layout matches expectations', async ({
      page,
    }) => {
      await LogoutPage(page).expectLogoutMenuUILayout();
    });

    test('Verify that the login page after logout does not show the inventory menu', async ({
      page,
    }) => {
      const logoutPage = LogoutPage(page);
      await logoutPage.logout();
      await logoutPage.expectLoginPageWithoutMenu();
    });
  });
});