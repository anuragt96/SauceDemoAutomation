import { BaseManager } from '../../BaseManager/Actions.js';
import { Assertions } from '../../BaseManager/Assertions.js';
import { HomePage } from '../HomePage/HomePage.js';

export const LoginPage = (page) => {
  const basem = BaseManager(page);
  const assert_object = Assertions(page);

  const Input = {
    username: page.getByTestId('username'),
    password: page.getByTestId('password'),
  };

  const Button = {
    login: page.getByTestId('login-button'),
    errorDismiss: page.getByTestId('error-button'),
  };

  const Image = {
    logo: page.locator('.login_logo'),
  };

  const Container = {
    loginBox: page.locator('.login-box'),
    wrapper: page.locator('.login_wrapper'),
  };

  const Text = {
    error: page.getByTestId('error'),
    credentials: page.getByTestId('login-credentials'),
    passwordHint: page.getByTestId('login-password'),
  };

  const goto = async () => {
    await basem.goTo('/');
  };

  const fillUsername = async (username) => {
    await basem.fill(Input.username, username);
  };

  const fillPassword = async (password) => {
    await basem.fill(Input.password, password);
  };

  const login = async (username, password) => {
    await fillUsername(username);
    await fillPassword(password);
    await basem.click(Button.login);
  };

  const submit = async () => {
    await basem.click(Button.login);
  };

  const dismissError = async () => {
    await basem.click(Button.errorDismiss);
  };

  const expectLoaded = async () => {
    await assert_object.hard.isVisible(Button.login);
  };

  const expectOnLoginUrl = async () => {
    await assert_object.hard.toCheckURL(/\/$/);
  };

  const expectPageTitle = async () => {
    await assert_object.hard.equals(await page.title(), 'Swag Labs');
  };

  const expectError = async (message) => {
    await assert_object.hard.toHaveText(Text.error, message);
  };

  const expectErrorHidden = async () => {
    await assert_object.hard.isHidden(Text.error);
  };

  const expectLoginFieldsVisible = async () => {
    await assert_object.hard.isVisible(Input.username);
    await assert_object.hard.isVisible(Input.password);
    await assert_object.hard.isVisible(Button.login);
    await assert_object.hard.isEnabled(Button.login);
  };

  const expectSignInFormVisible = async () => {
    await expectOnLoginUrl();
    await expectLoginFieldsVisible();
    await assert_object.hard.isVisible(Container.loginBox);
  };

  const expectLoginSuccess = async () => {
    await HomePage(page).expectLoaded();
  };

  const expectInventoryLoaded = expectLoginSuccess;

  const expectLogoVisible = async () => {
    await assert_object.hard.isVisible(Image.logo);
  };

  const expectCredentialsHelpVisible = async () => {
    await assert_object.hard.isVisible(Text.credentials);
    await assert_object.hard.toContainText(Text.credentials, 'standard_user');
    await assert_object.hard.toContainText(Text.credentials, 'locked_out_user');
    await assert_object.hard.toContainText(Text.credentials, 'problem_user');
  };

  const expectPasswordHintVisible = async () => {
    await assert_object.hard.isVisible(Text.passwordHint);
    await assert_object.hard.toContainText(Text.passwordHint, 'secret_sauce');
  };

  const expectFieldPlaceholders = async () => {
    await assert_object.hard.toHaveAttribute(Input.username, 'placeholder', 'Username');
    await assert_object.hard.toHaveAttribute(Input.password, 'placeholder', 'Password');
  };

  const expectPasswordFieldMasked = async () => {
    await assert_object.hard.toHaveAttribute(Input.password, 'type', 'password');
  };

  const expectLoginButtonLabel = async () => {
    await assert_object.hard.toHaveAttribute(Button.login, 'value', 'Login');
  };

  const expectLoginUILayout = async () => {
    await expectPageTitle();
    await expectLogoVisible();
    await expectSignInFormVisible();
    await expectCredentialsHelpVisible();
    await expectPasswordHintVisible();
    await expectFieldPlaceholders();
    await expectPasswordFieldMasked();
    await expectLoginButtonLabel();
  };

  return {
    Input,
    Button,
    Image,
    Container,
    Text,
    assert: assert_object,
    goto,
    fillUsername,
    fillPassword,
    login,
    submit,
    dismissError,
    expectLoaded,
    expectOnLoginUrl,
    expectPageTitle,
    expectError,
    expectErrorHidden,
    expectLoginFieldsVisible,
    expectSignInFormVisible,
    expectLoginSuccess,
    expectInventoryLoaded,
    expectLogoVisible,
    expectCredentialsHelpVisible,
    expectPasswordHintVisible,
    expectFieldPlaceholders,
    expectPasswordFieldMasked,
    expectLoginButtonLabel,
    expectLoginUILayout,
  };
};