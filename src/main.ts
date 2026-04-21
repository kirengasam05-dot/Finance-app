type AuthMode = "login" | "signup";
type TransactionType = "income" | "expense";
type BudgetCategory =
  | "General"
  | "Food"
  | "Transport"
  | "Bills"
  | "Shopping"
  | "Entertainment"
  | "Education"
  | "Health";
type BillStatus = "paid" | "upcoming" | "due-soon";

interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  password: string;
}

interface Transaction {
  id: string;
  name: string;
  amount: number;
  type: TransactionType;
  category: BudgetCategory;
  date: string;
}

interface Budget {
  id: string;
  category: BudgetCategory;
  limit: number;
}

interface Pot {
  id: string;
  name: string;
  target: number;
  saved: number;
  color: string;
}

interface RecurringBill {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  status: BillStatus;
}

interface FinanceData {
  transactions: Transaction[];
  budgets: Budget[];
  pots: Pot[];
  bills: RecurringBill[];
}

interface BalanceSummary {
  income: number;
  expenses: number;
  balance: number;
}

const USERS_STORAGE_KEY = "finance_users";
const SESSION_STORAGE_KEY = "finance_current_user";
const FINANCE_DATA_STORAGE_KEY = "finance_data";
const SIDEBAR_STORAGE_KEY = "finance_sidebar_minimized";

const categories: BudgetCategory[] = [
  "General",
  "Food",
  "Transport",
  "Bills",
  "Shopping",
  "Entertainment",
  "Education",
  "Health"
];

const authPage = document.querySelector("#auth-page") as HTMLElement;
const dashboardPage = document.querySelector("#dashboard-page") as HTMLElement;
const authForm = document.querySelector("#auth-form") as HTMLFormElement;
const authTitle = document.querySelector("#auth-title") as HTMLHeadingElement;
const fullNameGroup = document.querySelector("#full-name-group") as HTMLDivElement;
const fullNameInput = document.querySelector("#full-name") as HTMLInputElement;
const emailInput = document.querySelector("#email") as HTMLInputElement;
const passwordInput = document.querySelector("#password") as HTMLInputElement;
const togglePasswordBtn = document.querySelector("#toggle-password") as HTMLButtonElement;
const authSubmitBtn = document.querySelector("#auth-submit-btn") as HTMLButtonElement;
const authMessage = document.querySelector("#auth-message") as HTMLParagraphElement;
const toggleAuthModeBtn = document.querySelector("#toggle-auth-mode") as HTMLButtonElement;
const switchText = document.querySelector("#switch-text") as HTMLSpanElement;
const pageTitle = document.querySelector("#page-title") as HTMLHeadingElement;
const welcomeText = document.querySelector("#welcome-text") as HTMLParagraphElement;
const navLinks = Array.from(document.querySelectorAll(".nav-link[data-view]")) as HTMLButtonElement[];
const views = Array.from(document.querySelectorAll(".view")) as HTMLElement[];
const sidebar = document.querySelector("#sidebar") as HTMLElement;
const sidebarToggle = document.querySelector("#sidebar-toggle") as HTMLButtonElement;
const logoutBtn = document.querySelector("#logout-btn") as HTMLButtonElement;
const seeMoreButtons = Array.from(document.querySelectorAll(".see-more-btn[data-view]")) as HTMLButtonElement[];

const transactionForm = document.querySelector("#transaction-form") as HTMLFormElement;
const transactionNameInput = document.querySelector("#transaction-name") as HTMLInputElement;
const transactionAmountInput = document.querySelector("#transaction-amount") as HTMLInputElement;
const transactionTypeInput = document.querySelector("#transaction-type") as HTMLSelectElement;
const transactionCategoryInput = document.querySelector("#transaction-category") as HTMLSelectElement;
const transactionDateInput = document.querySelector("#transaction-date") as HTMLInputElement;
const searchTransactionInput = document.querySelector("#search-transaction") as HTMLInputElement;
const filterCategoryInput = document.querySelector("#filter-category") as HTMLSelectElement;
const sortTransactionsInput = document.querySelector("#sort-transactions") as HTMLSelectElement;
const transactionsBody = document.querySelector("#transactions-body") as HTMLTableSectionElement;

const budgetForm = document.querySelector("#budget-form") as HTMLFormElement;
const budgetCategoryInput = document.querySelector("#budget-category") as HTMLSelectElement;
const budgetLimitInput = document.querySelector("#budget-limit") as HTMLInputElement;
const budgetsList = document.querySelector("#budgets-list") as HTMLDivElement;

const potForm = document.querySelector("#pot-form") as HTMLFormElement;
const potNameInput = document.querySelector("#pot-name") as HTMLInputElement;
const potTargetInput = document.querySelector("#pot-target") as HTMLInputElement;
const potColorInput = document.querySelector("#pot-color") as HTMLInputElement;
const potsList = document.querySelector("#pots-list") as HTMLDivElement;

const billForm = document.querySelector("#bill-form") as HTMLFormElement;
const billTitleInput = document.querySelector("#bill-title") as HTMLInputElement;
const billAmountInput = document.querySelector("#bill-amount") as HTMLInputElement;
const billDateInput = document.querySelector("#bill-date") as HTMLInputElement;
const billStatusInput = document.querySelector("#bill-status") as HTMLSelectElement;
const billsList = document.querySelector("#bills-list") as HTMLDivElement;

const currentBalanceElement = document.querySelector("#current-balance") as HTMLParagraphElement;
const incomeTotalElement = document.querySelector("#income-total") as HTMLParagraphElement;
const expenseTotalElement = document.querySelector("#expense-total") as HTMLParagraphElement;
const overviewPots = document.querySelector("#overview-pots") as HTMLDivElement;
const overviewBudgets = document.querySelector("#overview-budgets") as HTMLDivElement;
const overviewTransactions = document.querySelector("#overview-transactions") as HTMLDivElement;
const overviewBills = document.querySelector("#overview-bills") as HTMLDivElement;

let authMode: AuthMode = "login";
let financeData: FinanceData = getFinanceData();

function populateCategoryOptions(): void {
  const allOption = '<option value="All">All</option>';
  const categoryOptions = categories
    .map((category) => `<option value="${category}">${category}</option>`)
    .join("");

  transactionCategoryInput.innerHTML = categoryOptions;
  budgetCategoryInput.innerHTML = categoryOptions;
  filterCategoryInput.innerHTML = allOption + categoryOptions;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(amount);
}

function getUsers(): UserAccount[] {
  const raw = localStorage.getItem(USERS_STORAGE_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw) as UserAccount[];
  } catch {
    return [];
  }
}

function saveUsers(users: UserAccount[]): void {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function getCurrentUser(): UserAccount | null {
  const raw = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as UserAccount;
  } catch {
    return null;
  }
}

function saveCurrentUser(user: UserAccount): void {
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
}

function logoutCurrentUser(): void {
  localStorage.removeItem(SESSION_STORAGE_KEY);
}

function getDefaultFinanceData(): FinanceData {
  return {
    transactions: [
      {
        id: crypto.randomUUID(),
        name: "Salary",
        amount: 1800,
        type: "income",
        category: "General",
        date: new Date().toISOString().split("T")[0]
      },
      {
        id: crypto.randomUUID(),
        name: "Groceries",
        amount: 120,
        type: "expense",
        category: "Food",
        date: new Date().toISOString().split("T")[0]
      }
    ],
    budgets: [
      { id: crypto.randomUUID(), category: "Food", limit: 300 },
      { id: crypto.randomUUID(), category: "Transport", limit: 180 }
    ],
    pots: [
      { id: crypto.randomUUID(), name: "Travel", target: 1000, saved: 350, color: "#277C78" }
    ],
    bills: [
      {
        id: crypto.randomUUID(),
        title: "Internet",
        amount: 40,
        dueDate: new Date().toISOString().split("T")[0],
        status: "upcoming"
      }
    ]
  };
}

function getFinanceData(): FinanceData {
  const raw = localStorage.getItem(FINANCE_DATA_STORAGE_KEY);
  if (!raw) {
    return getDefaultFinanceData();
  }

  try {
    return JSON.parse(raw) as FinanceData;
  } catch {
    return getDefaultFinanceData();
  }
}

function saveFinanceData(): void {
  localStorage.setItem(FINANCE_DATA_STORAGE_KEY, JSON.stringify(financeData));
}

function setAuthMessage(message: string, isError: boolean): void {
  authMessage.textContent = message;
  authMessage.style.color = isError ? "#c94736" : "#277c78";
}

function updateAuthView(): void {
  const isLogin = authMode === "login";
  authTitle.textContent = isLogin ? "Login" : "Sign Up";
  authSubmitBtn.textContent = isLogin ? "Login" : "Create Account";
  switchText.textContent = isLogin ? "Need to create an account?" : "Already have an account?";
  toggleAuthModeBtn.textContent = isLogin ? "Sign Up" : "Login";
  fullNameGroup.classList.toggle("hidden", isLogin);
  fullNameInput.required = !isLogin;
  authForm.reset();
  setAuthMessage("", false);
}

function showDashboard(): void {
  authPage.classList.add("hidden");
  dashboardPage.classList.remove("hidden");
  const currentUser = getCurrentUser();
  welcomeText.textContent = currentUser ? `Welcome back, ${currentUser.fullName}` : "Welcome back";
  renderAll();
}

function showLoginPage(): void {
  dashboardPage.classList.add("hidden");
  authPage.classList.remove("hidden");
}

function handleSignup(fullName: string, email: string, password: string): boolean {
  const users = getUsers();
  const emailExists = users.some((user) => user.email.toLowerCase() === email.toLowerCase());

  if (emailExists) {
    setAuthMessage("This email already has an account.", true);
    return false;
  }

  const newUser: UserAccount = {
    id: crypto.randomUUID(),
    fullName,
    email,
    password
  };

  users.push(newUser);
  saveUsers(users);
  saveCurrentUser(newUser);
  setAuthMessage("Account created successfully.", false);
  return true;
}

function handleLogin(email: string, password: string): boolean {
  const users = getUsers();
  const matchedUser = users.find(
    (user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password
  );

  if (!matchedUser) {
    setAuthMessage("Invalid email or password.", true);
    return false;
  }

  saveCurrentUser(matchedUser);
  setAuthMessage("Login successful.", false);
  return true;
}

function calculateSummary(transactions: Transaction[]): BalanceSummary {
  let income = 0;
  let expenses = 0;

  for (const transaction of transactions) {
    if (transaction.type === "income") {
      income += transaction.amount;
    } else {
      expenses += transaction.amount;
    }
  }

  return {
    income,
    expenses,
    balance: income - expenses
  };
}

function getSpentForCategory(category: BudgetCategory): number {
  return financeData.transactions
    .filter((transaction) => transaction.type === "expense" && transaction.category === category)
    .reduce((total, transaction) => total + transaction.amount, 0);
}

function sortTransactions(transactions: Transaction[], sortValue: string): Transaction[] {
  const copied = [...transactions];

  switch (sortValue) {
    case "oldest":
      return copied.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    case "highest":
      return copied.sort((a, b) => b.amount - a.amount);
    case "lowest":
      return copied.sort((a, b) => a.amount - b.amount);
    case "latest":
    default:
      return copied.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
}

function getFilteredTransactions(): Transaction[] {
  const searchValue = searchTransactionInput.value.trim().toLowerCase();
  const categoryValue = filterCategoryInput.value;
  const filtered = financeData.transactions.filter((transaction) => {
    const matchSearch = transaction.name.toLowerCase().includes(searchValue);
    const matchCategory = categoryValue === "All" || transaction.category === categoryValue;
    return matchSearch && matchCategory;
  });

  return sortTransactions(filtered, sortTransactionsInput.value);
}

function renderTransactions(): void {
  const transactions = getFilteredTransactions();

  if (transactions.length === 0) {
    transactionsBody.innerHTML = `<tr><td colspan="6" class="empty-state">No transactions found.</td></tr>`;
    return;
  }

  transactionsBody.innerHTML = transactions
    .map(
      (transaction) => `
      <tr>
        <td>${transaction.name}</td>
        <td>${transaction.category}</td>
        <td>${transaction.type}</td>
        <td>${transaction.date}</td>
        <td><span class="amount ${transaction.type}">${formatCurrency(transaction.amount)}</span></td>
        <td><button class="action-btn danger-btn" data-delete-transaction="${transaction.id}" type="button">Delete</button></td>
      </tr>
    `
    )
    .join("");
}

function renderBudgets(): void {
  if (financeData.budgets.length === 0) {
    budgetsList.innerHTML = `<p class="empty-state">No budgets added yet.</p>`;
    return;
  }

  budgetsList.innerHTML = financeData.budgets
    .map((budget) => {
      const spent = getSpentForCategory(budget.category);
      const percent = budget.limit === 0 ? 0 : Math.min((spent / budget.limit) * 100, 100);
      const remaining = budget.limit - spent;
      const color = spent > budget.limit ? "#c94736" : "#277c78";

      return `
        <div class="budget-card">
          <strong class="card-title">${budget.category}</strong>
          <span class="muted">Limit: ${formatCurrency(budget.limit)}</span>
          <div class="progress-track"><div class="progress-bar" style="width: ${percent}%; background: ${color};"></div></div>
          <div class="mini-item">
            <div>
              <strong>${formatCurrency(spent)}</strong>
              <span class="muted">spent</span>
            </div>
            <div>
              <strong>${formatCurrency(Math.max(remaining, 0))}</strong>
              <span class="muted">remaining</span>
            </div>
          </div>
          <div class="inline-actions">
            <button type="button" class="action-btn danger-btn" data-delete-budget="${budget.id}">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderPots(): void {
  if (financeData.pots.length === 0) {
    potsList.innerHTML = `<p class="empty-state">No pots created yet.</p>`;
    return;
  }

  potsList.innerHTML = financeData.pots
    .map((pot) => {
      const percent = pot.target === 0 ? 0 : Math.min((pot.saved / pot.target) * 100, 100);

      return `
        <div class="pot-card">
          <strong class="card-title">${pot.name}</strong>
          <span class="muted">Saved ${formatCurrency(pot.saved)} of ${formatCurrency(pot.target)}</span>
          <div class="progress-track"><div class="progress-bar" style="width: ${percent}%; background: ${pot.color};"></div></div>
          <div class="inline-actions">
            <button type="button" class="action-btn" data-pot-action="add" data-pot-id="${pot.id}">+ Add ${formatCurrency(50)}</button>
            <button type="button" class="action-btn" data-pot-action="withdraw" data-pot-id="${pot.id}">- Withdraw ${formatCurrency(50)}</button>
            <button type="button" class="action-btn danger-btn" data-delete-pot="${pot.id}">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function getBillStatusClass(status: BillStatus): string {
  if (status === "paid") return "status-paid";
  if (status === "due-soon") return "status-due-soon";
  return "status-upcoming";
}

function renderBills(): void {
  if (financeData.bills.length === 0) {
    billsList.innerHTML = `<p class="empty-state">No recurring bills added yet.</p>`;
    return;
  }

  billsList.innerHTML = financeData.bills
    .map(
      (bill) => `
        <div class="bill-card">
          <div class="mini-item">
            <div>
              <strong class="card-title">${bill.title}</strong>
              <span class="muted">Due ${bill.dueDate}</span>
            </div>
            <span class="status-pill ${getBillStatusClass(bill.status)}">${bill.status}</span>
          </div>
          <div class="mini-item">
            <strong>${formatCurrency(bill.amount)}</strong>
            <button type="button" class="action-btn danger-btn" data-delete-bill="${bill.id}">Delete</button>
          </div>
        </div>
      `
    )
    .join("");
}

function renderOverview(): void {
  const summary = calculateSummary(financeData.transactions);
  currentBalanceElement.textContent = formatCurrency(summary.balance);
  incomeTotalElement.textContent = formatCurrency(summary.income);
  expenseTotalElement.textContent = formatCurrency(summary.expenses);

  overviewPots.innerHTML = financeData.pots.length
    ? financeData.pots
        .slice(0, 3)
        .map(
          (pot) => `
          <div class="mini-item">
            <div>
              <strong>${pot.name}</strong>
              <span class="muted">Target ${formatCurrency(pot.target)}</span>
            </div>
            <strong>${formatCurrency(pot.saved)}</strong>
          </div>`
        )
        .join("")
    : `<p class="empty-state">No pots yet.</p>`;

  overviewBudgets.innerHTML = financeData.budgets.length
    ? financeData.budgets
        .slice(0, 3)
        .map(
          (budget) => `
          <div class="mini-item">
            <div>
              <strong>${budget.category}</strong>
              <span class="muted">Spent ${formatCurrency(getSpentForCategory(budget.category))}</span>
            </div>
            <strong>${formatCurrency(budget.limit)}</strong>
          </div>`
        )
        .join("")
    : `<p class="empty-state">No budgets yet.</p>`;

  overviewTransactions.innerHTML = financeData.transactions.length
    ? sortTransactions(financeData.transactions, "latest")
        .slice(0, 5)
        .map(
          (transaction) => `
          <div class="mini-item">
            <div>
              <strong>${transaction.name}</strong>
              <span class="muted">${transaction.category} • ${transaction.date}</span>
            </div>
            <strong class="amount ${transaction.type}">${formatCurrency(transaction.amount)}</strong>
          </div>`
        )
        .join("")
    : `<p class="empty-state">No transactions yet.</p>`;

  const paidCount = financeData.bills.filter((bill) => bill.status === "paid").length;
  const dueSoonCount = financeData.bills.filter((bill) => bill.status === "due-soon").length;
  const upcomingCount = financeData.bills.filter((bill) => bill.status === "upcoming").length;

  overviewBills.innerHTML = `
    <div class="mini-item"><strong>Paid Bills</strong><strong>${paidCount}</strong></div>
    <div class="mini-item"><strong>Upcoming Bills</strong><strong>${upcomingCount}</strong></div>
    <div class="mini-item"><strong>Due Soon</strong><strong>${dueSoonCount}</strong></div>
  `;
}

function renderAll(): void {
  saveFinanceData();
  renderOverview();
  renderTransactions();
  renderBudgets();
  renderPots();
  renderBills();
}

function setActiveView(viewId: string): void {
  views.forEach((view) => view.classList.toggle("active", view.id === viewId));
  navLinks.forEach((link) => link.classList.toggle("active", link.dataset.view === viewId));

  const activeLabel = navLinks.find((link) => link.dataset.view === viewId)?.textContent ?? "Overview";
  pageTitle.textContent = activeLabel;
}

function seedDates(): void {
  const today = new Date().toISOString().split("T")[0];
  transactionDateInput.value = today;
  billDateInput.value = today;
}

function toggleSidebar(): void {
  sidebar.classList.toggle("minimized");
  dashboardPage.classList.toggle("menu-collapsed");

  const isMinimized = sidebar.classList.contains("minimized");
  localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isMinimized));
}

function restoreSidebarState(): void {
  const isMinimized = localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  sidebar.classList.toggle("minimized", isMinimized);
  dashboardPage.classList.toggle("menu-collapsed", isMinimized);
}

function checkAuthOnLoad(): void {
  const currentUser = getCurrentUser();
  if (currentUser) {
    showDashboard();
  } else {
    showLoginPage();
  }
}

authForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    setAuthMessage("Please fill in all required fields.", true);
    return;
  }

  if (authMode === "signup") {
    if (!fullName) {
      setAuthMessage("Please enter your full name.", true);
      return;
    }

    const success = handleSignup(fullName, email, password);
    if (success) {
      showDashboard();
    }
    return;
  }

  const success = handleLogin(email, password);
  if (success) {
    showDashboard();
  }
});

toggleAuthModeBtn.addEventListener("click", () => {
  authMode = authMode === "login" ? "signup" : "login";
  updateAuthView();
});

togglePasswordBtn.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  togglePasswordBtn.textContent = isPassword ? "Hide" : "Show";
});

logoutBtn.addEventListener("click", () => {
  logoutCurrentUser();
  authMode = "login";
  updateAuthView();
  showLoginPage();
});

sidebarToggle.addEventListener("click", toggleSidebar);

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const viewId = link.dataset.view;
    if (!viewId) return;
    setActiveView(viewId);
  });
});

seeMoreButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const viewId = button.dataset.view;
    if (!viewId) return;
    setActiveView(viewId);
  });
});

transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const transaction: Transaction = {
    id: crypto.randomUUID(),
    name: transactionNameInput.value.trim(),
    amount: Number(transactionAmountInput.value),
    type: transactionTypeInput.value as TransactionType,
    category: transactionCategoryInput.value as BudgetCategory,
    date: transactionDateInput.value
  };

  if (!transaction.name || transaction.amount <= 0 || !transaction.date) return;

  financeData.transactions.unshift(transaction);
  transactionForm.reset();
  seedDates();
  renderAll();
});

[searchTransactionInput, filterCategoryInput, sortTransactionsInput].forEach((element) => {
  element.addEventListener("input", renderTransactions);
  element.addEventListener("change", renderTransactions);
});

budgetForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const category = budgetCategoryInput.value as BudgetCategory;
  const limit = Number(budgetLimitInput.value);
  if (limit <= 0) return;

  const existingIndex = financeData.budgets.findIndex((budget) => budget.category === category);
  const newBudget: Budget = { id: crypto.randomUUID(), category, limit };

  if (existingIndex >= 0) {
    financeData.budgets[existingIndex] = { ...financeData.budgets[existingIndex], limit };
  } else {
    financeData.budgets.push(newBudget);
  }

  budgetForm.reset();
  renderAll();
});

potForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const newPot: Pot = {
    id: crypto.randomUUID(),
    name: potNameInput.value.trim(),
    target: Number(potTargetInput.value),
    saved: 0,
    color: potColorInput.value
  };

  if (!newPot.name || newPot.target <= 0) return;

  financeData.pots.push(newPot);
  potForm.reset();
  potColorInput.value = "#277C78";
  renderAll();
});

billForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const newBill: RecurringBill = {
    id: crypto.randomUUID(),
    title: billTitleInput.value.trim(),
    amount: Number(billAmountInput.value),
    dueDate: billDateInput.value,
    status: billStatusInput.value as BillStatus
  };

  if (!newBill.title || newBill.amount <= 0 || !newBill.dueDate) return;

  financeData.bills.push(newBill);
  billForm.reset();
  seedDates();
  renderAll();
});

document.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const deleteTransactionId = target.getAttribute("data-delete-transaction");
  const deleteBudgetId = target.getAttribute("data-delete-budget");
  const deletePotId = target.getAttribute("data-delete-pot");
  const deleteBillId = target.getAttribute("data-delete-bill");
  const potAction = target.getAttribute("data-pot-action");
  const potId = target.getAttribute("data-pot-id");

  if (deleteTransactionId) {
    financeData.transactions = financeData.transactions.filter((item) => item.id !== deleteTransactionId);
    renderAll();
    return;
  }

  if (deleteBudgetId) {
    financeData.budgets = financeData.budgets.filter((item) => item.id !== deleteBudgetId);
    renderAll();
    return;
  }

  if (deletePotId) {
    financeData.pots = financeData.pots.filter((item) => item.id !== deletePotId);
    renderAll();
    return;
  }

  if (deleteBillId) {
    financeData.bills = financeData.bills.filter((item) => item.id !== deleteBillId);
    renderAll();
    return;
  }

  if (potAction && potId) {
    financeData.pots = financeData.pots.map((pot) => {
      if (pot.id !== potId) return pot;

      if (potAction === "add") {
        return { ...pot, saved: Math.min(pot.saved + 50, pot.target) };
      }

      if (potAction === "withdraw") {
        return { ...pot, saved: Math.max(pot.saved - 50, 0) };
      }

      return pot;
    });

    renderAll();
  }
});

populateCategoryOptions();
restoreSidebarState();
updateAuthView();
seedDates();
checkAuthOnLoad();
setActiveView("overview-view");
renderAll();
