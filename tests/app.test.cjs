const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const appSource = fs.readFileSync(
  path.join(__dirname, "..", "script.js"),
  "utf8",
);
const htmlSource = fs.readFileSync(
  path.join(__dirname, "..", "index.html"),
  "utf8",
);
const cssSource = fs.readFileSync(
  path.join(__dirname, "..", "styles.css"),
  "utf8",
);

const collectText = (element) =>
  `${element.textContent}${element.children.map(collectText).join("")}`;

const collectTagNames = (element) => [
  element.tagName,
  ...element.children.flatMap(collectTagNames),
];

class FakeElement {
  constructor(tagName = "div") {
    this.tagName = tagName;
    this.children = [];
    this.attributes = {};
    this.listeners = {};
    this.className = "";
    this.textContent = "";
    this.value = "";
    this.disabled = false;
    this.hidden = false;
    this.classList = {
      toggle: (name, force) => {
        const names = new Set(this.className.split(/\s+/).filter(Boolean));
        if (force) {
          names.add(name);
        } else {
          names.delete(name);
        }
        this.className = [...names].join(" ");
      },
    };
  }

  addEventListener(name, callback) {
    this.listeners[name] = callback;
  }

  dispatch(name) {
    const event = {
      prevented: false,
      preventDefault() {
        this.prevented = true;
      },
    };
    this.listeners[name]?.(event);
    return event;
  }

  setAttribute(name, value) {
    this.attributes[name] = value;
  }

  removeAttribute(name) {
    delete this.attributes[name];
  }

  append(...elements) {
    this.children.push(...elements);
  }

  replaceChildren(...elements) {
    this.children = [...elements];
  }

  reset() {
    const elements = Object.values(this.elementsById || {});
    for (const element of elements) {
      if (element.id === "transaction-amount" || element.id === "transaction-note") {
        element.value = "";
      } else if (element.id === "transaction-type") {
        element.value = "Expense";
      }
    }
  }

  get innerHTML() {
    return this.children.map((child) => child.innerHTML || child.textContent).join("");
  }
}

const createStorage = (seed = {}, options = {}) => {
  const values = new Map(Object.entries(seed));
  return {
    values,
    getItem(key) {
      if (options.failReads) {
        throw new Error("storage read denied");
      }
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      if (options.failWrites) {
        throw new Error("storage quota exceeded");
      }
      values.set(key, String(value));
    },
  };
};

const createApp = (storage = createStorage()) => {
  const ids = [
    "transaction-date",
    "transaction-form",
    "transaction-type",
    "transaction-amount",
    "transaction-note",
    "transaction-history",
    "empty-state",
    "balance-amount",
    "save-transaction",
    "form-error",
    "save-status",
    "load-error",
    "retry-load",
    "amount-error",
    "type-error",
    "date-error",
    "history-filter",
    "transaction-filter",
  ];
  const elements = Object.fromEntries(ids.map((id) => [id, new FakeElement()]));
  Object.entries(elements).forEach(([id, element]) => {
    element.id = id;
  });
  elements["transaction-form"].elementsById = elements;
  elements["transaction-type"].value = "Expense";
  elements["history-filter"].className = "field history-filter hide";
  elements["transaction-filter"].value = "all";

  let nextId = 1;
  const window = {
    localStorage: storage,
    crypto: {
      randomUUID: () => `test-${nextId++}`,
    },
  };
  const document = {
    getElementById: (id) => elements[id] || null,
    createElement: (tagName) => new FakeElement(tagName),
  };
  const context = vm.createContext({ window, document, console });
  vm.runInContext(
    `${appSource}\n;globalThis.__appTest = {
      parseAmountToPaise,
      formatINR,
      calculateAvailableBalance,
      getLocalDateString,
      formatTransactionDate,
      isValidTransactionDate,
      validateTransaction,
      transactionRepository,
      filterTransactions,
      TRANSACTION_FILTERS,
      TRANSACTION_TYPES,
      getActiveFilter: () => activeFilter
    };`,
    context,
    { filename: "script.js" },
  );

  return { context, elements, storage };
};

const transactionsFrom = (storage) =>
  JSON.parse(storage.values.get("transactions")).transactions;

// KAN-4 test helpers (H-3, H-5). Only FakeElement APIs that exist are used.
const hasClass = (element, name) => element.className.split(/\s+/).includes(name);

// Interleaved Money Received / Expense records (insertion order t-1 .. t-5).
const mixedTransactions = () => [
  { id: "t-1", type: "Money Received", amountInPaise: 10000, date: "2026-10-01", note: "Salary" },
  { id: "t-2", type: "Expense", amountInPaise: 2500, date: "2026-10-02", note: "Lunch" },
  { id: "t-3", type: "Money Received", amountInPaise: 500, date: "2026-10-03" },
  { id: "t-4", type: "Expense", amountInPaise: 1234, date: "2026-10-04", note: "Books" },
  { id: "t-5", type: "Expense", amountInPaise: 100, date: "2026-10-05" },
];
const seedFrom = (list) => ({
  transactions: JSON.stringify({ schemaVersion: 1, transactions: list }),
});
const mixedSeed = () => seedFrom(mixedTransactions());

// What the history shows for the mixed data set (type and formatted amount per row).
const MIXED_ROWS = [
  { type: "Money Received", amount: "₹100.00" },
  { type: "Expense", amount: "₹25.00" },
  { type: "Money Received", amount: "₹5.00" },
  { type: "Expense", amount: "₹12.34" },
  { type: "Expense", amount: "₹1.00" },
];
const INCOME_ROWS = MIXED_ROWS.filter(({ type }) => type === "Money Received");
const EXPENSE_ROWS = MIXED_ROWS.filter(({ type }) => type === "Expense");

// Rows of the rendered list: list container is children[0] of #transaction-history,
// each item has a heading <p> whose two <span>s hold the type and the amount.
const historyRows = (elements) =>
  elements["transaction-history"].children[0].children.map((item) => ({
    type: item.children[0].children[0].textContent,
    amount: item.children[0].children[1].textContent,
  }));

// FakeElement has no event.target: set the select value, then dispatch "change".
const selectFilter = (elements, value) => {
  elements["transaction-filter"].value = value;
  elements["transaction-filter"].dispatch("change");
};

// Start-tag / attribute extraction that tolerates newlines and any attribute order.
const getStartTag = (source, tagName, id) => {
  const match = new RegExp(`<${tagName}\\b[^>]*\\sid="${id}"[^>]*>`).exec(source);
  assert.ok(match, `missing <${tagName}> with id "${id}"`);
  return match[0];
};
const getAttribute = (startTag, name) => {
  const match = new RegExp(`\\s${name}="([^"]*)"`).exec(startTag);
  return match ? match[1] : null;
};

test("integration: index.html exposes every required app control and local asset", () => {
  for (const id of [
    "transaction-date",
    "transaction-form",
    "transaction-type",
    "transaction-amount",
    "transaction-note",
    "transaction-history",
    "empty-state",
    "balance-amount",
    "save-transaction",
    "form-error",
    "save-status",
    "load-error",
    "retry-load",
    "amount-error",
    "type-error",
    "date-error",
    "history-filter",
    "transaction-filter",
  ]) {
    assert.match(htmlSource, new RegExp(`\\bid="${id}"`), `missing #${id}`);
  }

  assert.match(htmlSource, /<form\b[^>]*id="transaction-form"/);
  assert.match(htmlSource, /<button\b[^>]*id="save-transaction"[^>]*type="submit"/);
  assert.match(htmlSource, /<link\b[^>]*href="styles\.css"/);
  assert.match(htmlSource, /<script\b[^>]*src="script\.js"/);
  assert.doesNotMatch(htmlSource, /id="(?:budget|expense-title|edit|delete)[^"]*"/i);
});

test("unit: amount parsing accepts positive INR cents and rejects invalid precision", () => {
  const { context } = createApp();
  const { parseAmountToPaise } = context.__appTest;

  assert.equal(parseAmountToPaise("0.01"), 1);
  assert.equal(parseAmountToPaise("12.30"), 1230);
  assert.equal(parseAmountToPaise(".5"), 50);
  for (const invalid of ["", "0", "-1", "abc", "1.234", "90071992547409.92"]) {
    assert.equal(parseAmountToPaise(invalid), null, `expected ${invalid} to reject`);
  }
});

test("unit: balance starts at INR 100 and applies integer-paise entries", () => {
  const { context } = createApp();
  const { calculateAvailableBalance, formatINR } = context.__appTest;
  const transactions = [
    { type: "Money Received", amountInPaise: 10050 },
    { type: "Expense", amountInPaise: 2525 },
  ];

  assert.equal(calculateAvailableBalance([]), 10000);
  assert.equal(
    calculateAvailableBalance([{ type: "Expense", amountInPaise: 1234 }]),
    8766,
  );
  assert.equal(
    calculateAvailableBalance([{ type: "Money Received", amountInPaise: 1234 }]),
    11234,
  );
  assert.equal(calculateAvailableBalance(transactions), 17525);
  assert.equal(
    calculateAvailableBalance([{ type: "Expense", amountInPaise: 101234 }]),
    -91234,
  );
  assert.throws(
    () =>
      calculateAvailableBalance([
        { type: "Money Received", amountInPaise: Number.MAX_SAFE_INTEGER },
      ]),
    /available balance is outside the supported range/i,
  );
  assert.equal(formatINR(0), "₹0.00");
  assert.equal(formatINR(7525), "₹75.25");
  assert.equal(formatINR(-100001), "-₹1,000.01");
});

test("unit: calendar dates validate leap days and display DD/MM/YYYY", () => {
  const { context } = createApp();
  const { formatTransactionDate, getLocalDateString, isValidTransactionDate } =
    context.__appTest;

  assert.equal(isValidTransactionDate("2024-02-29"), true);
  assert.equal(isValidTransactionDate("2023-02-29"), false);
  assert.equal(isValidTransactionDate("2026-13-01"), false);
  assert.equal(formatTransactionDate("2026-10-14"), "14/10/2026");
  assert.equal(getLocalDateString(new Date(2026, 9, 14)), "2026-10-14");
});

test("unit: validation identifies amount, type, and date errors", () => {
  const { context } = createApp();
  const { validateTransaction } = context.__appTest;
  const result = validateTransaction({
    amount: "1.234",
    type: "Credit",
    date: "2023-02-29",
  });

  assert.equal(result.isValid, false);
  assert.deepEqual(Object.keys(result.errors).sort(), ["amount", "date", "type"]);
});

test("unit: legacy migration maps whole and fractional rupees without rounding", () => {
  const storage = createStorage({
    budget: "9999",
    expenses: JSON.stringify([
      { title: "Whole", amount: 12 },
      { title: "Paise", amount: 12.34 },
    ]),
  });
  const { context } = createApp(storage);

  const migrated = context.__appTest.transactionRepository.load();
  assert.deepEqual(
    JSON.parse(JSON.stringify(migrated)).map(({ amountInPaise, type, note }) => ({
      amountInPaise,
      type,
      note,
    })),
    [
      { amountInPaise: 1200, type: "Expense", note: "Whole" },
      { amountInPaise: 1234, type: "Expense", note: "Paise" },
    ],
  );
  assert.equal(storage.values.get("budget"), "9999");
  assert.equal(storage.values.get("expenses"), JSON.stringify([
    { title: "Whole", amount: 12 },
    { title: "Paise", amount: 12.34 },
  ]));
  assert.equal(context.__appTest.transactionRepository.load().length, 2);
});

test("unit: malformed legacy input does not partially write migrated transactions", () => {
  const originalExpenses = JSON.stringify([
    { title: "Valid", amount: 10.25 },
    { title: "Invalid", amount: 0 },
  ]);
  const storage = createStorage({ budget: "450", expenses: originalExpenses });
  const { context } = createApp(storage);

  assert.throws(() => context.__appTest.transactionRepository.load(), /legacy expense 2/i);
  assert.equal(storage.values.has("transactions"), false);
  assert.equal(storage.values.get("expenses"), originalExpenses);
  assert.equal(storage.values.get("budget"), "450");
});

test("integration: empty app loads; saving transaction persists, renders, and updates balance", () => {
  const storage = createStorage();
  const { elements } = createApp(storage);

  assert.equal(elements["balance-amount"].textContent, "₹100.00");
  assert.equal(elements["balance-amount"].hidden, false);
  assert.equal(elements["empty-state"].hidden, false);
  assert.equal(elements["save-transaction"].disabled, false);

  elements["transaction-amount"].value = "12.34";
  elements["transaction-date"].value = "2026-10-14";
  elements["transaction-note"].value = "Lunch";
  const event = elements["transaction-form"].dispatch("submit");

  assert.equal(event.prevented, true);
  assert.equal(elements["save-status"].textContent, "Transaction added.");
  assert.equal(elements["balance-amount"].textContent, "₹87.66");
  assert.equal(elements["empty-state"].hidden, true);
  assert.equal(transactionsFrom(storage).length, 1);
  const history = collectText(elements["transaction-history"]);
  assert.equal(history.includes("Expense"), true);
  assert.equal(history.includes("₹12.34"), true);
  assert.equal(history.includes("14/10/2026"), true);
  assert.equal(history.includes("Lunch"), true);
});

test("integration: invalid submission shows field feedback and does not persist", () => {
  const storage = createStorage();
  const { elements } = createApp(storage);
  elements["transaction-amount"].value = "0";
  elements["transaction-date"].value = "2026-10-14";

  elements["transaction-form"].dispatch("submit");

  assert.equal(elements["amount-error"].textContent.length > 0, true);
  assert.equal(elements["transaction-amount"].attributes["aria-invalid"], "true");
  assert.equal(transactionsFrom(storage).length, 0);
});

test("integration: reload restores saved records without changing balance", () => {
  const storage = createStorage();
  let app = createApp(storage);
  app.elements["transaction-amount"].value = "100.50";
  app.elements["transaction-type"].value = "Money Received";
  app.elements["transaction-date"].value = "2026-10-14";
  app.elements["transaction-form"].dispatch("submit");

  assert.equal(app.elements["balance-amount"].textContent, "₹200.50");
  app.elements["transaction-amount"].value = "12.34";
  app.elements["transaction-type"].value = "Expense";
  app.elements["transaction-date"].value = "2026-10-14";
  app.elements["transaction-note"].value = "Lunch";
  app.elements["transaction-form"].dispatch("submit");
  assert.equal(app.elements["balance-amount"].textContent, "₹188.16");

  app = createApp(storage);
  assert.equal(app.elements["balance-amount"].textContent, "₹188.16");
  assert.equal(app.elements["empty-state"].hidden, true);
  assert.equal(transactionsFrom(storage).length, 2);
  const history = collectText(app.elements["transaction-history"]);
  assert.equal(history.includes("Money Received"), true);
  assert.equal(history.includes("₹100.50"), true);
  assert.equal(history.includes("Expense"), true);
  assert.equal(history.includes("₹12.34"), true);
  assert.equal(history.includes("14/10/2026"), true);
  assert.equal(history.includes("Lunch"), true);
});

test("integration: markup-like notes are rendered as literal text", () => {
  const storage = createStorage();
  const { elements } = createApp(storage);
  const noteValue = "<img src=x onerror=alert(1)>";

  elements["transaction-amount"].value = "1";
  elements["transaction-date"].value = "2026-10-14";
  elements["transaction-note"].value = noteValue;
  elements["transaction-form"].dispatch("submit");

  const history = elements["transaction-history"];
  assert.equal(collectText(history).includes(noteValue), true);
  assert.equal(collectTagNames(history).includes("img"), false);
});

test("integration: failed save preserves form, state, and no-success feedback", () => {
  const initialEnvelope = JSON.stringify({ schemaVersion: 1, transactions: [] });
  const storage = createStorage(
    { transactions: initialEnvelope },
    { failWrites: true },
  );
  const { elements } = createApp(storage);
  elements["transaction-amount"].value = "5.25";
  elements["transaction-date"].value = "2026-10-14";
  elements["transaction-note"].value = "Keep this";

  elements["transaction-form"].dispatch("submit");

  assert.match(elements["form-error"].textContent, /could not be saved/i);
  assert.equal(elements["save-status"].textContent, "");
  assert.equal(elements["transaction-amount"].value, "5.25");
  assert.equal(elements["transaction-note"].value, "Keep this");
  assert.equal(elements["balance-amount"].textContent, "₹100.00");
  assert.equal(storage.values.get("transactions"), initialEnvelope);
});

test("integration: corrupt storage shows an error, hides empty state, and disables submit", () => {
  const storage = createStorage({ transactions: "{bad json" });
  const { elements } = createApp(storage);

  assert.notEqual(elements["load-error"].textContent, "");
  assert.equal(elements["empty-state"].hidden, true);
  assert.equal(elements["balance-amount"].hidden, true);
  assert.equal(elements["save-transaction"].disabled, true);
  assert.equal(elements["retry-load"].className.includes("hide"), false);
});

test("integration: storage read failure is visible and retry loads after recovery", () => {
  const options = { failReads: true };
  const storage = createStorage({}, options);
  const { elements } = createApp(storage);

  assert.notEqual(elements["load-error"].textContent, "");
  assert.equal(elements["balance-amount"].hidden, true);
  assert.equal(elements["save-transaction"].disabled, true);

  options.failReads = false;
  elements["retry-load"].dispatch("click");

  assert.equal(elements["load-error"].className.includes("hide"), true);
  assert.equal(elements["balance-amount"].textContent, "₹100.00");
  assert.equal(elements["save-transaction"].disabled, false);
  assert.equal(elements["empty-state"].hidden, false);
});

test("integration: unsafe legacy value blocks migration without altering source keys", () => {
  const expenses = JSON.stringify([
    { title: "First", amount: 12.34 },
    { title: "Bad precision", amount: 2.345 },
  ]);
  const storage = createStorage({ budget: "800", expenses });
  const { elements } = createApp(storage);

  assert.notEqual(elements["load-error"].textContent, "");
  assert.equal(storage.values.has("transactions"), false);
  assert.equal(storage.values.get("expenses"), expenses);
  assert.equal(storage.values.get("budget"), "800");
});

// ---------------------------------------------------------------------------
// KAN-4 "Filter transactions by type": new tests NT-1 .. NT-16.
// Run with: node --test tests/app.test.cjs
// ---------------------------------------------------------------------------

// NT-1
test("unit: filterTransactions returns matching records in insertion order for all, income and expenses", () => {
  const { context } = createApp();
  const { filterTransactions } = context.__appTest;
  const source = mixedTransactions();
  const snapshot = JSON.stringify(source);
  const idsFor = (filterKey) =>
    JSON.parse(JSON.stringify(filterTransactions(source, filterKey))).map(({ id }) => id);
  const everyId = ["t-1", "t-2", "t-3", "t-4", "t-5"];

  assert.deepEqual(idsFor("all"), everyId);
  assert.deepEqual(idsFor("income"), ["t-1", "t-3"]);
  assert.deepEqual(idsFor("expenses"), ["t-2", "t-4", "t-5"]);
  for (const unknownKey of ["bogus", "constructor", "__proto__", "", undefined]) {
    assert.deepEqual(idsFor(unknownKey), everyId, `unknown key ${String(unknownKey)}`);
  }
  assert.equal(JSON.stringify(source), snapshot, "input must not be mutated");
  assert.notEqual(filterTransactions(source, "all"), source, "must return a new array");
  assert.equal(JSON.parse(JSON.stringify(filterTransactions([], "income"))).length, 0);
});

// NT-2 (kept together with the H-2 harness lines in createApp)
test("static: index.html filter markup has label, three options, autocomplete off and hidden wrapper classes", () => {
  const { context } = createApp();
  const filterKeys = JSON.parse(JSON.stringify(context.__appTest.TRANSACTION_FILTERS)).map(
    ({ key }) => key,
  );

  // The wrapper must carry the same three class tokens as the fake wrapper in createApp (H-2).
  // The fake's initial state is observable after a load that fails at startup: showElement(false)
  // only adds "hide" (idempotent), so className/value still show what createApp set (H-2).
  const failedApp = createApp(createStorage({}, { failReads: true }));
  const wrapperTag = getStartTag(htmlSource, "div", "history-filter");
  const wrapperClass = getAttribute(wrapperTag, "class");
  assert.notEqual(wrapperClass, null, "wrapper has no class attribute");
  assert.deepEqual(wrapperClass.split(/\s+/).sort(), ["field", "hide", "history-filter"]);
  assert.deepEqual(
    failedApp.elements["history-filter"].className.split(/\s+/).sort(),
    wrapperClass.split(/\s+/).sort(),
    "fake wrapper className (H-2) must mirror the markup class tokens",
  );
  assert.equal(failedApp.elements["transaction-filter"].value, "all");

  const selectTag = getStartTag(htmlSource, "select", "transaction-filter");
  assert.equal(getAttribute(selectTag, "autocomplete"), "off");

  const selectStart = htmlSource.indexOf(selectTag);
  const selectEnd = htmlSource.indexOf("</select>", selectStart);
  assert.ok(selectStart >= 0 && selectEnd > selectStart, "select element not found");
  const selectHtml = htmlSource.slice(selectStart + selectTag.length, selectEnd);
  const options = [...selectHtml.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/g)].map(
    ([, attributes, label]) => ({
      value: getAttribute(attributes, "value"),
      label: label.trim(),
      selected: /(?:^|\s)selected(?:\s|=|$)/.test(attributes),
    }),
  );
  assert.deepEqual(options, [
    { value: "all", label: "All", selected: true },
    { value: "income", label: "Income", selected: false },
    { value: "expenses", label: "Expenses", selected: false },
  ]);
  assert.deepEqual(
    options.map(({ value }) => value),
    filterKeys,
    "option values must equal the TRANSACTION_FILTERS keys",
  );
  // The default selection in the markup is the same value createApp gives the fake select (H-2).
  assert.equal(options.find(({ selected }) => selected).value, "all");

  assert.match(
    htmlSource,
    /<label\b[^>]*\sfor="transaction-filter"[^>]*>\s*Filter by type\s*<\/label>/,
  );

  const indexOfId = (id) => {
    const match = new RegExp(`\\sid="${id}"`).exec(htmlSource);
    assert.ok(match, `missing #${id}`);
    return match.index;
  };
  const headingAt = indexOfId("history-heading");
  const wrapperAt = indexOfId("history-filter");
  const selectAt = indexOfId("transaction-filter");
  const historyAt = indexOfId("transaction-history");
  const labelAt = htmlSource.search(/<label\b[^>]*\sfor="transaction-filter"/);
  assert.ok(headingAt < wrapperAt, "wrapper must come after #history-heading");
  assert.ok(wrapperAt < labelAt && labelAt < selectAt, "label and select must sit inside the wrapper");
  assert.ok(selectAt < historyAt, "wrapper must come before #transaction-history");
  assert.ok(
    htmlSource.indexOf("</div>", wrapperAt) > htmlSource.indexOf("</select>", selectAt),
    "wrapper must close after the select",
  );
  const formEnd = htmlSource.indexOf("</form>");
  assert.ok(formEnd > 0 && wrapperAt > formEnd, "wrapper must be outside #transaction-form");
});

// NT-3
test("integration: filtering after a load with mixed data shows only matches and All restores everything", () => {
  const storage = createStorage(mixedSeed());
  const { elements } = createApp(storage);
  const envelopeBefore = storage.values.get("transactions");

  assert.deepEqual(historyRows(elements), MIXED_ROWS);

  selectFilter(elements, "income");
  assert.deepEqual(historyRows(elements), INCOME_ROWS);

  selectFilter(elements, "expenses");
  assert.deepEqual(historyRows(elements), EXPENSE_ROWS);

  selectFilter(elements, "all");
  assert.deepEqual(historyRows(elements), MIXED_ROWS);

  assert.equal(storage.values.get("transactions"), envelopeBefore);
});

// NT-4
test("integration: balance is identical under all, income and expenses filters", () => {
  const expectStableBalance = (seed) => {
    const { elements } = createApp(createStorage(seed));
    const balance = elements["balance-amount"];
    const before = { text: balance.textContent, hidden: balance.hidden };
    assert.equal(before.hidden, false);
    for (const key of ["income", "expenses", "all", "income"]) {
      selectFilter(elements, key);
      assert.deepEqual({ text: balance.textContent, hidden: balance.hidden }, before, key);
    }
    return before;
  };

  const mixed = expectStableBalance(mixedSeed());
  assert.equal(mixed.text, "₹166.66");
  // Income view of an expenses-only data set is filtered-empty; the balance must still not change.
  expectStableBalance(seedFrom(mixedTransactions().filter(({ type }) => type === "Expense")));
});

// NT-5
test("integration: adding while Income is selected keeps the filter and updates the balance", () => {
  const storage = createStorage(mixedSeed());
  const { context, elements } = createApp(storage);
  const { getActiveFilter } = context.__appTest;
  selectFilter(elements, "income");
  assert.deepEqual(historyRows(elements), INCOME_ROWS);

  elements["transaction-amount"].value = "7.50";
  elements["transaction-type"].value = "Expense";
  elements["transaction-date"].value = "2026-10-14";
  elements["transaction-note"].value = "Snack";
  elements["transaction-form"].dispatch("submit");

  assert.equal(getActiveFilter(), "income");
  assert.equal(elements["transaction-filter"].value, "income");
  assert.equal(elements["save-status"].textContent, "Transaction added.");
  assert.deepEqual(historyRows(elements), INCOME_ROWS, "added Expense must not be rendered");
  assert.equal(elements["balance-amount"].textContent, "₹159.16");
  assert.equal(transactionsFrom(storage).length, 6);
  assert.equal(transactionsFrom(storage)[5].type, "Expense");

  elements["transaction-amount"].value = "20";
  elements["transaction-type"].value = "Money Received";
  elements["transaction-date"].value = "2026-10-14";
  elements["transaction-note"].value = "Gift";
  elements["transaction-form"].dispatch("submit");

  assert.equal(getActiveFilter(), "income");
  assert.equal(elements["save-status"].textContent, "Transaction added.");
  assert.deepEqual(historyRows(elements), [
    ...INCOME_ROWS,
    { type: "Money Received", amount: "₹20.00" },
  ]);
  assert.equal(elements["balance-amount"].textContent, "₹179.16");
  assert.equal(transactionsFrom(storage).length, 7);
});

// NT-6
test("integration: filtered-empty messages replace the list and hide the no-transactions state", () => {
  const expectFilteredEmpty = (elements, message) => {
    const history = elements["transaction-history"];
    assert.equal(history.children.length, 1);
    assert.equal(collectText(history), message);
    assert.equal(collectTagNames(history).includes("article"), false, "no rows expected");
    assert.equal(elements["empty-state"].hidden, true);
  };

  let app = createApp(
    createStorage(seedFrom(mixedTransactions().filter(({ type }) => type === "Expense"))),
  );
  selectFilter(app.elements, "income");
  expectFilteredEmpty(app.elements, "No Income transactions found.");

  app = createApp(
    createStorage(seedFrom(mixedTransactions().filter(({ type }) => type === "Money Received"))),
  );
  selectFilter(app.elements, "expenses");
  expectFilteredEmpty(app.elements, "No Expenses transactions found.");

  app = createApp(createStorage(seedFrom([])));
  selectFilter(app.elements, "income");
  expectFilteredEmpty(app.elements, "No Income transactions found.");
  selectFilter(app.elements, "expenses");
  expectFilteredEmpty(app.elements, "No Expenses transactions found.");
});

// NT-7
test("integration: zero stored records with All shows the no-transactions state, not a filter message", () => {
  const { context, elements } = createApp(createStorage(seedFrom([])));
  const history = elements["transaction-history"];

  assert.equal(context.__appTest.getActiveFilter(), "all");
  assert.equal(elements["empty-state"].hidden, false);
  assert.equal(collectText(history), "");
  assert.equal(collectTagNames(history).includes("p"), false);

  selectFilter(elements, "income");
  assert.equal(elements["empty-state"].hidden, true);
  assert.equal(collectText(history), "No Income transactions found.");

  selectFilter(elements, "all");
  assert.equal(elements["empty-state"].hidden, false);
  assert.equal(collectText(history), "");
  assert.equal(collectTagNames(history).includes("p"), false);
});

// NT-8
test("integration: filtered-empty message is a text-only paragraph inside the live region", () => {
  const { elements } = createApp(
    createStorage(seedFrom(mixedTransactions().filter(({ type }) => type === "Expense"))),
  );
  selectFilter(elements, "income");

  const history = elements["transaction-history"];
  assert.equal(history.children.length, 1);
  const message = history.children[0];
  assert.equal(message.tagName, "p");
  assert.equal(message.textContent, "No Income transactions found.");
  assert.equal(message.children.length, 0);
  assert.equal(hasClass(message, "filter-empty"), true);

  // #transaction-history is the aria-live region in the markup, so the message is announced.
  const historyTag = getStartTag(htmlSource, "div", "transaction-history");
  assert.equal(getAttribute(historyTag, "aria-live"), "polite");
});

// NT-9
test("integration: filter control is hidden on load failure and shown again at All after retry", () => {
  const options = { failReads: false };
  const storage = createStorage(mixedSeed(), options);
  const { context, elements } = createApp(storage);
  const { getActiveFilter } = context.__appTest;
  const wrapper = elements["history-filter"];

  // Non-trivial: the fake wrapper starts with "hide" (H-2), so this needs a real show.
  assert.equal(hasClass(wrapper, "hide"), false);
  selectFilter(elements, "income");
  assert.deepEqual(historyRows(elements), INCOME_ROWS);

  options.failReads = true;
  elements["retry-load"].dispatch("click");

  assert.equal(hasClass(wrapper, "hide"), true);
  assert.notEqual(elements["load-error"].textContent, "");
  assert.equal(elements["balance-amount"].hidden, true);

  options.failReads = false;
  elements["retry-load"].dispatch("click");

  assert.equal(hasClass(wrapper, "hide"), false);
  assert.equal(elements["transaction-filter"].value, "all");
  assert.equal(getActiveFilter(), "all");
  assert.deepEqual(historyRows(elements), MIXED_ROWS);
  assert.equal(elements["balance-amount"].hidden, false);
});

// NT-10
test("integration: filter is not persisted and filter changes never write to storage", () => {
  const storage = createStorage(mixedSeed());
  let app = createApp(storage);
  selectFilter(app.elements, "expenses");
  const envelopeBefore = storage.values.get("transactions");

  app = createApp(storage);
  const { elements, context } = app;
  assert.equal(elements["transaction-filter"].value, "all");
  assert.equal(context.__appTest.getActiveFilter(), "all");
  assert.deepEqual(historyRows(elements), MIXED_ROWS);

  const originalSetItem = storage.setItem;
  let setItemCalls = 0;
  storage.setItem = (...args) => {
    setItemCalls += 1;
    return originalSetItem.apply(storage, args);
  };
  try {
    for (const key of ["income", "expenses", "bogus", "all"]) {
      selectFilter(elements, key);
    }
  } finally {
    storage.setItem = originalSetItem;
  }

  assert.equal(setItemCalls, 0);
  assert.equal(storage.values.get("transactions"), envelopeBefore);
  assert.deepEqual([...storage.values.keys()], ["transactions"]);
});

// NT-11
test("integration: unrecognised select values normalise to All", () => {
  const { context, elements } = createApp(createStorage(mixedSeed()));
  const { getActiveFilter } = context.__appTest;

  for (const [valid, unrecognised] of [
    ["income", "bogus"],
    ["expenses", "__proto__"],
    ["income", "constructor"],
    ["expenses", ""],
  ]) {
    selectFilter(elements, valid);
    assert.equal(getActiveFilter(), valid);
    assert.notDeepEqual(historyRows(elements), MIXED_ROWS, "filtered view must differ from All");

    selectFilter(elements, unrecognised);
    assert.equal(elements["transaction-filter"].value, "all", `value ${JSON.stringify(unrecognised)}`);
    assert.equal(getActiveFilter(), "all");
    assert.deepEqual(historyRows(elements), MIXED_ROWS);
  }
});

// NT-12
test("integration: filter control is visible after loading zero stored records", () => {
  for (const seed of [seedFrom([]), {}]) {
    const { context, elements } = createApp(createStorage(seed));

    // Non-trivial: the fake wrapper starts with "hide" (H-2).
    assert.equal(hasClass(elements["history-filter"], "hide"), false);
    assert.equal(elements["transaction-filter"].value, "all");
    assert.equal(context.__appTest.getActiveFilter(), "all");
    assert.equal(elements["empty-state"].hidden, false);
  }
});

// NT-13
test("integration: filter change while the repository is not ready is ignored and resyncs the select", () => {
  const options = { failReads: false };
  const storage = createStorage(mixedSeed(), options);
  const { context, elements } = createApp(storage);
  const { getActiveFilter } = context.__appTest;
  const wrapper = elements["history-filter"];

  selectFilter(elements, "income");
  assert.equal(getActiveFilter(), "income");
  const activeBeforeFailure = getActiveFilter();

  options.failReads = true;
  elements["retry-load"].dispatch("click");

  assert.equal(elements["transaction-history"].children.length, 0);
  assert.equal(elements["empty-state"].hidden, true);
  assert.equal(elements["balance-amount"].hidden, true);
  assert.equal(hasClass(wrapper, "hide"), true);
  // A failed load must not reset the filter (only a successful load does).
  assert.equal(getActiveFilter(), activeBeforeFailure);

  const before = getActiveFilter();
  const envelopeBefore = storage.values.get("transactions");
  selectFilter(elements, "expenses");

  assert.equal(getActiveFilter(), before);
  assert.equal(elements["transaction-filter"].value, before);
  assert.equal(elements["transaction-history"].children.length, 0);
  assert.equal(elements["empty-state"].hidden, true);
  assert.equal(hasClass(wrapper, "hide"), true);
  assert.equal(storage.values.get("transactions"), envelopeBefore);
});

// NT-14
test("unit: every typed filter maps to a known transaction type", () => {
  const { context } = createApp();
  const filters = JSON.parse(JSON.stringify(context.__appTest.TRANSACTION_FILTERS));
  const types = JSON.parse(JSON.stringify(context.__appTest.TRANSACTION_TYPES));
  const typedFilters = filters.filter(({ type }) => type !== null);

  assert.ok(typedFilters.length > 0, "at least one filter must have a type");
  for (const { key, type } of typedFilters) {
    assert.ok(types.includes(type), `filter ${key} has unknown type ${type}`);
  }
});

// NT-15
test("integration: filter change during a load is ignored and the load then resets to All", () => {
  const storage = createStorage(mixedSeed());
  const { context, elements } = createApp(storage);
  const { getActiveFilter } = context.__appTest;
  const history = elements["transaction-history"];

  selectFilter(elements, "expenses");
  assert.equal(getActiveFilter(), "expenses");
  const listBefore = history.children[0];

  // Recording-only stub: it must contain no assertion. transactionRepository.load() wraps
  // getItem in try/catch, so a throw here would surface as a load failure, not a test failure.
  const originalGetItem = storage.getItem;
  let getItemCalls = 0;
  let observation = null;
  storage.getItem = function recordingGetItem(...args) {
    getItemCalls += 1;
    if (getItemCalls === 1) {
      const recorded = { thrown: null };
      try {
        elements["transaction-filter"].value = "income";
        elements["transaction-filter"].dispatch("change");
      } catch (error) {
        recorded.thrown = error;
      }
      recorded.selectValue = elements["transaction-filter"].value;
      recorded.active = getActiveFilter();
      recorded.sameList = history.children[0] === listBefore;
      observation = recorded;
    }
    return originalGetItem.apply(storage, args);
  };
  try {
    elements["retry-load"].dispatch("click");
  } finally {
    storage.getItem = originalGetItem;
  }

  assert.notEqual(observation, null, "the getItem stub must have fired during the load");
  assert.equal(observation.thrown, null);
  assert.equal(observation.selectValue, "expenses");
  assert.equal(observation.active, "expenses");
  assert.equal(observation.sameList, true);

  assert.equal(getActiveFilter(), "all");
  assert.equal(elements["transaction-filter"].value, "all");
  assert.deepEqual(historyRows(elements), MIXED_ROWS);
});

// NT-16
test("static: styles.css places history-filter and filter-empty rules before .hide without display", () => {
  const css = cssSource.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => ({
    selectors: match[1].split(",").map((selector) => selector.trim()).filter(Boolean),
    body: match[2],
    index: match.index,
  }));
  const names = (token) => (rule) =>
    rule.selectors.some((selector) => new RegExp(`[.#]${token}(?![\\w-])`, "i").test(selector));

  const hideRules = rules.filter((rule) => rule.selectors.includes(".hide"));
  assert.equal(hideRules.length, 1, "exactly one .hide rule expected");
  assert.match(hideRules[0].body, /(^|;)\s*display\s*:\s*none\b/i);

  const historyFilterRules = rules.filter(names("history-filter"));
  const filterEmptyRules = rules.filter(names("filter-empty"));
  assert.ok(historyFilterRules.length > 0, "no rule names history-filter");
  assert.ok(filterEmptyRules.length > 0, "no rule names filter-empty");

  for (const rule of [...historyFilterRules, ...filterEmptyRules]) {
    assert.ok(
      rule.index < hideRules[0].index,
      `rule "${rule.selectors.join(", ")}" must come before .hide at top level`,
    );
  }
  for (const rule of historyFilterRules) {
    assert.doesNotMatch(
      rule.body,
      /(^|;)\s*display\s*:/i,
      `rule "${rule.selectors.join(", ")}" must not declare display`,
    );
  }
});
