import { env } from './env.js';

const withPassword = (username) => ({
  username,
  password: env.password,
});

export const users = {
  standard: withPassword(env.standardUser),
  lockedOut: withPassword(env.lockedOutUser),
  problem: withPassword(env.problemUser),
  performanceGlitch: withPassword('performance_glitch_user'),
  error: withPassword('error_user'),
  visual: withPassword('visual_user'),
  invalid: {
    username: 'invalid_user',
    password: 'wrong_password',
  },
};

export const loginMessages = {
  usernameRequired: 'Epic sadface: Username is required',
  passwordRequired: 'Epic sadface: Password is required',
  lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
  invalidCredentials:
    'Epic sadface: Username and password do not match any user in this service',
};