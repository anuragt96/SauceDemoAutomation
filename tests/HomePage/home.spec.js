import { test } from '@playwright/test';
import { HomePage } from '../../pages/HomePage/HomePage.js';
import { LoginPage } from '../../pages/LoginPage/LoginPage.js';
import {
  expectedProductCount,
  expectedProductNamesAz,
  expectedProductNamesZa,
  expectedProductPricesHiLo,
  expectedProductPricesLoHi,
  products,
  sortOptions,
} from '../../test-data/products.js';
import { users } from '../../test-data/users.js';

test.describe('Home Page Test Cases', () => {
  test.describe('Positive Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.goto();
      await homePage.expectLoaded();
    });

    test('Verify that home page loads inventory for an authenticated user', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.expectProductsHeading();
      await homePage.expectProductCount(expectedProductCount);
    });

    test('Verify that products are listed in Name A to Z by default', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.expectDefaultSortSelected();
      await homePage.expectProductNamesOrder(expectedProductNamesAz);
    });

    test('Verify that sorting by Name Z to A reorders products', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.sortByValue(sortOptions.nameZa.value);
      await homePage.expectProductNamesOrder(expectedProductNamesZa);
    });

    test('Verify that sorting by Price low to high reorders products', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.sortByValue(sortOptions.priceLoHi.value);
      await homePage.expectProductPricesOrder(expectedProductPricesLoHi);
    });

    test('Verify that sorting by Price high to low reorders products', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.sortByValue(sortOptions.priceHiLo.value);
      await homePage.expectProductPricesOrder(expectedProductPricesHiLo);
    });

    test('Verify that adding a product updates the cart badge', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.addProduct(products.backpack.slug);
      await homePage.expectCartBadgeCount(1);
      await homePage.expectRemoveButtonVisible(products.backpack.slug);
    });

    test('Verify that removing a product clears the cart badge', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.addProduct(products.bikeLight.slug);
      await homePage.expectCartBadgeCount(1);
      await homePage.removeProduct(products.bikeLight.slug);
      await homePage.expectCartBadgeHidden();
      await homePage.expectAddButtonVisible(products.bikeLight.slug);
    });

    test('Verify that cart badge counts multiple added products', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.addProduct(products.backpack.slug);
      await homePage.addProduct(products.onesie.slug);
      await homePage.expectCartBadgeCount(2);
    });

    test('Verify that opening the cart navigates to the cart page', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.addProduct(products.backpack.slug);
      await homePage.openCart();
      await homePage.expectOnCartUrl();
    });

    test('Verify that Reset App State clears cart selections on home', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.addProduct(products.fleeceJacket.slug);
      await homePage.expectCartBadgeCount(1);
      await homePage.resetAppState();
      await homePage.expectCartBadgeHidden();
      await homePage.expectAddButtonVisible(products.fleeceJacket.slug);
    });
  });

  test.describe('Positive Test Cases — session login', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('Verify that problem user can land on home after login', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.loginAs(users.problem);
      await homePage.expectLoaded();
      await homePage.expectProductsHeading();
    });

    test('Verify that visual user can land on home after login', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.loginAs(users.visual);
      await homePage.expectLoaded();
    });

    test('Verify that error user can land on home after login', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.loginAs(users.error);
      await homePage.expectLoaded();
    });
  });

  test.describe('Negative Test Cases', () => {
    test.describe('Unauthenticated', () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test('Verify that unauthenticated user cannot open home inventory', async ({ page }) => {
        const homePage = HomePage(page);
        await homePage.goto();
        await homePage.expectLoginRequired();
      });

      test('Verify that login form is shown instead of products for guests', async ({ page }) => {
        const homePage = HomePage(page);
        await homePage.goto();
        await LoginPage(page).expectSignInFormVisible();
        await homePage.assert.hard.isHidden(homePage.Container.inventory);
      });
    });
  });

  test.describe('Smoke Test Cases', () => {
    test('Verify that authenticated user can open home and see products', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.goto();
      await homePage.expectLoaded();
      await homePage.expectProductListVisible();
    });
  });

  test.describe('Sanity Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      await HomePage(page).goto();
    });

    test('Verify that home shows Products heading and inventory container', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.expectLoaded();
      await homePage.expectProductsHeading();
    });

    test('Verify that sort control and cart link are available on home', async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.expectSortControlVisible();
      await homePage.assert.hard.isVisible(homePage.Link.cart);
    });
  });

  test.describe('UI Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      const homePage = HomePage(page);
      await homePage.goto();
      await homePage.expectLoaded();
    });

    test('Verify that the page title is Swag Labs on home', async ({ page }) => {
      await HomePage(page).expectPageTitle();
    });

    test('Verify that the header logo and menu are visible on home', async ({ page }) => {
      await HomePage(page).expectHeaderVisible();
    });

    test('Verify that the Products title is displayed', async ({ page }) => {
      await HomePage(page).expectProductsHeading();
    });

    test('Verify that product cards show name, description, and price', async ({ page }) => {
      await HomePage(page).expectProductListVisible();
    });

    test('Verify that six product cards are rendered on home', async ({ page }) => {
      await HomePage(page).expectProductCount(expectedProductCount);
    });

    test('Verify that the default sort option is Name A to Z', async ({ page }) => {
      await HomePage(page).expectDefaultSortSelected();
    });

    test('Verify that cart badge is hidden when the cart is empty', async ({ page }) => {
      await HomePage(page).expectCartBadgeHidden();
    });

    test('Verify that the full home UI layout matches expectations', async ({ page }) => {
      await HomePage(page).expectHomeUILayout();
    });
  });
});