import { test } from '@playwright/test';
import { CartPage } from '../../pages/Cart/CartPage.js';
import { LoginPage } from '../../pages/LoginPage/LoginPage.js';
import { products } from '../../test-data/products.js';
import { users } from '../../test-data/users.js';

test.describe('Cart Page Test Cases', () => {
  test.describe('Positive Test Cases', () => {
    test('Verify that an empty cart shows Your Cart with no items', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.goto();
      await cartPage.expectEmptyCart();
    });

    test('Verify that adding a product shows it in the cart', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.addProductsAndOpenCart([products.backpack.slug]);
      await cartPage.expectItemCount(1);
      await cartPage.expectProductInCart(products.backpack);
      await cartPage.expectQuantityForProduct(products.backpack.name, 1);
      await cartPage.expectCartBadgeCount(1);
    });

    test('Verify that multiple products appear in the cart', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.addProductsAndOpenCart([
        products.backpack.slug,
        products.bikeLight.slug,
        products.onesie.slug,
      ]);
      await cartPage.expectItemCount(3);
      await cartPage.expectProductInCart(products.backpack);
      await cartPage.expectProductInCart(products.bikeLight);
      await cartPage.expectProductInCart(products.onesie);
      await cartPage.expectCartBadgeCount(3);
    });

    test('Verify that removing a product clears it from the cart', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.addProductsAndOpenCart([products.fleeceJacket.slug, products.onesie.slug]);
      await cartPage.removeProduct(products.fleeceJacket.slug);
      await cartPage.expectProductNotInCart(products.fleeceJacket.name);
      await cartPage.expectProductInCart(products.onesie);
      await cartPage.expectItemCount(1);
      await cartPage.expectCartBadgeCount(1);
    });

    test('Verify that removing the last product leaves an empty cart', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.addProductsAndOpenCart([products.boltTShirt.slug]);
      await cartPage.removeProduct(products.boltTShirt.slug);
      await cartPage.expectEmptyCart();
    });

    test('Verify that continue shopping returns to inventory', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.addProductsAndOpenCart([products.backpack.slug]);
      await cartPage.continueShopping();
      await cartPage.expectOnInventory();
    });

    test('Verify that checkout navigates to checkout information', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.addProductsAndOpenCart([products.backpack.slug]);
      await cartPage.checkout();
      await cartPage.expectOnCheckoutInfo();
    });

    test('Verify that checkout is available from an empty cart', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.goto();
      await cartPage.expectEmptyCart();
      await cartPage.checkout();
      await cartPage.expectOnCheckoutInfo();
    });
  });

  test.describe('Positive Test Cases — session login', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('Verify that visual user can add a product and open the cart', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.loginAs(users.visual);
      await cartPage.addProductsAndOpenCart([products.onesie.slug]);
      await cartPage.expectProductInCart(products.onesie);
    });

    test('Verify that standard user can remove a cart item after login', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.loginAs(users.standard);
      await cartPage.addProductsAndOpenCart([products.bikeLight.slug]);
      await cartPage.removeProduct(products.bikeLight.slug);
      await cartPage.expectEmptyCart();
    });
  });

  test.describe('Negative Test Cases', () => {
    test.describe('Unauthenticated', () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test('Verify that unauthenticated user cannot open the cart page', async ({ page }) => {
        const cartPage = CartPage(page);
        await cartPage.goto();
        await cartPage.expectLoginRequired();
      });

      test('Verify that login is shown instead of cart contents for guests', async ({ page }) => {
        const cartPage = CartPage(page);
        await cartPage.goto();
        await LoginPage(page).expectSignInFormVisible();
        await cartPage.assert.hard.isHidden(cartPage.Container.cartContents);
      });
    });
  });

  test.describe('Smoke Test Cases', () => {
    test('Verify that authenticated user can add an item and checkout from cart', async ({
      page,
    }) => {
      const cartPage = CartPage(page);
      await cartPage.addProductsAndOpenCart([products.backpack.slug]);
      await cartPage.expectProductInCart(products.backpack);
      await cartPage.checkout();
      await cartPage.expectOnCheckoutInfo();
    });
  });

  test.describe('Sanity Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      await CartPage(page).addProductsAndOpenCart([products.backpack.slug]);
    });

    test('Verify that cart title and controls are visible with an item', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.expectLoaded();
      await cartPage.assert.hard.isVisible(cartPage.Button.checkout);
      await cartPage.assert.hard.isVisible(cartPage.Button.continueShopping);
    });

    test('Verify that cart badge matches the number of cart items', async ({ page }) => {
      await CartPage(page).expectCartBadgeCount(1);
    });
  });

  test.describe('UI Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      await CartPage(page).addProductsAndOpenCart([products.backpack.slug]);
    });

    test('Verify that cart page title is Your Cart', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.assert.hard.toHaveText(cartPage.Text.title, 'Your Cart');
    });

    test('Verify that cart item shows name, description, price, and quantity', async ({
      page,
    }) => {
      const cartPage = CartPage(page);
      await cartPage.expectProductInCart(products.backpack);
      await cartPage.expectQuantityForProduct(products.backpack.name, 1);
      await cartPage.assert.hard.isVisible(
        cartPage.Item.cartItem.filter({ hasText: products.backpack.name }).getByTestId(
          'inventory-item-desc',
        ),
      );
    });

    test('Verify that remove button is visible for a cart item', async ({ page }) => {
      const cartPage = CartPage(page);
      await cartPage.assert.hard.isVisible(cartPage.Button.remove(products.backpack.slug));
    });

    test('Verify that the cart UI layout matches expectations', async ({ page }) => {
      await CartPage(page).expectCartUILayout();
    });
  });
});