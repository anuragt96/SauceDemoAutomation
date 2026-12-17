import { BaseManager } from '../../BaseManager/Actions.js';
import { Assertions } from '../../BaseManager/Assertions.js';
import { HomePage } from '../HomePage/HomePage.js';
import { LoginPage } from '../LoginPage/LoginPage.js';
import { expectedProductCount } from '../../test-data/products.js';

export const ProductsPage = (page) => {
  const basem = BaseManager(page);
  const assert_object = Assertions(page);

  const Container = {
    inventory: page.getByTestId('inventory-container'),
    details: page.locator('div.inventory_details'),
  };

  const Item = {
    card: page.getByTestId('inventory-item'),
    name: page.getByTestId('inventory-item-name'),
    desc: page.getByTestId('inventory-item-desc'),
    price: page.getByTestId('inventory-item-price'),
    image: page.locator('img.inventory_details_img'),
  };

  const Text = {
    title: page.getByTestId('title'),
    detailName: page.locator('.inventory_details_name'),
    detailDesc: page.locator('.inventory_details_desc'),
    detailPrice: page.locator('.inventory_details_price'),
    cartBadge: page.getByTestId('shopping-cart-badge'),
  };

  const Link = {
    cart: page.getByTestId('shopping-cart-link'),
  };

  const Button = {
    addToCartList: (slug) => page.getByTestId(`add-to-cart-${slug}`),
    removeList: (slug) => page.getByTestId(`remove-${slug}`),
    // Detail page uses slug-less data-test ids
    addToCartDetail: page.getByTestId('add-to-cart'),
    removeDetail: page.getByTestId('remove'),
    backToProducts: page.getByTestId('back-to-products'),
    menu: page.getByRole('button', { name: 'Open Menu' }),
  };

  const gotoInventory = async () => {
    await basem.goTo('/inventory.html');
  };

  const gotoProductById = async (id) => {
    await basem.goTo(`/inventory-item.html?id=${id}`);
  };

  const openProductByName = async (name) => {
    await basem.click(Item.name.filter({ hasText: name }));
  };

  const addProductFromList = async (slug) => {
    await basem.click(Button.addToCartList(slug));
  };

  const removeProductFromList = async (slug) => {
    await basem.click(Button.removeList(slug));
  };

  const addProductFromDetails = async () => {
    await basem.click(Button.addToCartDetail);
  };

  const removeProductFromDetails = async () => {
    await basem.click(Button.removeDetail);
  };

  const backToProducts = async () => {
    await basem.click(Button.backToProducts);
  };

  const openCart = async () => {
    await basem.click(Link.cart);
  };

  const loginAs = async ({ username, password }) => {
    const loginPage = LoginPage(page);
    await loginPage.goto();
    await loginPage.login(username, password);
    await HomePage(page).expectLoaded();
  };

  const expectInventoryLoaded = async () => {
    await HomePage(page).expectLoaded();
  };

  const expectProductCount = async (count = expectedProductCount) => {
    await assert_object.hard.toHaveCount(Item.card, count);
  };

  const expectProductVisibleOnList = async (product) => {
    await assert_object.hard.isVisible(Item.name.filter({ hasText: product.name }));
    await assert_object.hard.toContainText(
      Item.card.filter({ hasText: product.name }),
      product.price,
    );
  };

  const expectDetailsLoaded = async () => {
    await assert_object.hard.toCheckURL(/inventory-item\.html/);
    await assert_object.hard.isVisible(Container.details);
    await assert_object.hard.isVisible(Button.backToProducts);
  };

  const expectProductDetails = async (product) => {
    await expectDetailsLoaded();
    await assert_object.hard.toHaveText(Text.detailName, product.name);
    await assert_object.hard.toHaveText(Text.detailPrice, product.price);
    await assert_object.hard.toContainText(Text.detailDesc, product.description);
  };

  const expectOnDetailsUrlForId = async (id) => {
    await assert_object.hard.toCheckURL(new RegExp(`inventory-item\\.html\\?id=${id}`));
  };

  const expectBackToInventory = async () => {
    await expectInventoryLoaded();
    await assert_object.hard.toHaveText(Text.title, 'Products');
  };

  const expectCartBadgeCount = async (count) => {
    await assert_object.hard.toHaveText(Text.cartBadge, String(count));
  };

  const expectCartBadgeHidden = async () => {
    await assert_object.hard.isHidden(Text.cartBadge);
  };

  const expectAddVisibleOnList = async (slug) => {
    await assert_object.hard.isVisible(Button.addToCartList(slug));
  };

  const expectRemoveVisibleOnList = async (slug) => {
    await assert_object.hard.isVisible(Button.removeList(slug));
  };

  const expectAddVisibleOnDetails = async () => {
    await assert_object.hard.isVisible(Button.addToCartDetail);
  };

  const expectRemoveVisibleOnDetails = async () => {
    await assert_object.hard.isVisible(Button.removeDetail);
  };

  const expectDetailsImageVisible = async () => {
    await assert_object.hard.isVisible(Item.image);
  };

  const expectLoginRequired = async () => {
    await LoginPage(page).expectSignInFormVisible();
  };

  const expectProductDetailsUILayout = async (product) => {
    await expectProductDetails(product);
    await expectDetailsImageVisible();
    await expectAddVisibleOnDetails();
    await assert_object.hard.isVisible(Button.backToProducts);
    await assert_object.hard.isVisible(Link.cart);
    await expectCartBadgeHidden();
  };

  return {
    Container,
    Item,
    Text,
    Link,
    Button,
    assert: assert_object,
    gotoInventory,
    gotoProductById,
    openProductByName,
    addProductFromList,
    removeProductFromList,
    addProductFromDetails,
    removeProductFromDetails,
    backToProducts,
    openCart,
    loginAs,
    expectInventoryLoaded,
    expectProductCount,
    expectProductVisibleOnList,
    expectDetailsLoaded,
    expectProductDetails,
    expectOnDetailsUrlForId,
    expectBackToInventory,
    expectCartBadgeCount,
    expectCartBadgeHidden,
    expectAddVisibleOnList,
    expectRemoveVisibleOnList,
    expectAddVisibleOnDetails,
    expectRemoveVisibleOnDetails,
    expectDetailsImageVisible,
    expectLoginRequired,
    expectProductDetailsUILayout,
  };
};