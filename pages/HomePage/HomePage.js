import { BaseManager } from '../../BaseManager/Actions.js';
import { Assertions } from '../../BaseManager/Assertions.js';
import { LoginPage } from '../LoginPage/LoginPage.js';
import { expectedProductCount } from '../../test-data/products.js';

export const HomePage = (page) => {
  const basem = BaseManager(page);
  const assert_object = Assertions(page);

  const Container = {
    inventory: page.getByTestId('inventory-container'),
    header: page.locator('#header_container'),
    secondaryHeader: page.locator('.header_secondary_container'),
  };

  const Text = {
    title: page.getByTestId('title'),
    productName: page.getByTestId('inventory-item-name'),
    productDesc: page.getByTestId('inventory-item-desc'),
    productPrice: page.getByTestId('inventory-item-price'),
    cartBadge: page.getByTestId('shopping-cart-badge'),
  };

  const Item = {
    card: page.getByTestId('inventory-item'),
    image: page.getByTestId('inventory-item-img'),
  };

  const Select = {
    sort: page.getByTestId('product-sort-container'),
  };

  const Link = {
    cart: page.getByTestId('shopping-cart-link'),
    allItems: page.getByTestId('inventory-sidebar-link'),
    resetApp: page.getByTestId('reset-sidebar-link'),
    logout: page.getByTestId('logout-sidebar-link'),
  };

  const Button = {
    menu: page.getByRole('button', { name: 'Open Menu' }),
    menuClose: page.getByRole('button', { name: 'Close Menu' }),
    addToCart: (slug) => page.getByTestId(`add-to-cart-${slug}`),
    remove: (slug) => page.getByTestId(`remove-${slug}`),
  };

  const Image = {
    headerLogo: page.locator('.app_logo'),
  };

  const goto = async () => {
    await basem.goTo('/inventory.html');
  };

  const openMenu = async () => {
    await basem.click(Button.menu);
  };

  const closeMenu = async () => {
    await basem.click(Button.menuClose);
  };

  const openCart = async () => {
    await basem.click(Link.cart);
  };

  const sortByValue = async (value) => {
    await Select.sort.selectOption(value);
  };

  const addProduct = async (slug) => {
    await basem.click(Button.addToCart(slug));
  };

  const removeProduct = async (slug) => {
    await basem.click(Button.remove(slug));
  };

  const resetAppState = async () => {
    await openMenu();
    await basem.click(Link.resetApp);
    await closeMenu().catch(() => {});
    await goto();
    await expectLoaded();
  };

  const loginAs = async ({ username, password }) => {
    const loginPage = LoginPage(page);
    await loginPage.goto();
    await loginPage.login(username, password);
    await expectLoaded();
  };

  const productNames = async () => Text.productName.allTextContents();

  const productPrices = async () => Text.productPrice.allTextContents();

  const expectLoaded = async () => {
    await assert_object.hard.isVisible(Container.inventory);
    await assert_object.hard.toCheckURL(/inventory\.html/);
  };

  const expectPageTitle = async () => {
    await assert_object.hard.equals(await page.title(), 'Swag Labs');
  };

  const expectProductsHeading = async () => {
    await assert_object.hard.toHaveText(Text.title, 'Products');
  };

  const expectHeaderVisible = async () => {
    await assert_object.hard.isVisible(Container.header);
    await assert_object.hard.isVisible(Image.headerLogo);
    await assert_object.hard.isVisible(Link.cart);
    await assert_object.hard.isVisible(Button.menu);
  };

  const expectProductCount = async (count = expectedProductCount) => {
    await assert_object.hard.toHaveCount(Item.card, count);
  };

  const expectProductListVisible = async () => {
    await expectProductCount();
    await assert_object.hard.isVisible(Text.productName.first());
    await assert_object.hard.isVisible(Text.productPrice.first());
    await assert_object.hard.isVisible(Text.productDesc.first());
  };

  const expectSortControlVisible = async () => {
    await assert_object.hard.isVisible(Select.sort);
    await assert_object.hard.isEnabled(Select.sort);
  };

  const expectDefaultSortSelected = async () => {
    await assert_object.hard.toHaveValue(Select.sort, 'az');
  };

  const expectProductNamesOrder = async (expectedNames) => {
    await assert_object.hard.equals(
      JSON.stringify(await productNames()),
      JSON.stringify(expectedNames),
    );
  };

  const expectProductPricesOrder = async (expectedPrices) => {
    await assert_object.hard.equals(
      JSON.stringify(await productPrices()),
      JSON.stringify(expectedPrices),
    );
  };

  const expectCartBadgeCount = async (count) => {
    await assert_object.hard.toHaveText(Text.cartBadge, String(count));
  };

  const expectCartBadgeHidden = async () => {
    await assert_object.hard.isHidden(Text.cartBadge);
  };

  const expectRemoveButtonVisible = async (slug) => {
    await assert_object.hard.isVisible(Button.remove(slug));
  };

  const expectAddButtonVisible = async (slug) => {
    await assert_object.hard.isVisible(Button.addToCart(slug));
  };

  const expectOnCartUrl = async () => {
    await assert_object.hard.toCheckURL(/cart\.html/);
  };

  const expectLoginRequired = async () => {
    await LoginPage(page).expectSignInFormVisible();
  };

  const expectHomeUILayout = async () => {
    await expectPageTitle();
    await expectLoaded();
    await expectProductsHeading();
    await expectHeaderVisible();
    await expectProductListVisible();
    await expectSortControlVisible();
    await expectDefaultSortSelected();
    await expectCartBadgeHidden();
  };

  return {
    Container,
    Text,
    Item,
    Select,
    Link,
    Button,
    Image,
    assert: assert_object,
    goto,
    openMenu,
    closeMenu,
    openCart,
    sortByValue,
    addProduct,
    removeProduct,
    resetAppState,
    loginAs,
    productNames,
    productPrices,
    expectLoaded,
    expectPageTitle,
    expectProductsHeading,
    expectHeaderVisible,
    expectProductCount,
    expectProductListVisible,
    expectSortControlVisible,
    expectDefaultSortSelected,
    expectProductNamesOrder,
    expectProductPricesOrder,
    expectCartBadgeCount,
    expectCartBadgeHidden,
    expectRemoveButtonVisible,
    expectAddButtonVisible,
    expectOnCartUrl,
    expectLoginRequired,
    expectHomeUILayout,
  };
};