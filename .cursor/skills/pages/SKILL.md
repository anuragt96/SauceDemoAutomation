---
name: pages
description: Page factories under pages/ using BaseManager/Actions.js and BaseManager/Assertions.js.
---

# /pages

## Folders

`LoginPage`, `LogoutPage`, `HomePage`, `Products`, `Cart`, `OrderPlace`, `Inventory`

## Pattern

```js
import { BaseManager } from '../../BaseManager/Actions.js';
import { Assertions } from '../../BaseManager/Assertions.js';

export const LoginPage = (page) => {
  const basem = BaseManager(page);
  const assert_object = Assertions(page);
  // Input, Button, Text locators + flows
};
```

Tests import `@playwright/test` directly (no fixtures). Match folder name under `tests/`.