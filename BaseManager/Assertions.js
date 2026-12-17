import { expect } from "@playwright/test";

/** Avoid unbounded wait: SPAs may never fire `load` while requests continue. */
const waitPageReady = async (page) => {
  await page.waitForLoadState("domcontentloaded", { timeout: 30_000 }).catch(() => {});
};

export const Assertions = (page) => {
  /* ==================== HELPER: HARD ASSERTION HANDLER ==================== */

  const handleAssertion = async (assertionName, assertion) => {
    try {
      await assertion();
    } catch (error) 
    {
      console.log("--------------------------------- Error in Assertion ---------------------------------");
      console.log(`Error in Assertion : ${assertionName}`);
      console.log("Error Message: ", error.message);
      console.log("Error Stack: ", error.stack);
      console.log("--------------------------------- End of an error ---------------------------------");
      throw error;
    }
  };

  /* ==================== HARD ASSERTIONS ==================== */

  //can be used on any element with attributes
  const toHaveAttribute = async (locator, attributename, value) => {
    await handleAssertion("toHaveAttribute", async () => {
      await waitPageReady(page);
      await expect(locator).toHaveAttribute(attributename, value);
    });
  };

  //can be used on any element with to validate if an attributes is not there
  const toNotHaveAttribute = async (locator, attributename, value) => {
    await handleAssertion("toNotHaveAttribute", async () => {
      await waitPageReady(page);
      await expect(locator).not.toHaveAttribute(attributename, value);
    });
  };

  // Can be used on strings, e.g., password validation, text content
  const toMatch = async (password,pattern) => {
    await handleAssertion("toMatch", async () => {
      await expect(password).toMatch(pattern);
    });
  };

  // Can be used on inputs, textareas, or any element that can have value/text
  const notToBeEmpty = async (locator) =>
    
    await handleAssertion("notToBeEmpty", async () => {
      await waitPageReady(page);
    await expect(locator).not.toBeEmpty();
  });

  // Can be used on checkboxes, radio buttons
  const toBeChecked = async (locator) =>
    await handleAssertion("toBeChecked", async () => {
      await waitPageReady(page);
    await expect(locator).toBeChecked();
  });

  // Can be used on form input elements that have the "required" attribute
  const toBeRequired = async (locator) => {
    await handleAssertion("toBeRequired", async () => {
      await waitPageReady(page);
      await expect(locator).toHaveAttribute("required");
    });
  };

  // Can be used globally for the page URL
  const toCheckURL = async (url) => {
    await handleAssertion("toCheckURL", async () => {
      await expect(page).toHaveURL(url);
    });
  };

  // Can be used on any visible element (div, span, input, button, etc.)
  const isVisible = async (locator, options = {}) => {
    const timeout = options.timeout ?? 15000;
    await handleAssertion("isVisible", async () => {
      await waitPageReady(page);
      await locator.waitFor({ state: 'visible', timeout });
      await expect(locator).toBeVisible({ timeout });
    });
  };

  /** First locator that becomes visible wins (e.g. toast wording variants). */
  const isVisibleEither = async (primaryLocator, fallbackLocator, options = {}) => {
    const timeout = options.timeout ?? 30_000;
    await handleAssertion("isVisibleEither", async () => {
      await waitPageReady(page);
      try {
        await primaryLocator.waitFor({ state: 'visible', timeout });
        await expect(primaryLocator).toBeVisible({ timeout });
      } catch {
        await fallbackLocator.waitFor({ state: 'visible', timeout });
        await expect(fallbackLocator).toBeVisible({ timeout });
      }
    });
  };

  // Can be used on elements that should be hidden (display: none, hidden inputs)
  const isHidden = async (locator, options = {}) => {
    const timeout = options.timeout ?? 15_000;
    await handleAssertion("isHidden", async () => {
      await waitPageReady(page);
      await expect(locator).toBeHidden({ timeout });
    });
  };

  // Can be used on elements with text content (labels, divs, spans, headings, etc.)
  const hasText = async (locator, text, ignoreCase = false) =>
    await handleAssertion("hasText", async () => {
      await waitPageReady(page);
      if (ignoreCase) {
        const escapedText = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        await expect(locator).toHaveText(new RegExp(`^${escapedText}$`, 'i'));
      } else {
        await expect(locator).toHaveText(text);
      }
    });

  // Can be used on elements with text content (partial match)
  const containsText = async (locator, text) =>
    await handleAssertion("containsText", async () => {
      await waitPageReady(page);
      await expect(locator).toContainText(text);
    });

  // Can be used on input fields, textarea, or select elements
  const toHaveValue = async (locator, text) =>
    await handleAssertion("toHaveValue", async () => {
      await waitPageReady(page);
      await expect(locator).toHaveValue(text);
    });
  
  const toHaveText = async (locator,text, ignoreCase = false) => {
    await handleAssertion ("toHaveText", async () => {
      await waitPageReady(page);
      await expect(locator).toHaveText(text);
      if (ignoreCase) {
        const escapedText = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        await expect(locator).toHaveText(new RegExp(`^${escapedText}$`, 'i'));
      } else {
        await expect(locator).toHaveText(text);
      }
    })
  };
  

  // Can be used on input, button, select, textarea, or any interactable element
  const isEnabled = async (locator) =>
    await handleAssertion("isEnabled", async () => {
      await waitPageReady(page);
      await expect(locator).toBeEnabled();
    });

  // Can be used on input, button, select, textarea, or any interactable element
  const isDisabled = async (locator) =>
    await handleAssertion("isDisabled",async () => {
      await waitPageReady(page);
      await expect(locator).toBeDisabled()
    }
    );

  // Can be used on checkboxes, radio buttons
  const isChecked = async (locator) =>
    await handleAssertion("isChecked", async () => {
      await waitPageReady(page);
      await expect(locator).toBeChecked();
    });

     // Can be used on checkboxes, radio buttons
  const isNotChecked = async (locator) =>
    await handleAssertion("isNotChecked", async () => {
      await waitPageReady(page);
      await expect(locator).not.toBeChecked();
    });

  // Can be used on variables, values, or results from locators
  const equals = async (actual, expected) =>
    await handleAssertion("equals", async () => {
      await expect(actual).toBe(expected);
    });

  const toBeGreaterThanOrEqual = async (actual, expected) =>
    await handleAssertion("toBeGreaterThanOrEqual", async () => {
      await expect(actual).toBeGreaterThanOrEqual(expected);
    });

  // Can be used on variables, values, or results from locators
  const notEquals = async (actual, expected) =>
    await handleAssertion("notEquals", async () => {
      await expect(actual).not.toBe(expected);
    });

  // Can be used on select/dropdown elements
  const validateDropdownOptions = async (
  dropdownLocator,
  expectedOptions,
  countOfElements,
  ignoreOptions = []
  ) =>
    await handleAssertion("validateDropdownOptions", async () => {

      await waitPageReady(page);
      // Native <select> is often CSS-hidden when a styled dropdown is shown; options are still in DOM — no click needed.
      await dropdownLocator.waitFor({ state: "attached", timeout: 30_000 });

      const optionLocator = dropdownLocator.locator("option");

      // Options may be filled async (e.g. AWV gift type after "Offer gift card" = Yes); wait before reading.
      if (countOfElements !== undefined) {
        await expect(optionLocator).toHaveCount(countOfElements, { timeout: 60_000 });
      }

      // Get all options text
      let actualOptions = await optionLocator.allTextContents();

      // Normalize
      let normalizedActual = actualOptions.map(o => o.trim());
      const normalizedExpected = expectedOptions.map(o => o.trim());
      const normalizedIgnore = ignoreOptions.map(o => o.trim());

      // Remove ignored options
      normalizedActual = normalizedActual.filter(
        option => !normalizedIgnore.includes(option)
      );

      // Assert count AFTER filtering
      expect(normalizedActual.length).toBe(normalizedExpected.length);

      // Assert exact match (order-sensitive)
      expect(normalizedActual).toEqual(normalizedExpected);
    });

  // can be used with dropdown to validate sorting, pass stringToSkip for the string which should not be considered for sorting
  const validateDropdownSorting = async (dropdownLocator, stringToSkip) => {
    await waitPageReady(page);
     await handleAssertion("validateDropdownSorting", async () => {
        const allOptionsArray = (await dropdownLocator.locator("option").allTextContents()).map(text => text.trim())
        .filter(text => text.toLowerCase() !== stringToSkip);
        //console.log("All options array",allOptionsArray);
        const sortedArray = [...allOptionsArray].sort((a, b) => a.localeCompare(b, undefined, {numeric:true, sensitivity:'base'}));
        //console.log("sorted array",sorted);
        expect(allOptionsArray).toEqual(sortedArray);
    });
  };

  // Can be used on input fields, textarea, or select elements
  const toHaveCount = async (locator, count) =>
    await handleAssertion("toHaveCount", async () => {
      await waitPageReady(page);
      await expect(locator).toHaveCount(count);
    });

  const toHaveCountGreaterThan = async (locator, count, timeout = 5000) =>
  await handleAssertion("toHaveCountGreaterThan", async () => {
    await waitPageReady(page);
    await expect(async () => {
      const actualCount = await locator.count();
      expect(actualCount).toBeGreaterThan(count);
    }).toPass({ timeout });
  });
    
  // can be used to validate phone numbers, it only keeps numbers for matching
  const toHavePhoneValue = async (locator, expectedPhone) =>
    await handleAssertion("toHavePhoneValue", async () => {
      await waitPageReady(page);
      const actual = await locator.inputValue();

      const normalize = value => value.replace(/\D/g, '');

      expect(normalize(actual)).toBe(normalize(expectedPhone));
  });

  const toHavePhoneValueinCell = async (locator, expectedPhone) =>
    await handleAssertion("toHavePhoneValueinCell", async () => {
      await waitPageReady(page);
      const actual = await locator.textContent();

      const normalize = value => value.replace(/\D/g, '');

      expect(normalize(actual)).toBe(normalize(expectedPhone));
  });

  const toHaveVerticalScroll = async (locator) =>
    await handleAssertion("toHaveVerticalScroll", async () => {
      await waitPageReady(page);
      await locator.waitFor({ state: "visible", timeout: 60_000 });
      await locator.page().waitForTimeout(500);
      const hasScroll = await locator.evaluate((root) => {
        const nodes = [root, ...root.querySelectorAll("*")];
        return nodes.some((node) => {
          if (!(node instanceof HTMLElement)) return false;
          const st = window.getComputedStyle(node);
          if (st.display === "none" || st.visibility === "hidden") return false;
          const oy = st.overflowY;
          const scrollableStyle =
            oy === "auto" || oy === "scroll" || oy === "overlay";
          const sh = Math.ceil(node.scrollHeight);
          const ch = Math.floor(node.clientHeight);
          if (sh <= ch + 1) return false;
          if (scrollableStyle) return true;
          // Some modals use overflow-y: visible on a wrapper but a child has max-height + auto scroll
          return sh > ch + 2;
        });
      });

      expect(hasScroll).toBe(true);
  });

  const toContainText = async (locator, expectedText, timeout = 10000) => {
    await handleAssertion('toContainText', async () => {

      await locator.waitFor({ state: 'visible', timeout });

      const startTime = Date.now();
      let actualText = '';

      while (Date.now() - startTime < timeout) {
        actualText = (await locator.textContent())?.trim() || '';

        if (actualText.includes(expectedText)) {
          return; // ✅ success
        }

        await locator.page().waitForTimeout(300); // retry interval
      }

      throw new Error(
        `Expected text to contain "${expectedText}" but found "${actualText}"`
      );
    });
  };

  const assertQueryResults = async (results, expectedCount) => {
    await handleAssertion("assertQueryResults", async () => {
      await expect(results.affectedRows).toBe(expectedCount);
      console.log(`${results.affectedRows} rows updated successfully`);
    });
  };
  /* ==================== SOFT ASSERTIONS (NO TRY/CATCH) ==================== */

  const softIsVisible = async (locator) => {
    await handleAssertion("softIsVisible", async () => {
      await expect.soft(locator).toBeVisible();
    });
  };

  const softIsHidden = async (locator) => {
    await handleAssertion("softIsHidden", async () => {
      await expect.soft(locator).toBeHidden();
    });
  };

  const softHasText = async (locator, text) => {
    await handleAssertion("softHasText", async () => {
      await expect.soft(locator).toHaveText(text);
    });
  };

  const softContainsText = async (locator, text) => {
    await handleAssertion("softContainsText", async () => {
      await expect.soft(locator).toContainText(text);
    });
  };

  const softIsEnabled = async (locator) => {
    await handleAssertion("softIsEnabled", async () => {
      await expect.soft(locator).toBeEnabled();
    });
  };

  const softIsDisabled = async (locator) => {
    await handleAssertion("softIsDisabled", async () => {
      await expect.soft(locator).toBeDisabled();
    });
  };

  const softIsChecked = async (locator) => {
    await handleAssertion("softIsChecked", async () => {
      await expect.soft(locator).toBeChecked();
    });
  };

  const softEquals = async (actual, expected) => {
    await handleAssertion("softEquals", async () => {
      await expect.soft(actual).toBe(expected);
    });
  };

  const softNotEquals = async (actual, expected) => {
    await handleAssertion("softNotEquals", async () => {
      await expect.soft(actual).not.toBe(expected);
    });
  };
  const expectGridSorted = async (
    cellLocator,
    direction = "ascending",       // ascending | descending
    dataType = "string",           // string | number | date
    ignoreCase = true
    ) => {
        await handleAssertion("expectGridSorted", async () => {

            await expect.poll(async () => {
                return await cellLocator.count();
            }).toBeGreaterThan(0);

            let values = await cellLocator.allTextContents();

            values = values
                .map(v => v.trim())
                .filter(v => v !== "");

            const normalized = values.map(value => {

                switch (dataType.toLowerCase()) {

                    case "number":
                        return Number(value.replace(/,/g, ""));

                    case "date":
                        return new Date(value).getTime();

                    default:
                        return ignoreCase
                            ? value.toLowerCase()
                            : value;
                }
            });

            const expected = [...normalized].sort((a, b) => {

                if (a < b) return direction === "ascending" ? -1 : 1;
                if (a > b) return direction === "ascending" ? 1 : -1;
                return 0;

            });

            expect(normalized).toEqual(expected);

        });
    };
  /* ==================== EXPORT ==================== */

  return {
    hard: {
      toHaveAttribute,
      toNotHaveAttribute,
      toMatch,
      toHaveCountGreaterThan,
      toBeChecked,
      notToBeEmpty,
      toBeRequired,
      toCheckURL,
      isVisible,
      isVisibleEither,
      isHidden,
      hasText,
      containsText,
      toHaveValue,
      toHaveText,
      toContainText,
      isEnabled,
      isDisabled,
      isChecked,
      isNotChecked,
      equals,
      notEquals,
      toBeGreaterThanOrEqual,
      validateDropdownOptions,
      validateDropdownSorting,
      toHaveCount,
      toHavePhoneValue,
      toHavePhoneValueinCell,
      toHaveVerticalScroll,
      assertQueryResults,
      expectGridSorted
    },

    soft: {
      isVisible: softIsVisible,
      isHidden: softIsHidden,
      hasText: softHasText,
      containsText: softContainsText,
      isEnabled: softIsEnabled,
      isDisabled: softIsDisabled,
      isChecked: softIsChecked,
      equals: softEquals,
      notEquals: softNotEquals,
    },
  };
};
