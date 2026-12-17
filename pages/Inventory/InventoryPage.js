import { BaseManager } from '../../BaseManager/Actions.js';
import { Assertions } from '../../BaseManager/Assertions.js';
import { HomePage } from '../HomePage/HomePage.js';
import { LoginPage } from '../LoginPage/LoginPage.js';
import {
  expectedProductCount,
  expectedProductNamesAz,
  expectedProductNamesZa,
  expectedProductPricesHiLo,
  expectedProductPricesLoHi,
} from '../../test-data/products.js';

export const InventoryPage = (page) => {
  const basem = BaseManager(page);
  const assert_object = Assertions(page);

  const Container = {
    inventory: page.getByTestId('inventory-container'),
    list: page.getByTestId('inventory-list'),
  };

  const Select = {
    sort: page.getByTestId('product-sort-container'),
  };

  const Item = {
    card: page.getByTestId('inventory-item'),
    name: page.getByTestId('inventory-item-name'),
    desc: page.getByTestId('inventory-item-desc'),
    price: page.getByTestId('inventory-item-price'),
    image: page.locator('.inventory_item_img img'),
  };

  const Text = {
    title: page.getByTestId('title'),
    cartBadge: page.getByTestId('shopping-cart-badge'),
  };

  const Link = {
    cart: page.getByTestId('shopping-cart-link'),
    resetApp: page.getByTestId('reset-sidebar-link'),
  };

  const Button = {
    menu: page.getByRole('button', { name: 'Open Menu' }),
    menuClose: page.getByRole('button', { name: 'Close Menu' }),
    addToCart: (slug) => page.getByTestId(`add-to-cart-${slug}`),
    remove: (slug) => page.getByTestId(`remove-${slug}`),
  };

  const goto = async () => {
    await basem.goTo('/inventory.html');
  };

  const loginAs = async ({ username, password }) => {
    const loginPage = LoginPage(page);
    await loginPage.goto();
    await loginPage.login(username, password);
    await expectLoaded();
  };

  const sortBy = async (value) => {
    await Select.sort.selectOption(value);
  };

  const addProduct = async (slug) => {
    await basem.click(Button.addToCart(slug));
  };

  const removeProduct = async (slug) => {
    await basem.click(Button.remove(slug));
  };

  const openCart = async () => {
    await basem.click(Link.cart);
  };

  const openMenu = async () => {
    await basem.click(Button.menu);
  };

  const closeMenu = async () => {
    await basem.click(Button.menuClose);
  };

  const resetAppState = async () => {
    await openMenu();
    await basem.click(Link.resetApp);
    await closeMenu().catch(() => {});
    await goto();
    await expectLoaded();
  };

  const productNames = async () => Item.name.allTextContents();

  const productPrices = async () => Item.price.allTextContents();

  const expectLoaded = async () => {
    await assert_object.hard.isVisible(Container.inventory);
    await assert_object.hard.toCheckURL(/inventory\.html/);
    await assert_object.hard.toHaveText(Text.title, 'Products');
  };

  const expectProductCount = async (count = expectedProductCount) => {
    await assert_object.hard.toHaveCount(Item.card, count);
  };

  const expectAllProductImagesVisible = async () => {
    await assert_object.hard.toHaveCount(Item.image, expectedProductCount);
    for (let i = 0; i < expectedProductCount; i += 1) {
      await assert_object.hard.isVisible(Item.image.nth(i));
    }
  };

  const expectEveryProductHasDescriptionAndPrice = async () => {
    await assert_object.hard.toHaveCount(Item.desc, expectedProductCount);
    await assert_object.hard.toHaveCount(Item.price, expectedProductCount);
  };

  const expectDefaultSortOrder = async () => {
    await assert_object.hard.toHaveValue(Select.sort, 'az');
    await assert_object.hard.equals(
      JSON.stringify(await productNames()),
      JSON.stringify(expectedProductNamesAz),
    );
  };

  const expectSortedByNameZa = async () => {
    await assert_object.hard.equals(
      JSON.stringify(await productNames()),
      JSON.stringify(expectedProductNamesZa),
    );
  };

  const expectSortedByPriceLoHi = async () => {
    await assert_object.hard.equals(
      JSON.stringify(await productPrices()),
      JSON.stringify(expectedProductPricesLoHi),
    );
  };

  const expectSortedByPriceHiLo = async () => {
    await assert_object.hard.equals(
      JSON.stringify(await productPrices()),
      JSON.stringify(expectedProductPricesHiLo),
    );
  };

  const expectCartBadgeCount = async (count) => {
    await assert_object.hard.toHaveText(Text.cartBadge, String(count));
  };

  const expectCartBadgeHidden = async () => {
    await assert_object.hard.isHidden(Text.cartBadge);
  };

  const expectRemoveVisible = async (slug) => {
    await assert_object.hard.isVisible(Button.remove(slug));
  };

  const expectAddVisible = async (slug) => {
    await assert_object.hard.isVisible(Button.addToCart(slug));
  };

  const expectOnCart = async () => {
    await assert_object.hard.toCheckURL(/cart\.html/);
  };

  const expectLoginRequired = async () => {
    await LoginPage(page).expectSignInFormVisible();
  };

  const expectInventoryUILayout = async () => {
    await expectLoaded();
    await expectProductCount();
    await expectAllProductImagesVisible();
    await expectEveryProductHasDescriptionAndPrice();
    await assert_object.hard.isVisible(Select.sort);
    await assert_object.hard.isVisible(Link.cart);
    await expectCartBadgeHidden();
  };

  return {
    Container,
    Select,
    Item,
    Text,
    Link,
    Button,
    assert: assert_object,
    goto,
    loginAs,
    sortBy,
    addProduct,
    removeProduct,
    openCart,
    openMenu,
    closeMenu,
    resetAppState,
    productNames,
    productPrices,
    expectLoaded,
    expectProductCount,
    expectAllProductImagesVisible,
    expectEveryProductHasDescriptionAndPrice,
    expectDefaultSortOrder,
    expectSortedByNameZa,
    expectSortedByPriceLoHi,
    expectSortedByPriceHiLo,
    expectCartBadgeCount,
    expectCartBadgeHidden,
    expectRemoveVisible,
    expectAddVisible,
    expectOnCart,
    expectLoginRequired,
    expectInventoryUILayout,
  };
};