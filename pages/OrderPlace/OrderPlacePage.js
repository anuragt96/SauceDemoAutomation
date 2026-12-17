import { BaseManager } from '../../BaseManager/Actions.js';
import { Assertions } from '../../BaseManager/Assertions.js';
import { HomePage } from '../HomePage/HomePage.js';
import { LoginPage } from '../LoginPage/LoginPage.js';
import {
  checkoutMessages,
  checkoutTitles,
} from '../../test-data/checkout.js';
import { products } from '../../test-data/products.js';

export const OrderPlacePage = (page) => {
  const basem = BaseManager(page);
  const assert_object = Assertions(page);

  const Input = {
    firstName: page.getByTestId('firstName'),
    lastName: page.getByTestId('lastName'),
    postalCode: page.getByTestId('postalCode'),
  };

  const Button = {
    continue: page.getByTestId('continue'),
    cancel: page.getByTestId('cancel'),
    finish: page.getByTestId('finish'),
    backHome: page.getByTestId('back-to-products'),
    checkout: page.getByTestId('checkout'),
    addToCart: (slug) => page.getByTestId(`add-to-cart-${slug}`),
  };

  const Link = {
    cart: page.getByTestId('shopping-cart-link'),
  };

  const Text = {
    title: page.getByTestId('title'),
    error: page.getByTestId('error'),
    completeHeader: page.getByTestId('complete-header'),
    completeText: page.getByTestId('complete-text'),
    itemName: page.getByTestId('inventory-item-name'),
    itemPrice: page.getByTestId('inventory-item-price'),
    paymentInfo: page.getByTestId('payment-info-value'),
    shippingInfo: page.getByTestId('shipping-info-value'),
    subtotal: page.getByTestId('subtotal-label'),
    tax: page.getByTestId('tax-label'),
    total: page.getByTestId('total-label'),
  };

  const Image = {
    ponyExpress: page.getByTestId('pony-express'),
  };

  const Container = {
    summaryInfo: page.locator('.summary_info'),
    cartList: page.getByTestId('cart-list'),
  };

  const gotoInventory = async () => {
    await basem.goTo('/inventory.html');
  };

  const gotoCart = async () => {
    await basem.goTo('/cart.html');
  };

  const gotoCheckoutStepOne = async () => {
    await basem.goTo('/checkout-step-one.html');
  };

  const gotoCheckoutStepTwo = async () => {
    await basem.goTo('/checkout-step-two.html');
  };

  const gotoCheckoutComplete = async () => {
    await basem.goTo('/checkout-complete.html');
  };

  const loginAs = async ({ username, password }) => {
    const loginPage = LoginPage(page);
    await loginPage.goto();
    await loginPage.login(username, password);
    await HomePage(page).expectLoaded();
  };

  const addProductAndOpenCart = async (slug = products.backpack.slug) => {
    await gotoInventory();
    await HomePage(page).expectLoaded();
    await basem.click(Button.addToCart(slug));
    await basem.click(Link.cart);
    await assert_object.hard.toCheckURL(/cart\.html/);
  };

  const startCheckout = async (slug = products.backpack.slug) => {
    await addProductAndOpenCart(slug);
    await basem.click(Button.checkout);
    await expectCheckoutInfoLoaded();
  };

  const fillCustomer = async ({ firstName = '', lastName = '', postalCode = '' } = {}) => {
    await basem.fill(Input.firstName, firstName);
    await basem.fill(Input.lastName, lastName);
    await basem.fill(Input.postalCode, postalCode);
  };

  const continueCheckout = async () => {
    await basem.click(Button.continue);
  };

  const cancelCheckout = async () => {
    await basem.click(Button.cancel);
  };

  const finishOrder = async () => {
    await basem.click(Button.finish);
  };

  const backHome = async () => {
    await basem.click(Button.backHome);
  };

  const placeOrder = async (customer, slug = products.backpack.slug) => {
    await startCheckout(slug);
    await fillCustomer(customer);
    await continueCheckout();
    await expectCheckoutOverviewLoaded();
    await finishOrder();
    await expectOrderComplete();
  };

  const expectCheckoutInfoLoaded = async () => {
    await assert_object.hard.toCheckURL(/checkout-step-one\.html/);
    await assert_object.hard.toHaveText(Text.title, checkoutTitles.info);
    await assert_object.hard.isVisible(Input.firstName);
    await assert_object.hard.isVisible(Input.lastName);
    await assert_object.hard.isVisible(Input.postalCode);
    await assert_object.hard.isVisible(Button.continue);
  };

  const expectCheckoutOverviewLoaded = async () => {
    await assert_object.hard.toCheckURL(/checkout-step-two\.html/);
    await assert_object.hard.toHaveText(Text.title, checkoutTitles.overview);
    await assert_object.hard.isVisible(Button.finish);
    await assert_object.hard.isVisible(Container.summaryInfo);
  };

  const expectOrderComplete = async () => {
    await assert_object.hard.toCheckURL(/checkout-complete\.html/);
    await assert_object.hard.toHaveText(Text.title, checkoutTitles.complete);
    await assert_object.hard.toHaveText(Text.completeHeader, checkoutMessages.orderCompleteHeader);
    await assert_object.hard.toHaveText(Text.completeText, checkoutMessages.orderCompleteText);
  };

  const expectError = async (message) => {
    await assert_object.hard.toHaveText(Text.error, message);
  };

  const expectErrorHidden = async () => {
    await assert_object.hard.isHidden(Text.error);
  };

  const expectOverviewContainsProduct = async (productName) => {
    await assert_object.hard.toContainText(Text.itemName, productName);
  };

  const expectOverviewTotalsVisible = async () => {
    await assert_object.hard.isVisible(Text.paymentInfo);
    await assert_object.hard.isVisible(Text.shippingInfo);
    await assert_object.hard.isVisible(Text.subtotal);
    await assert_object.hard.isVisible(Text.tax);
    await assert_object.hard.isVisible(Text.total);
  };

  const expectOnCartUrl = async () => {
    await assert_object.hard.toCheckURL(/cart\.html/);
  };

  const expectOnInventoryUrl = async () => {
    await assert_object.hard.toCheckURL(/inventory\.html/);
  };

  const expectLoginRequired = async () => {
    await LoginPage(page).expectSignInFormVisible();
  };

  const expectCheckoutInfoUILayout = async () => {
    await expectCheckoutInfoLoaded();
    await assert_object.hard.isVisible(Button.cancel);
    await assert_object.hard.toHaveAttribute(Input.firstName, 'placeholder', 'First Name');
    await assert_object.hard.toHaveAttribute(Input.lastName, 'placeholder', 'Last Name');
    await assert_object.hard.toHaveAttribute(Input.postalCode, 'placeholder', 'Zip/Postal Code');
    await expectErrorHidden();
  };

  const expectCheckoutOverviewUILayout = async (productName) => {
    await expectCheckoutOverviewLoaded();
    await expectOverviewContainsProduct(productName);
    await expectOverviewTotalsVisible();
    await assert_object.hard.isVisible(Button.cancel);
  };

  const expectOrderCompleteUILayout = async () => {
    await expectOrderComplete();
    await assert_object.hard.isVisible(Image.ponyExpress);
    await assert_object.hard.isVisible(Button.backHome);
  };

  return {
    Input,
    Button,
    Link,
    Text,
    Image,
    Container,
    assert: assert_object,
    gotoInventory,
    gotoCart,
    gotoCheckoutStepOne,
    gotoCheckoutStepTwo,
    gotoCheckoutComplete,
    loginAs,
    addProductAndOpenCart,
    startCheckout,
    fillCustomer,
    continueCheckout,
    cancelCheckout,
    finishOrder,
    backHome,
    placeOrder,
    expectCheckoutInfoLoaded,
    expectCheckoutOverviewLoaded,
    expectOrderComplete,
    expectError,
    expectErrorHidden,
    expectOverviewContainsProduct,
    expectOverviewTotalsVisible,
    expectOnCartUrl,
    expectOnInventoryUrl,
    expectLoginRequired,
    expectCheckoutInfoUILayout,
    expectCheckoutOverviewUILayout,
    expectOrderCompleteUILayout,
  };
};