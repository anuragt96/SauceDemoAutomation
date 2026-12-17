import { test } from '@playwright/test';
import { InventoryPage } from '../../pages/Inventory/InventoryPage.js';
import { LoginPage } from '../../pages/LoginPage/LoginPage.js';
import {
  expectedProductCount,
  products,
  sortOptions,
} from '../../test-data/products.js';
import { users } from '../../test-data/users.js';

test.describe('Inventory Page Test Cases', () => {
  test.describe('Positive Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.goto();
      await inventoryPage.expectLoaded();
    });

    test('Verify that inventory loads with all products', async ({ page }) => {
      await InventoryPage(page).expectProductCount(expectedProductCount);
    });

    test('Verify that products are sorted Name A to Z by default', async ({ page }) => {
      await InventoryPage(page).expectDefaultSortOrder();
    });

    test('Verify that inventory can be sorted Name Z to A', async ({ page }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.sortBy(sortOptions.nameZa.value);
      await inventoryPage.expectSortedByNameZa();
    });

    test('Verify that inventory can be sorted Price low to high', async ({ page }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.sortBy(sortOptions.priceLoHi.value);
      await inventoryPage.expectSortedByPriceLoHi();
    });

    test('Verify that inventory can be sorted Price high to low', async ({ page }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.sortBy(sortOptions.priceHiLo.value);
      await inventoryPage.expectSortedByPriceHiLo();
    });

    test('Verify that adding products updates the inventory cart badge', async ({ page }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.addProduct(products.backpack.slug);
      await inventoryPage.addProduct(products.onesie.slug);
      await inventoryPage.expectCartBadgeCount(2);
      await inventoryPage.expectRemoveVisible(products.backpack.slug);
    });

    test('Verify that removing a product from inventory clears the badge when empty', async ({
      page,
    }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.addProduct(products.bikeLight.slug);
      await inventoryPage.removeProduct(products.bikeLight.slug);
      await inventoryPage.expectCartBadgeHidden();
      await inventoryPage.expectAddVisible(products.bikeLight.slug);
    });

    test('Verify that opening the cart from inventory navigates to cart', async ({ page }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.addProduct(products.backpack.slug);
      await inventoryPage.openCart();
      await inventoryPage.expectOnCart();
    });

    test('Verify that Reset App State clears inventory cart selections', async ({ page }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.addProduct(products.fleeceJacket.slug);
      await inventoryPage.expectCartBadgeCount(1);
      await inventoryPage.resetAppState();
      await inventoryPage.expectCartBadgeHidden();
      await inventoryPage.expectAddVisible(products.fleeceJacket.slug);
    });
  });

  test.describe('Positive Test Cases — session login', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('Verify that visual user can load inventory after login', async ({ page }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.loginAs(users.visual);
      await inventoryPage.expectLoaded();
      await inventoryPage.expectProductCount(expectedProductCount);
    });

    test('Verify that standard user can sort inventory after login', async ({ page }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.loginAs(users.standard);
      await inventoryPage.sortBy(sortOptions.nameZa.value);
      await inventoryPage.expectSortedByNameZa();
    });
  });

  test.describe('Negative Test Cases', () => {
    test.describe('Unauthenticated', () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test('Verify that unauthenticated user cannot open inventory', async ({ page }) => {
        const inventoryPage = InventoryPage(page);
        await inventoryPage.goto();
        await inventoryPage.expectLoginRequired();
      });

      test('Verify that login is shown instead of inventory for guests', async ({ page }) => {
        const inventoryPage = InventoryPage(page);
        await inventoryPage.goto();
        await LoginPage(page).expectSignInFormVisible();
        await inventoryPage.assert.hard.isHidden(inventoryPage.Container.inventory);
      });
    });
  });

  test.describe('Smoke Test Cases', () => {
    test('Verify that authenticated user can open inventory and see products', async ({
      page,
    }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.goto();
      await inventoryPage.expectLoaded();
      await inventoryPage.expectProductCount(expectedProductCount);
    });
  });

  test.describe('Sanity Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      await InventoryPage(page).goto();
    });

    test('Verify that inventory shows Products heading and item count', async ({ page }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.expectLoaded();
      await inventoryPage.expectProductCount(expectedProductCount);
    });

    test('Verify that sort control and cart link are available on inventory', async ({ page }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.assert.hard.isVisible(inventoryPage.Select.sort);
      await inventoryPage.assert.hard.isVisible(inventoryPage.Link.cart);
    });
  });

  test.describe('UI Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      const inventoryPage = InventoryPage(page);
      await inventoryPage.goto();
      await inventoryPage.expectLoaded();
    });

    test('Verify that every inventory product image is visible', async ({ page }) => {
      await InventoryPage(page).expectAllProductImagesVisible();
    });

    test('Verify that every inventory product has description and price', async ({ page }) => {
      await InventoryPage(page).expectEveryProductHasDescriptionAndPrice();
    });

    test('Verify that cart badge is hidden when inventory cart is empty', async ({ page }) => {
      await InventoryPage(page).expectCartBadgeHidden();
    });

    test('Verify that the inventory UI layout matches expectations', async ({ page }) => {
      await InventoryPage(page).expectInventoryUILayout();
    });
  });
});