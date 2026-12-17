import { BaseManager } from '../../BaseManager/Actions.js';
import { Assertions } from '../../BaseManager/Assertions.js';
import { HomePage } from '../HomePage/HomePage.js';
import { LoginPage } from '../LoginPage/LoginPage.js';
import { products } from '../../test-data/products.js';

export const CartPage = (page) => {
  const basem = BaseManager(page);
  const assert_object = Assertions(page);

  const Container = {
    cartContents: page.getByTestId('cart-contents-container'),
    cartList: page.getByTestId('cart-list'),
  };

  const Item = {
    cartItem: page.locator('.cart_item'),
    name: page.getByTestId('inventory-item-name'),
    desc: page.getByTestId('inventory-item-desc'),
    price: page.getByTestId('inventory-item-price'),
    quantity: page.getByTestId('item-quantity'),
  };

  const Text = {
    title: page.getByTestId('title'),
    cartBadge: page.getByTestId('shopping-cart-badge'),
  };

  const Link = {
    cart: page.getByTestId('shopping-cart-link'),
  };

  const Button = {
    checkout: page.getByTestId('checkout'),
    continueShopping: page.getByTestId('continue-shopping'),
    remove: (slug) => page.getByTestId(`remove-${slug}`),
    addToCart: (slug) => page.getByTestId(`add-to-cart-${slug}`),
  };

  const goto = async () => {
    await basem.goTo('/cart.html');
  };

  const gotoInventory = async () => {
    await basem.goTo('/inventory.html');
  };

  const loginAs = async ({ username, password }) => {
    const loginPage = LoginPage(page);
    await loginPage.goto();
    await loginPage.login(username, password);
    await HomePage(page).expectLoaded();
  };

  const addProductFromInventory = async (slug) => {
    await gotoInventory();
    await HomePage(page).expectLoaded();
    await basem.click(Button.addToCart(slug));
  };

  const addProductsAndOpenCart = async (slugs = [products.backpack.slug]) => {
    await gotoInventory();
    await HomePage(page).expectLoaded();
    for (const slug of slugs) {
      await basem.click(Button.addToCart(slug));
    }
    await basem.click(Link.cart);
    await expectLoaded();
  };

  const openCart = async () => {
    await basem.click(Link.cart);
  };

  const checkout = async () => {
    await basem.click(Button.checkout);
  };

  const continueShopping = async () => {
    await basem.click(Button.continueShopping);
  };

  const removeProduct = async (slug) => {
    await basem.click(Button.remove(slug));
  };

  const cartItemCount = async () => Item.cartItem.count();

  const expectLoaded = async () => {
    await assert_object.hard.toCheckURL(/cart\.html/);
    await assert_object.hard.toHaveText(Text.title, 'Your Cart');
    await assert_object.hard.isVisible(Container.cartContents);
  };

  const expectEmptyCart = async () => {
    await expectLoaded();
    await assert_object.hard.equals(await cartItemCount(), 0);
    await assert_object.hard.isHidden(Text.cartBadge);
  };

  const expectItemCount = async (count) => {
    await assert_object.hard.equals(await cartItemCount(), count);
  };

  const expectProductInCart = async (product) => {
    await assert_object.hard.isVisible(Item.name.filter({ hasText: product.name }));
    await assert_object.hard.toContainText(
      Item.cartItem.filter({ hasText: product.name }),
      product.price,
    );
  };

  const expectProductNotInCart = async (productName) => {
    await assert_object.hard.isHidden(Item.name.filter({ hasText: productName }));
  };

  const expectQuantityForProduct = async (productName, quantity) => {
    const row = Item.cartItem.filter({ hasText: productName });
    await assert_object.hard.toHaveText(row.getByTestId('item-quantity'), String(quantity));
  };

  const expectCartBadgeCount = async (count) => {
    await assert_object.hard.toHaveText(Text.cartBadge, String(count));
  };

  const expectCartBadgeHidden = async () => {
    await assert_object.hard.isHidden(Text.cartBadge);
  };

  const expectOnCheckoutInfo = async () => {
    await assert_object.hard.toCheckURL(/checkout-step-one\.html/);
  };

  const expectOnInventory = async () => {
    await assert_object.hard.toCheckURL(/inventory\.html/);
  };

  const expectLoginRequired = async () => {
    await LoginPage(page).expectSignInFormVisible();
  };

  const expectCartUILayout = async () => {
    await expectLoaded();
    await assert_object.hard.isVisible(Button.checkout);
    await assert_object.hard.isVisible(Button.continueShopping);
    await assert_object.hard.isVisible(Link.cart);
  };

  return {
    Container,
    Item,
    Text,
    Link,
    Button,
    assert: assert_object,
    goto,
    gotoInventory,
    loginAs,
    addProductFromInventory,
    addProductsAndOpenCart,
    openCart,
    checkout,
    continueShopping,
    removeProduct,
    cartItemCount,
    expectLoaded,
    expectEmptyCart,
    expectItemCount,
    expectProductInCart,
    expectProductNotInCart,
    expectQuantityForProduct,
    expectCartBadgeCount,
    expectCartBadgeHidden,
    expectOnCheckoutInfo,
    expectOnInventory,
    expectLoginRequired,
    expectCartUILayout,
  };
};