import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage/LoginPage.js';
import { OrderPlacePage } from '../../pages/OrderPlace/OrderPlacePage.js';
import {
  checkoutMessages,
  customers,
} from '../../test-data/checkout.js';
import { products } from '../../test-data/products.js';
import { users } from '../../test-data/users.js';

test.describe('Order Place Test Cases', () => {
  test.describe('Positive Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      await OrderPlacePage(page).startCheckout(products.backpack.slug);
    });

    test('Verify that checkout information page loads after starting checkout', async ({
      page,
    }) => {
      await OrderPlacePage(page).expectCheckoutInfoLoaded();
    });

    test('Verify that valid customer details continue to overview', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.fillCustomer(customers.valid);
      await orderPage.continueCheckout();
      await orderPage.expectCheckoutOverviewLoaded();
      await orderPage.expectOverviewContainsProduct(products.backpack.name);
    });

    test('Verify that overview shows payment, shipping, and totals', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.fillCustomer(customers.valid);
      await orderPage.continueCheckout();
      await orderPage.expectOverviewTotalsVisible();
    });

    test('Verify that finishing checkout places the order successfully', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.fillCustomer(customers.valid);
      await orderPage.continueCheckout();
      await orderPage.finishOrder();
      await orderPage.expectOrderComplete();
    });

    test('Verify that back home from complete returns to inventory', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.fillCustomer(customers.valid);
      await orderPage.continueCheckout();
      await orderPage.finishOrder();
      await orderPage.expectOrderComplete();
      await orderPage.backHome();
      await orderPage.expectOnInventoryUrl();
    });

    test('Verify that cancel on information page returns to the cart', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.cancelCheckout();
      await orderPage.expectOnCartUrl();
    });

    test('Verify that cancel on overview returns to inventory', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.fillCustomer(customers.alternate);
      await orderPage.continueCheckout();
      await orderPage.expectCheckoutOverviewLoaded();
      await orderPage.cancelCheckout();
      await orderPage.expectOnInventoryUrl();
    });

    test('Verify that a complete place-order flow succeeds for backpack', async ({ page }) => {
      // beforeEach already started checkout; finish the remaining steps
      const orderPage = OrderPlacePage(page);
      await orderPage.fillCustomer(customers.valid);
      await orderPage.continueCheckout();
      await orderPage.finishOrder();
      await orderPage.expectOrderComplete();
    });
  });

  test.describe('Positive Test Cases — session login', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('Verify that visual user can place an order', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.loginAs(users.visual);
      await orderPage.placeOrder(customers.alternate, products.onesie.slug);
    });

    test('Verify that standard user can place an order via session login', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.loginAs(users.standard);
      await orderPage.placeOrder(customers.valid, products.bikeLight.slug);
    });
  });

  test.describe('Negative Test Cases', () => {
    test.describe('Validation', () => {
      test.beforeEach(async ({ page }) => {
        await OrderPlacePage(page).startCheckout(products.backpack.slug);
      });

      test('Verify that empty customer form shows first name required error', async ({ page }) => {
        const orderPage = OrderPlacePage(page);
        await orderPage.continueCheckout();
        await orderPage.expectError(checkoutMessages.firstNameRequired);
      });

      test('Verify that missing last name shows an error', async ({ page }) => {
        const orderPage = OrderPlacePage(page);
        await orderPage.fillCustomer({
          firstName: customers.valid.firstName,
          lastName: '',
          postalCode: customers.valid.postalCode,
        });
        await orderPage.continueCheckout();
        await orderPage.expectError(checkoutMessages.lastNameRequired);
      });

      test('Verify that missing postal code shows an error', async ({ page }) => {
        const orderPage = OrderPlacePage(page);
        await orderPage.fillCustomer({
          firstName: customers.valid.firstName,
          lastName: customers.valid.lastName,
          postalCode: '',
        });
        await orderPage.continueCheckout();
        await orderPage.expectError(checkoutMessages.postalCodeRequired);
      });
    });

    test.describe('Broken checkout users', () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test('Verify that problem user cannot continue past checkout information', async ({
        page,
      }) => {
        const orderPage = OrderPlacePage(page);
        await orderPage.loginAs(users.problem);
        await orderPage.startCheckout(products.bikeLight.slug);
        await orderPage.fillCustomer(customers.valid);
        await orderPage.continueCheckout();
        await orderPage.expectCheckoutInfoLoaded();
      });

      test('Verify that error user cannot finish checkout from overview', async ({ page }) => {
        const orderPage = OrderPlacePage(page);
        await orderPage.loginAs(users.error);
        await orderPage.startCheckout(products.bikeLight.slug);
        await orderPage.fillCustomer(customers.valid);
        await orderPage.continueCheckout();
        await orderPage.expectCheckoutOverviewLoaded();
        await orderPage.finishOrder();
        await orderPage.expectCheckoutOverviewLoaded();
      });
    });

    test.describe('Unauthenticated', () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test('Verify that unauthenticated user cannot open checkout step one', async ({ page }) => {
        const orderPage = OrderPlacePage(page);
        await orderPage.gotoCheckoutStepOne();
        await orderPage.expectLoginRequired();
      });

      test('Verify that unauthenticated user cannot open checkout overview', async ({ page }) => {
        const orderPage = OrderPlacePage(page);
        await orderPage.gotoCheckoutStepTwo();
        await LoginPage(page).expectSignInFormVisible();
      });

      test('Verify that unauthenticated user cannot open checkout complete', async ({ page }) => {
        const orderPage = OrderPlacePage(page);
        await orderPage.gotoCheckoutComplete();
        await LoginPage(page).expectSignInFormVisible();
      });
    });
  });

  test.describe('Smoke Test Cases', () => {
    test('Verify that authenticated user can place an order end to end', async ({ page }) => {
      await OrderPlacePage(page).placeOrder(customers.valid, products.backpack.slug);
    });
  });

  test.describe('Sanity Test Cases', () => {
    test.beforeEach(async ({ page }) => {
      await OrderPlacePage(page).startCheckout(products.backpack.slug);
    });

    test('Verify that checkout information fields are visible', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.assert.hard.isVisible(orderPage.Input.firstName);
      await orderPage.assert.hard.isVisible(orderPage.Input.lastName);
      await orderPage.assert.hard.isVisible(orderPage.Input.postalCode);
      await orderPage.assert.hard.isVisible(orderPage.Button.continue);
    });

    test('Verify that overview is reachable with valid customer data', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.fillCustomer(customers.valid);
      await orderPage.continueCheckout();
      await orderPage.expectCheckoutOverviewLoaded();
    });
  });

  test.describe('UI Test Cases', () => {
    test('Verify that checkout information UI layout matches expectations', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.startCheckout(products.backpack.slug);
      await orderPage.expectCheckoutInfoUILayout();
    });

    test('Verify that checkout overview UI layout matches expectations', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.startCheckout(products.backpack.slug);
      await orderPage.fillCustomer(customers.valid);
      await orderPage.continueCheckout();
      await orderPage.expectCheckoutOverviewUILayout(products.backpack.name);
    });

    test('Verify that order complete UI layout matches expectations', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.placeOrder(customers.valid, products.backpack.slug);
      await orderPage.expectOrderCompleteUILayout();
    });

    test('Verify that checkout information placeholders are correct', async ({ page }) => {
      const orderPage = OrderPlacePage(page);
      await orderPage.startCheckout(products.backpack.slug);
      await orderPage.assert.hard.toHaveAttribute(
        orderPage.Input.firstName,
        'placeholder',
        'First Name',
      );
      await orderPage.assert.hard.toHaveAttribute(
        orderPage.Input.lastName,
        'placeholder',
        'Last Name',
      );
      await orderPage.assert.hard.toHaveAttribute(
        orderPage.Input.postalCode,
        'placeholder',
        'Zip/Postal Code',
      );
    });
  });
});