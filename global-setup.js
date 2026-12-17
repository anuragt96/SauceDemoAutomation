import dotenv from 'dotenv';
import { createAuthStorage } from './helpers/storageState.js';

dotenv.config();

export default async function globalSetup() {
  await createAuthStorage();
}