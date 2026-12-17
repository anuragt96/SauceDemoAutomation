import { test } from '@playwright/test';
import { HomePage } from '../../pages/HomePage/HomePage.js';
import { LoginPage } from '../../pages/LoginPage/LoginPage.js';
import { ProductsPage } from '../../pages/Products/ProductsPage.js';
import { expectedProductCount, products } from '../../test-data/products.js';
import { users } from '../../test-data/users.js';

test.describe('Products Page Test Cases', () => {
  test.describe('Positive Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.gotoInventory();
      await productsPage.expectInventoryLoaded();
    });

    test('Verify that the products catalog lists all inventory items', async ({ page }) => {
      await ProductsPage(page).expectProductCount(expectedProductCount);
    });

    test('Verify that backpack product details are shown on the list', async ({ page }) => {
      await ProductsPage(page).expectProductVisibleOnList(products.backpack);
    });

    test('Verify that opening a product by name opens the details page', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.openProductByName(products.backpack.name);
      await productsPage.expectOnDetailsUrlForId(products.backpack.id);
      await productsPage.expectProductDetails(products.backpack);
    });

    test('Verify that product details show name, price, and description', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.openProductByName(products.bikeLight.name);
      await productsPage.expectProductDetails(products.bikeLight);
    });

    test('Verify that back to products returns to the inventory list', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.openProductByName(products.onesie.name);
      await productsPage.expectDetailsLoaded();
      await productsPage.backToProducts();
      await productsPage.expectBackToInventory();
    });

    test('Verify that adding a product from details updates the cart badge', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.openProductByName(products.backpack.name);
      await productsPage.addProductFromDetails();
      await productsPage.expectCartBadgeCount(1);
      await productsPage.expectRemoveVisibleOnDetails();
    });

    test('Verify that removing a product from details clears the cart badge', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.openProductByName(products.fleeceJacket.name);
      await productsPage.addProductFromDetails();
      await productsPage.expectCartBadgeCount(1);
      await productsPage.removeProductFromDetails();
      await productsPage.expectCartBadgeHidden();
      await productsPage.expectAddVisibleOnDetails();
    });

    test('Verify that adding from the list keeps remove available on details', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.addProductFromList(products.boltTShirt.slug);
      await productsPage.expectCartBadgeCount(1);
      await productsPage.openProductByName(products.boltTShirt.name);
      await productsPage.expectRemoveVisibleOnDetails();
    });

    test('Verify that opening cart from product details goes to the cart page', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.openProductByName(products.backpack.name);
      await productsPage.addProductFromDetails();
      await productsPage.openCart();
      await HomePage(page).expectOnCartUrl();
    });

    test('Verify that product details can be opened by inventory item id', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.gotoProductById(products.redTShirt.id);
      await productsPage.expectProductDetails(products.redTShirt);
    });
  });

  test.describe('Positive Test Cases — session login', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('Verify that problem user can open product details', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.loginAs(users.problem);
      await productsPage.openProductByName(products.backpack.name);
      await productsPage.expectDetailsLoaded();
    });

    test('Verify that visual user can open product details', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.loginAs(users.visual);
      await productsPage.openProductByName(products.bikeLight.name);
      await productsPage.expectProductDetails(products.bikeLight);
    });

    test('Verify that error user can open product details', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.loginAs(users.error);
      await productsPage.gotoProductById(products.onesie.id);
      await productsPage.expectDetailsLoaded();
    });
  });

  test.describe('Negative Test Cases', () => {
    test.describe('Unauthenticated', () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test('Verify that unauthenticated user cannot open product details by id', async ({
        page,
      }) => {
        const productsPage = ProductsPage(page);
        await productsPage.gotoProductById(products.backpack.id);
        await productsPage.expectLoginRequired();
      });

      test('Verify that unauthenticated user cannot open the products inventory', async ({
        page,
      }) => {
        const productsPage = ProductsPage(page);
        await productsPage.gotoInventory();
        await LoginPage(page).expectSignInFormVisible();
        await productsPage.assert.hard.isHidden(productsPage.Container.inventory);
      });
    });
  });

  test.describe('Smoke Test Cases', () => {
    test('Verify that authenticated user can open a product and return to the list', async ({
      page,
    }) => {
      const productsPage = ProductsPage(page);
      await productsPage.gotoInventory();
      await productsPage.expectInventoryLoaded();
      await productsPage.openProductByName(products.backpack.name);
      await productsPage.expectDetailsLoaded();
      await productsPage.backToProducts();
      await productsPage.expectBackToInventory();
    });
  });

  test.describe('Sanity Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      await ProductsPage(page).gotoInventory();
    });

    test('Verify that products inventory shows the expected item count', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.expectInventoryLoaded();
      await productsPage.expectProductCount(expectedProductCount);
    });

    test('Verify that a listed product name is clickable into details', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.expectProductVisibleOnList(products.onesie);
      await productsPage.openProductByName(products.onesie.name);
      await productsPage.expectDetailsLoaded();
    });
  });

  test.describe('UI Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.gotoInventory();
      await productsPage.expectInventoryLoaded();
      await productsPage.openProductByName(products.backpack.name);
      await productsPage.expectDetailsLoaded();
    });

    test('Verify that product details show the correct backpack name and price', async ({
      page,
    }) => {
      await ProductsPage(page).expectProductDetails(products.backpack);
    });

    test('Verify that the product details image is visible', async ({ page }) => {
      await ProductsPage(page).expectDetailsImageVisible();
    });

    test('Verify that back to products control is visible on details', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.assert.hard.isVisible(productsPage.Button.backToProducts);
    });

    test('Verify that add to cart is visible on product details', async ({ page }) => {
      await ProductsPage(page).expectAddVisibleOnDetails();
    });

    test('Verify that cart link is visible on product details', async ({ page }) => {
      const productsPage = ProductsPage(page);
      await productsPage.assert.hard.isVisible(productsPage.Link.cart);
    });

    test('Verify that the full product details UI layout matches expectations', async ({
      page,
    }) => {
      await ProductsPage(page).expectProductDetailsUILayout(products.backpack);
    });
  });
});