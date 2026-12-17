import { BaseManager } from '../../BaseManager/Actions.js';
import { Assertions } from '../../BaseManager/Assertions.js';
import { HomePage } from '../HomePage/HomePage.js';
import { LoginPage } from '../LoginPage/LoginPage.js';

export const LogoutPage = (page) => {
  const basem = BaseManager(page);
  const assert_object = Assertions(page);

  const Link = {
    logout: page.getByTestId('logout-sidebar-link'),
    allItems: page.getByTestId('inventory-sidebar-link'),
    about: page.getByTestId('about-sidebar-link'),
    resetApp: page.getByTestId('reset-sidebar-link'),
  };

  const Button = {
    menu: page.getByRole('button', { name: 'Open Menu' }),
    menuClose: page.getByRole('button', { name: 'Close Menu' }),
  };

  const Container = {
    inventory: page.getByTestId('inventory-container'),
    menuNav: page.locator('#menu'),
    headerSecondary: page.locator('.header_secondary_container'),
  };

  const gotoInventory = async () => {
    await basem.goTo('/inventory.html');
  };

  const gotoCart = async () => {
    await basem.goTo('/cart.html');
  };

  const openMenu = async () => {
    await basem.click(Button.menu);
  };

  const closeMenu = async () => {
    await basem.click(Button.menuClose);
  };

  const logout = async () => {
    await openMenu();
    await basem.click(Link.logout);
  };

  const loginAs = async ({ username, password }) => {
    const loginPage = LoginPage(page);
    await loginPage.goto();
    await loginPage.login(username, password);
    await loginPage.expectLoginSuccess();
  };

  const expectAuthenticatedInventory = async () => {
    await HomePage(page).expectLoaded();
    await assert_object.hard.isVisible(Button.menu);
  };

  const expectLogoutSuccess = async () => {
    await LoginPage(page).expectSignInFormVisible();
  };

  const expectLoginPageWithoutMenu = async () => {
    await LoginPage(page).expectSignInFormVisible();
    await assert_object.hard.isHidden(Button.menu);
  };

  const expectMenuButtonVisible = async () => {
    await assert_object.hard.isVisible(Button.menu);
    await assert_object.hard.isEnabled(Button.menu);
  };

  const expectMenuOpen = async () => {
    await assert_object.hard.isVisible(Link.logout);
    await assert_object.hard.isVisible(Link.allItems);
    await assert_object.hard.isVisible(Link.about);
    await assert_object.hard.isVisible(Link.resetApp);
  };

  const expectMenuClosed = async () => {
    await assert_object.hard.isHidden(Link.logout);
  };

  const expectLogoutLinkVisibleInMenu = async () => {
    await openMenu();
    await assert_object.hard.isVisible(Link.logout);
    await assert_object.hard.toContainText(Link.logout, 'Logout');
  };

  const expectSidebarNavigationLinks = async () => {
    await openMenu();
    await assert_object.hard.toContainText(Link.allItems, 'All Items');
    await assert_object.hard.toContainText(Link.about, 'About');
    await assert_object.hard.toContainText(Link.resetApp, 'Reset App State');
    await assert_object.hard.toContainText(Link.logout, 'Logout');
  };

  const expectInventoryHeaderVisible = async () => {
    await assert_object.hard.isVisible(Container.headerSecondary);
    await assert_object.hard.isVisible(page.getByTestId('shopping-cart-link'));
  };

  const expectLogoutMenuUILayout = async () => {
    await expectAuthenticatedInventory();
    await expectMenuButtonVisible();
    await expectInventoryHeaderVisible();
    await expectSidebarNavigationLinks();
    await closeMenu();
    await expectMenuClosed();
  };

  const expectProtectedRouteRequiresLogin = async (navigate) => {
    await navigate();
    await LoginPage(page).expectSignInFormVisible();
  };

  return {
    Link,
    Button,
    Container,
    assert: assert_object,
    gotoInventory,
    gotoCart,
    openMenu,
    closeMenu,
    logout,
    loginAs,
    expectAuthenticatedInventory,
    expectLogoutSuccess,
    expectLoginPageWithoutMenu,
    expectMenuButtonVisible,
    expectMenuOpen,
    expectMenuClosed,
    expectLogoutLinkVisibleInMenu,
    expectSidebarNavigationLinks,
    expectInventoryHeaderVisible,
    expectLogoutMenuUILayout,
    expectProtectedRouteRequiresLogin,
  };
};