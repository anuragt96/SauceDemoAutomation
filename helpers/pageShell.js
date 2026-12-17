import { BaseManager } from '../BaseManager/Actions.js';
import { Assertions } from '../BaseManager/Assertions.js';

export const createPageShell = (page) => {
  const basem = BaseManager(page);
  const assert_object = Assertions(page);

  return {
    basem,
    assert: assert_object,
    goTo: (path) => basem.goTo(path),
  };
};