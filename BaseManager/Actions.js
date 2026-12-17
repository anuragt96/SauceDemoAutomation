import { expect } from '@playwright/test';

export const BaseManager = (page) => {

  /* -------------------- HELPER: CENTRALIZED ERROR HANDLER WITH SCREENSHOT -------------------- */

  const handleAction = async (actionName, action) => {
    try {
      return await action();
    } catch (error) 
    {
      console.log('--------------------------------- Error in BaseManager ---------------------------------');
      console.log(`Error in Action :  ${actionName}`);
      console.log("Error Message : " + error.message);
      console.log("Error Stack: ", error.stack);
      console.log('--------------------------------- End of action error ---------------------------------');
      throw error;
    }
  };

  /* -------------------- BASIC ACTIONS -------------------- */

  const goTo = async (url) => {
    await handleAction('goTo', async () => {
      await page.goto(url);
    });
  }

  const getPageURL = async () => {
    return await handleAction('getPageURL', async () => {
      return page.url();
    })
  }

  /**
   * @param {import('@playwright/test').Locator} locator
   * @param {import('@playwright/test').LocatorClickOptions} [options]
   */
  const click = async (locator, options = {}) => {
    await handleAction('click', async () => {
      await locator.click(options);
    });
  };

  const doubleClick = async (locator) => {
    await handleAction('doubleClick', async () => {
      await locator.dblclick();
    });
  };

  /**
   * @param {import('@playwright/test').Locator} locator
   * @param {string} value
   * @param {import('@playwright/test').LocatorFillOptions} [options]
   */
  const fill = async (locator, value, options = {}) => {
    await handleAction('fill', async () => {
      await locator.fill(value, options);
    });
  };

  const typeSequentially = async (locator, value, delay = 100) => {
    await handleAction('typeSequentially', async () => {
      await locator.type(value, { delay });
    });
  };

  /**
   * Replaces the entire field value by selecting all and typing with delay.
   * Use for ZIP / masked / autocomplete inputs where locator.fill() or Tab-blur races.
   */
  const clearAndPressSequentially = async (locator, value, delay = 80) => {
    await handleAction('clearAndPressSequentially', async () => {
      await locator.waitFor({ state: 'visible' });
      await locator.click();
      await locator.evaluate((el) => {
        if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
          el.select();
        }
      });
      await locator.pressSequentially(value, { delay });
    });
  };

  const type = async (locator, value) => {
    await handleAction('type', async () => {
      await locator.type(value);
    });
  };

  const pressKey = async (locator, key) => {
    await handleAction('pressKey', async () => {
      await locator.press(key);
    });
  };

  const getInputValue = async (locator) => {
    return await handleAction('getInputValue', async () => {
      return await locator.inputValue();
    });
  };

  const getInnerText = async (locator) => {
    return await handleAction('getInnerText', async () => {
      return await locator.innerText();
    });
  };

  const getSelectedDropdownValues = async (locator) => {
    return await handleAction('getSelectedDropdownValues', async () => {

      await locator.waitFor({ state: 'visible' });

      const selectedValues = await locator.evaluate((select) => {
        return Array.from(select.selectedOptions).map(option => ({
          value: option.value,
          label: option.label
        }));
      });

      return selectedValues;
    });
  };

  const getSelectedDropdownLabelsCommaSeparated = async (locator) => {
    return await handleAction('getSelectedDropdownLabelsCommaSeparated', async () => {

      await locator.waitFor({ state: 'visible' });

      const labels = await locator.evaluate((select) =>
        Array.from(select.selectedOptions).map(option => option.label.trim())
      );

      return labels.join(', ');
    });
  };

  const getSelectedDropdownLabelsArray = async (dropdownBtn) => {
    return await handleAction('getSelectedDropdownLabelsArray', async () => {

      const container = dropdownBtn.locator('xpath=ancestor::div[contains(@class,"btn-group")]');

      // Open dropdown (needed to access options)
      const isExpanded = await dropdownBtn.getAttribute('aria-expanded');
      if (isExpanded !== 'true') {
        await dropdownBtn.click({ force: true });
      }

      const checkedOptions = container.locator(
        'ul.multiselect-container li:not(.multiselect-item) input[type="checkbox"]:checked'
      );

      const selected = await checkedOptions.evaluateAll(inputs =>
        inputs.map(input =>
          input.closest('label').textContent.trim()
        )
      );

      // Close dropdown
      await dropdownBtn.click({ force: true });

      console.log('selected (UI):', selected);

      return selected;
    });
  };

  /* -------------------- DROPDOWN -------------------- */

  const selectDropdownByText = async (locator, text) => {
    await handleAction('selectDropdownByText', async () => {

      await locator.waitFor({ state: 'attached', timeout: 30_000 });
      await expect(locator).toBeEnabled();

      // wait until options are loaded
      await locator.page().waitForFunction((sel) => {
        const el = document.querySelector(sel);
        return el && el.options.length > 0;
      }, await locator.evaluate(el => `#${el.id}`));

      // get all option texts for validation
      const options = await locator.evaluate(el =>
        Array.from(el.options).map(o => o.text.trim())
      );

      // check if text exists
      const match = options.find(opt => opt === text);

      if (!match) {
        throw new Error(
          `Text "${text}" not found in dropdown. Available options: ${options.join(', ')}`
        );
      }

      // select by label (visible text)
      await locator.selectOption({ label: text });
    });
  };
  const selectDropdownByIndex = async (locator, index) => {
  await handleAction('selectDropdownByIndex', async () => {
    // Native <select> is often CSS-hidden when a styled dropdown is shown (e.g. Select2).
    await locator.waitFor({ state: 'attached', timeout: 30_000 });
    await expect(locator).toBeEnabled();

    const minOptions = index + 1;
    const selectId = await locator.getAttribute('id');
    // Re-query by id each tick (avoids stale elementHandle) and wait for enough options (e.g. gift card types load after radio toggles).
    if (selectId) {
      await locator.page().waitForFunction(
        ([elementId, min]) => {
          const el = document.getElementById(elementId);
          return !!(el && el.options && el.options.length >= min);
        },
        [selectId, minOptions],
        { timeout: 60_000 }
      );
    } else {
      await expect(async () => {
        const n = await locator.evaluate((el) => el?.options?.length ?? 0);
        expect(n).toBeGreaterThanOrEqual(minOptions);
      }).toPass({ timeout: 60_000, intervals: [300, 500, 1000] });
    }

    // validate index
    const optionCount = await locator.evaluate(el => el.options.length);

    if (index < 0 || index >= optionCount) {
      throw new Error(`Invalid index ${index}. Dropdown has ${optionCount} options.`);
    }

    await locator.selectOption({ index });
  });
};

  const selectDropdownByValue = async (locator, value) => {
    await handleAction('selectDropdownByValue', async () => {

      await locator.waitFor({ state: 'attached', timeout: 30_000 });
      await expect(locator).toBeEnabled();

      await locator.page().waitForFunction((sel) => {
        const el = document.querySelector(sel);
        return el && el.options.length > 0;
      }, await locator.evaluate(el => `#${el.id}`));

      await locator.selectOption(value);
    });
  };

  const selectDropdownByTextWithRetry = async (
    locator,
    text,
    timeout = 10000,
    pollInterval = 500
  ) => {
  await handleAction('selectDropdownByTextWithRetry', async () => {

      await locator.waitFor({ state: 'attached', timeout: 30_000 });
      await expect(locator).toBeEnabled();

      const startTime = Date.now();
      let found = false;
      let availableOptions = [];

      while (Date.now() - startTime < timeout) {

        // Get all options
        availableOptions = await locator.locator('option').allTextContents();

        // Check if desired text exists
        if (availableOptions.some(opt => opt.trim() === text)) {
          found = true;
          break;
        }

        // Wait before retry
        await locator.page().waitForTimeout(pollInterval);
      }

      if (!found) {
        throw new Error(
          `Text "${text}" not found in dropdown after ${timeout}ms. Available options: ${availableOptions.join(', ')}`
        );
      }

      // Select once available
      await locator.selectOption({ label: text });
    });
  };
  const selectDropdownMultiple = async (locator, values) => {
    await handleAction('selectDropdownMultiple', async () => {
      await locator.selectOption(values);
    });
  };

  const selectDropdownMultipleByIndex = async (locator, indexes) => {
    await handleAction('selectDropdownMultipleByIndex', async () => {

      await locator.waitFor({ state: 'visible' });
      await expect(locator).toBeEnabled();

      if (!Array.isArray(indexes)) {
        throw new Error(`Expected indexes to be an array, got ${typeof indexes}`);
      }

      const options = indexes.map(i => {
        if (typeof i !== 'number') {
          throw new Error(`Invalid index: ${i}. Index must be a number`);
        }
        return { index: i };
      });

      await locator.selectOption(options);
    });
  };

  const selectMultiSelectByIndex = async (dropdownBtn, indexes) => {
    await handleAction('selectMultiSelectByIndex', async () => {

      indexes = Array.isArray(indexes) ? indexes : [indexes];

      const container = dropdownBtn.locator('xpath=ancestor::div[contains(@class,"btn-group")]');
      const list = container.locator('ul.multiselect-container');

      // Open dropdown
      const isExpanded = await dropdownBtn.getAttribute('aria-expanded');
      if (isExpanded !== 'true') {
        await dropdownBtn.click({ force: true });
      }

      await list.waitFor({ state: 'visible' });

      const options = list.locator('li:not(.multiselect-item):not(.divider)');
      const count = await options.count();

      for (const i of indexes) {
        if (i >= count) {
          throw new Error(`Index ${i} out of range. Total options: ${count}`);
        }

        const option = options.nth(i);
        const label = option.locator('label');

        await label.scrollIntoViewIfNeeded();

        // ✅ Click label instead of checkbox
        await label.click();
      }

      // Close dropdown
      await dropdownBtn.click({ force: true });
      console.log("selected options - " + await dropdownBtn.textContent());
    });
  };

  /** Bootstrap multiselect (`button.multiselect`): clear all checked options. Not for native select elements. */
  const unselectAllMultiSelectOptions = async (dropdownBtn) => {
    await handleAction('unselectAllMultiSelectOptions', async () => {
      await dropdownBtn.waitFor({ state: 'visible', timeout: 60_000 });

      const container = dropdownBtn.locator('xpath=ancestor::div[contains(@class,"btn-group")]');
      const list = container.locator('ul.multiselect-container');

      const isExpanded = await dropdownBtn.getAttribute('aria-expanded');
      if (isExpanded !== 'true') {
        await dropdownBtn.click({ force: true });
      }

      await list.waitFor({ state: 'visible', timeout: 30_000 });

      const checkedInList = list.locator(
        'li:not(.multiselect-item):not(.divider) input[type="checkbox"]:checked'
      );

      for (let guard = 0; guard < 100; guard++) {
        const n = await checkedInList.count();
        if (n === 0) break;

        await checkedInList
          .first()
          .locator('xpath=ancestor::label')
          .click();
      }

      await dropdownBtn.click({ force: true });
    });
  };


  const unselectAllDropdownOptions = async (locator) => {
    await handleAction('unselectAllDropdownOptions', async () => {

      await locator.waitFor({ state: 'visible' });
      await expect(locator).toBeEnabled();

      await locator.evaluate((select) => {
        Array.from(select.options).forEach(option => {
          option.selected = false;
        });

        // Trigger change event (important for frameworks/listeners)
        select.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  };

  /**
   * Custom dropdown: opens trigger, then picks a listitem row whose text matches `text`.
   * Retries with Escape between attempts so newly synced NPs (e.g. after addNP) can appear.
   * @param {import('@playwright/test').Locator} trigger
   * @param {string} text
   * @param {{ totalTimeout?: number, pollInterval?: number, textVariants?: string[] }} [options]
   */
  const selectDropdownOption = async (trigger, text, options = {}) => {
    const totalTimeout = options.totalTimeout ?? 120_000;
    const pollInterval = options.pollInterval ?? 750;
    const extra = Array.isArray(options.textVariants) ? options.textVariants : [];
    const allTexts = [...new Set([text, ...extra].filter(Boolean))];

    await handleAction('selectDropdownOption', async () => {
      const deadline = Date.now() + totalTimeout;
      let lastErr;

      await page.keyboard.press('Escape').catch(() => {});

      while (Date.now() < deadline) {
        if (typeof page.isClosed === 'function' && page.isClosed()) {
          throw lastErr ?? new Error('selectDropdownOption: page closed while waiting for option');
        }
        try {
          const triggerBudget = Math.min(45_000, Math.max(3_000, deadline - Date.now()));
          await trigger.waitFor({ state: 'visible', timeout: triggerBudget });
          await trigger.click({ timeout: triggerBudget });

          const waitBudget = Math.max(1000, deadline - Date.now());
          const longStep = Math.min(60_000, waitBudget);

          let lastInnerErr;
          for (let i = 0; i < allTexts.length; i++) {
            const t = allTexts[i];
            const option = page
              .getByRole('listitem')
              .filter({ hasText: t })
              .locator('a')
              .first();
            const stepWait =
              i === 0 ? longStep : Math.min(12_000, Math.max(2_000, deadline - Date.now()));
            try {
              if (typeof page.isClosed === 'function' && page.isClosed()) {
                throw new Error('selectDropdownOption: page closed while waiting for listitem');
              }
              await option.waitFor({ state: 'visible', timeout: stepWait });
              await option.scrollIntoViewIfNeeded();
              await option.click({ timeout: Math.min(60_000, waitBudget) });
              return;
            } catch (e) {
              lastInnerErr = e;
              if (typeof page.isClosed === 'function' && page.isClosed()) {
                throw e;
              }
            }
          }
          throw lastInnerErr ?? new Error(`No matching listitem for: ${allTexts.join(' | ')}`);
        } catch (err) {
          if (typeof page.isClosed === 'function' && page.isClosed()) {
            throw err;
          }
          lastErr = err;
          await page.keyboard.press('Escape').catch(() => {});
          if (Date.now() >= deadline) {
            break;
          }
          const sleepMs = Math.min(pollInterval, deadline - Date.now());
          if (sleepMs > 0) {
            try {
              await page.waitForTimeout(sleepMs);
            } catch (sleepErr) {
              if (typeof page.isClosed === 'function' && page.isClosed()) {
                break;
              }
              throw sleepErr;
            }
          }
        }
      }

      throw lastErr ?? new Error(
        `selectDropdownOption: could not select "${text}" within ${totalTimeout}ms`
      );
    });
  };
  /* -------------------- CHECKBOX -------------------- */

  const selectCheckbox = async (locator) => {
    await handleAction('selectCheckbox', async () => {
      if (!(await locator.isChecked())) {
        await locator.check();
      }
    });
  };

  const unselectCheckbox = async (locator) => {
    await handleAction('unselectCheckbox', async () => {
      if (await locator.isChecked()) {
        await locator.uncheck();
      }
    });
  };

  /* -------------------- RADIO BUTTON -------------------- */

  const selectRadioButton = async (locator) => {
    await handleAction('selectRadioButton', async () => {
      await locator.check();
    });
  };

  /* -------------------- HOVER -------------------- */

  const hover = async (locator) => {
    await handleAction('hover', async () => {
      await locator.hover();
    });
  };

  /* -------------------- DRAG & DROP -------------------- */

  const dragAndDrop = async (source, target) => {
    await handleAction('dragAndDrop', async () => {
      await source.dragTo(target);
    });
  };

  /* -------------------- TEXT AREA -------------------- */

  const fillTextArea = async (locator, text) => {
    await handleAction('fillTextArea', async () => {
      await locator.fill(text);
    });
  };

  /* -------------------- TOGGLE BUTTON -------------------- */

  const toggleButton = async (locator, expectedState = true) => {
    await handleAction('toggleButton', async () => {
      const isChecked = await locator.isChecked();
      if (isChecked !== expectedState) {
        await locator.click();
      }
    });
  };

  /* -------------------- SCROLL -------------------- */

  const scrollDown = async () => {
    await handleAction('scrollDown', async () => {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    });
  };

  const scrollUp = async () => {
    await handleAction('scrollUp', async () => {
      await page.evaluate(() => window.scrollTo(0, 0));
    });
  };

  const scrollToElement = async (locator) => {
    await handleAction('scrollToElement', async () => {
      await locator.scrollIntoViewIfNeeded();
    });
  };

  /* -------------------- ZOOM -------------------- */

  const zoomIn = async (percentage = 120) => {
    await handleAction('zoomIn', async () => {
      await page.evaluate((zoom) => {
        document.body.style.zoom = zoom + '%';
      }, percentage);
    });
  };

  const zoomOut = async (percentage = 80) => {
    await handleAction('zoomOut', async () => {
      await page.evaluate((zoom) => {
        document.body.style.zoom = zoom + '%';
      }, percentage);
    });
  };

  /* -------------------- FILE UPLOAD -------------------- */

  const uploadFile = async (locator, filePath) => {
    await handleAction('uploadFile', async () => {
      await locator.setInputFiles(filePath);
    });
  };

  /* -------------------- FILE DOWNLOAD -------------------- */

  const downloadFile = async (triggerLocator) => {
    return await handleAction('downloadFile', async () => {
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        triggerLocator.click(),
      ]);
      return await download.path();
    });
  };

  /* -------------------- PAGINATION -------------------- */

  const goToNextPage = async (nextButton) => {
    await handleAction('goToNextPage', async () => {
      await nextButton.click();
    });
  };

  const goToPageNumber = async (pageLocator, pageNumber) => {
    await handleAction('goToPageNumber', async () => {
      await pageLocator.filter({ hasText: pageNumber.toString() }).click();
    });
  };

  /* -------------------- GRID -------------------- */

  const getGridCellText = async (rowLocator, columnIndex) => {
    return await handleAction('getGridCellText', async () => {
      return await rowLocator.nth(columnIndex).innerText();
    });
  };

  const clickGridCell = async (rowLocator, columnIndex) => {
    await handleAction('clickGridCell', async () => {
      await rowLocator.nth(columnIndex).click();
    });
  };

  /* -------------------- ACCORDION -------------------- */

  const expandAccordion = async (locator) => {
    await handleAction('expandAccordion', async () => {
      const expanded = await locator.getAttribute('aria-expanded');
      if (expanded !== 'true') {
        await locator.click();
      }
    });
  };

  const collapseAccordion = async (locator) => {
    await handleAction('collapseAccordion', async () => {
      const expanded = await locator.getAttribute('aria-expanded');
      if (expanded === 'true') {
        await locator.click();
      }
    });
  };

  //for readonly elements
  const FillReadOnlyTextArea = async (locator, value) => {
    await handleAction ('FillReadOnlyTextArea', async () => 
    {
      await locator.evaluate((el, v) => 
      {
        el.value = v;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, value);
    })
  };

  const waitForPageReady = async () => {
    await handleAction('waitForPageReady', async () => {

      await page.waitForLoadState('domcontentloaded');
      await page.waitForLoadState('networkidle');

      // 🔑 Replace with a stable, always-present element
      await page.locator('body').waitFor({ state: 'visible' });

      // Example (better):
      // await page.locator(Header.mainNav).waitFor({ state: 'visible' });

    });
  };

  /**
   * Thin wrapper around `page.waitForLoadState` with centralized logging on failure.
   * @param {'load'|'domcontentloaded'|'networkidle'} state
   */
  const waitForLoadState = async (state, options = {}) => {
    await handleAction('waitForLoadState', async () => {
      await page.waitForLoadState(state, options);
    });
  };

  /**
   * Focus, select-all, clear, then type with delay (matches masked / React-controlled inputs).
   * @param {{ clickTimeout?: number, typeDelay?: number }} [options]
   */
  const replaceInputValue = async (locator, value, options = {}) => {
    const clickTimeout = options.clickTimeout ?? 30_000;
    const typeDelay = options.typeDelay ?? 100;
    await handleAction('replaceInputValue', async () => {
      await locator.waitFor({ state: 'visible', timeout: clickTimeout });
      await locator.click({ timeout: clickTimeout });
      await locator.press('Control+A');
      await locator.fill('');
      await locator.type(value, { delay: typeDelay });
    });
  };

  /**
   * Same as {@link replaceInputValue}; on failure uses `fill({ force: true })` (e.g. flaky email fields).
   */
  const replaceInputValueOrFillForced = async (locator, value, options = {}) => {
    const clickTimeout = options.clickTimeout ?? 30_000;
    const typeDelay = options.typeDelay ?? 100;
    await handleAction('replaceInputValueOrFillForced', async () => {
      try {
        await locator.waitFor({ state: 'visible', timeout: clickTimeout });
        await locator.click({ timeout: clickTimeout });
        await locator.press('Control+A');
        await locator.fill('');
        await locator.type(value, { delay: typeDelay });
      } catch {
        await locator.fill(value, { force: true });
      }
    });
  };

  const waitForNetworkIdle = async ({
    idleTime = 500,     // how long network should be quiet
    timeout = 10000     // max wait time
  } = {}) => {

    await handleAction('waitForNetworkIdle', async () => {

      let inflight = 0;
      let lastActivity = Date.now();

      const onRequest = () => {
        inflight++;
        lastActivity = Date.now();
      };

      const onRequestDone = () => {
        inflight = Math.max(0, inflight - 1);
        lastActivity = Date.now();
      };

      page.on('request', onRequest);
      page.on('requestfinished', onRequestDone);
      page.on('requestfailed', onRequestDone);

      try {
        await page.waitForFunction(
          ({ idleTime }) => {
            const now = Date.now();
            return window.__networkIdleCheck
              ? window.__networkIdleCheck(now, idleTime)
              : true;
          },
          { idleTime },
          { timeout }
        );
      } catch {
        // fallback logic inside Node context
        const start = Date.now();
        while (Date.now() - start < timeout) {
          if (inflight === 0 && Date.now() - lastActivity >= idleTime) {
            return;
          }
          await new Promise(r => setTimeout(r, 100));
        }
        throw new Error('Network did not become idle in time');
      } finally {
        page.off('request', onRequest);
        page.off('requestfinished', onRequestDone);
        page.off('requestfailed', onRequestDone);
      }

    });
  };

  /* -------------------- EXPORT ALL -------------------- */

  return {

    goTo,
    getPageURL,
    click,
    doubleClick,
    fill,
    typeSequentially,
    clearAndPressSequentially,
    pressKey,
    getInputValue,
    getInnerText,
    getSelectedDropdownValues,
    getSelectedDropdownLabelsCommaSeparated,
    getSelectedDropdownLabelsArray,

    selectDropdownByText,
    selectDropdownByIndex,
    selectMultiSelectByIndex,
    unselectAllMultiSelectOptions,
    selectDropdownByValue,
    selectDropdownByTextWithRetry,
    selectDropdownMultiple,
    selectDropdownMultipleByIndex,
    unselectAllDropdownOptions,
    selectDropdownOption,

    selectCheckbox,
    unselectCheckbox,

    selectRadioButton,
    hover,
    dragAndDrop,

    fillTextArea,
    toggleButton,

    scrollUp,
    scrollDown,
    scrollToElement,

    zoomIn,
    zoomOut,

    uploadFile,
    downloadFile,

    goToNextPage,
    goToPageNumber,

    getGridCellText,
    clickGridCell,

    expandAccordion,
    collapseAccordion,
    type,
    FillReadOnlyTextArea,

    waitForPageReady,
    waitForNetworkIdle,
    waitForLoadState,
    replaceInputValue,
    replaceInputValueOrFillForced
  };
};
