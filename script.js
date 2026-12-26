import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import {
  browserLocalPersistence,
  getAuth,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";
import {
  doc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBivbzTE-k2iJSThBmWR6hD7TD1b7SwGHI",
  authDomain: "arona--login.firebaseapp.com",
  projectId: "arona--login",
  storageBucket: "arona--login.firebasestorage.app",
  messagingSenderId: "809476154588",
  appId: "1:809476154588:web:94f4f8a576a189aa0a0019",
  measurementId: "G-KG5YGM5FCW",
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const firestore = getFirestore(firebaseApp);
const ARONA_STORAGE_KEYS = [
  "aronaIncomeRecords",
  "aronaExpenseRecords",
  "aronaBankAccounts",
  "aronaCashRecords",
  "aronaWalletRecords",
  "aronaTransferRecords",
  "aronaWatchedBusinesses",
  "aronaRechargeBusinesses",
  "aronaStockRecords",
];
const INCOME_STORAGE_KEY = "aronaIncomeRecords";
const EXPENSES_STORAGE_KEY = "aronaExpenseRecords";
const BANK_ACCOUNTS_STORAGE_KEY = "aronaBankAccounts";
const CASH_STORAGE_KEY = "aronaCashRecords";
const WALLET_STORAGE_KEY = "aronaWalletRecords";
const TRANSFERS_STORAGE_KEY = "aronaTransferRecords";
const WATCHED_BUSINESSES_STORAGE_KEY = "aronaWatchedBusinesses";
const RECHARGE_BUSINESSES_STORAGE_KEY = "aronaRechargeBusinesses";
const STOCK_STORAGE_KEY = "aronaStockRecords";

const loginPage = document.getElementById("login-page");
const dashboardPage = document.getElementById("dashboard-page");
const loginForm = document.getElementById("login-form");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginError = document.getElementById("login-error");
const passwordToggle = document.getElementById("password-toggle");
const logoutButton = document.getElementById("logout-button");
const currentDate = document.getElementById("current-date");
const toast = document.getElementById("toast");
const incomeModule = document.getElementById("income-module");
const incomeForm = document.getElementById("income-form");
const incomeRecordsBody = document.getElementById("income-records");
const incomeDateInput = document.getElementById("income-date");
const expensesModule = document.getElementById("expenses-module");
const expensesForm = document.getElementById("expenses-form");
const expensesRecordsBody = document.getElementById("expenses-records");
const expenseDateInput = document.getElementById("expense-date");
const bankAccountsModule = document.getElementById("bank-accounts-module");
const bankAccountForm = document.getElementById("bank-account-form");
const bankAccountRecordsBody = document.getElementById("bank-account-records");
const cashModule = document.getElementById("cash-module");
const cashForm = document.getElementById("cash-form");
const cashRecordsBody = document.getElementById("cash-records");
const cashDateInput = document.getElementById("cash-date");
const walletModule = document.getElementById("wallet-module");
const walletForm = document.getElementById("wallet-form");
const walletRecordsBody = document.getElementById("wallet-records");
const walletDateInput = document.getElementById("wallet-date");
const transfersModule = document.getElementById("transfers-module");
const transferForm = document.getElementById("transfer-form");
const transferRecordsBody = document.getElementById("transfer-records");
const transferDateInput = document.getElementById("transfer-date");
const watchBusinessModule = document.getElementById("watch-business-module");
const watchedBusinessForm = document.getElementById("watched-business-form");
const watchedBusinessRecordsBody = document.getElementById("watched-business-records");
const rechargeBusinessModule = document.getElementById("recharge-business-module");
const rechargeForm = document.getElementById("recharge-form");
const rechargeRecordsBody = document.getElementById("recharge-records");
const rechargeDateInput = document.getElementById("recharge-date");
const stockManagementModule = document.getElementById("stock-management-module");
const stockForm = document.getElementById("stock-form");
const stockRecordsBody = document.getElementById("stock-records");
const stockDateInput = document.getElementById("stock-date");
const monthlyReportsModule = document.getElementById("monthly-reports-module");
const reportMonthInput = document.getElementById("report-month");
const monthlyIncomeTotal = document.getElementById("monthly-income");
const monthlyExpensesTotal = document.getElementById("monthly-expenses");
const monthlyNetBalance = document.getElementById("monthly-net-balance");
const monthlyRecordCount = document.getElementById("monthly-record-count");
const monthlyReportRecordsBody = document.getElementById("monthly-report-records");
const reportSnapshotsBody = document.getElementById("report-snapshots");
const exportCsvButton = document.getElementById("export-csv");
const exportPdfButton = document.getElementById("export-pdf");
const dashboardIncomeTotal = document.getElementById("dashboard-income");
const dashboardExpenseTotal = document.getElementById("dashboard-expenses");
const dashboardBalance = document.getElementById("dashboard-balance");
const dashboardProfit = document.getElementById("dashboard-profit");
const dashboardCashFlow = document.getElementById("dashboard-cash-flow");
const dashboardRecentActivity = document.getElementById("dashboard-recent-activity");
let cloudUnsubscribe = null;
let cloudWriteTimer = null;
let isApplyingCloudSnapshot = false;
let cloudWriteInProgress = false;
let currentMonthlyReportRows = [];
let currentMonthlyReportSummary = null;

function getAronaStorageValues() {
  return ARONA_STORAGE_KEYS.reduce((values, key) => {
    const value = localStorage.getItem(key);
    if (value !== null) {
      values[key] = value;
    }
    return values;
  }, {});
}

function applyCloudStorageValues(values) {
  isApplyingCloudSnapshot = true;
  ARONA_STORAGE_KEYS.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(values, key)) {
      localStorage.setItem(key, values[key]);
    } else {
      localStorage.removeItem(key);
    }
  });
  isApplyingCloudSnapshot = false;
  renderDashboardData();
}

async function writeCloudStorageValues() {
  if (!auth.currentUser || cloudWriteInProgress) {
    return;
  }

  cloudWriteInProgress = true;
  try {
    const cloudDataRef = doc(
      firestore,
      "users",
      auth.currentUser.uid,
      "app",
      "data",
    );
    await setDoc(cloudDataRef, {
      values: getAronaStorageValues(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    showToast("Cloud data save ಆಗಲಿಲ್ಲ. Internet connection ಪರಿಶೀಲಿಸಿ.");
  } finally {
    cloudWriteInProgress = false;
  }
}

function queueCloudStorageWrite() {
  window.clearTimeout(cloudWriteTimer);
  cloudWriteTimer = window.setTimeout(writeCloudStorageValues, 250);
}

function startCloudStorageSync(user) {
  if (cloudUnsubscribe) {
    cloudUnsubscribe();
  }

  const cloudDataRef = doc(firestore, "users", user.uid, "app", "data");
  cloudUnsubscribe = onSnapshot(
    cloudDataRef,
    async (snapshot) => {
      if (!snapshot.exists()) {
        await writeCloudStorageValues();
        return;
      }

      const values = snapshot.data().values;
      if (values && typeof values === "object") {
        applyCloudStorageValues(values);
      }
    },
    () => {
      showToast("Cloud data load ಆಗಲಿಲ್ಲ. Internet connection ಪರಿಶೀಲಿಸಿ.");
    },
  );
}

const originalLocalStorageSetItem = Storage.prototype.setItem;
Storage.prototype.setItem = function setItem(key, value) {
  originalLocalStorageSetItem.call(this, key, value);
  if (
    this === window.localStorage &&
    ARONA_STORAGE_KEYS.includes(key) &&
    auth.currentUser &&
    !isApplyingCloudSnapshot
  ) {
    queueCloudStorageWrite();
  }
};

function showDashboard() {
  loginPage.classList.add("hidden");
  dashboardPage.classList.remove("hidden");
  showDashboardModule();
  updateDate();
}

function showLogin() {
  dashboardPage.classList.add("hidden");
  loginPage.classList.remove("hidden");
  loginForm.reset();
  loginError.textContent = "";
  passwordInput.type = "password";
  passwordToggle.textContent = "Show";
  usernameInput.focus();
}

function getAuthErrorMessage(errorCode) {
  const messages = {
    "auth/invalid-email": "ಸರಿಯಾದ Email address ನಮೂದಿಸಿ.",
    "auth/user-disabled": "ಈ account disabled ಆಗಿದೆ.",
    "auth/user-not-found": "ಈ Emailಗೆ registered account ಸಿಗಲಿಲ್ಲ.",
    "auth/wrong-password": "Password ತಪ್ಪಾಗಿದೆ.",
    "auth/invalid-credential": "Email ಅಥವಾ Password ತಪ್ಪಾಗಿದೆ.",
    "auth/too-many-requests": "ಬಹಳ attempts ಆಗಿವೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    "auth/network-request-failed": "Internet connection ಪರಿಶೀಲಿಸಿ.",
    "auth/operation-not-allowed": "Firebase Email/Password login enable ಆಗಿಲ್ಲ.",
  };

  return messages[errorCode] || "Login ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.";
}

function updateDate() {
  currentDate.textContent = new Intl.DateTimeFormat("kn-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());
}

function getLocalDateValue() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function showIncomeModule() {
  document.querySelector(".dashboard-header").classList.add("hidden");
  document.querySelector(".summary-grid").classList.add("hidden");
  document.querySelector(".dashboard-grid").classList.add("hidden");
  document.querySelector(".activity-panel").classList.add("hidden");
  expensesModule.classList.add("hidden");
  bankAccountsModule.classList.add("hidden");
  cashModule.classList.add("hidden");
  walletModule.classList.add("hidden");
  transfersModule.classList.add("hidden");
  watchBusinessModule.classList.add("hidden");
  rechargeBusinessModule.classList.add("hidden");
  stockManagementModule.classList.add("hidden");
  monthlyReportsModule.classList.add("hidden");
  incomeModule.classList.remove("hidden");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.module === "Income");
  });
  renderIncomeRecords();
}

function showDashboardModule() {
  incomeModule.classList.add("hidden");
  expensesModule.classList.add("hidden");
  bankAccountsModule.classList.add("hidden");
  cashModule.classList.add("hidden");
  walletModule.classList.add("hidden");
  transfersModule.classList.add("hidden");
  watchBusinessModule.classList.add("hidden");
  rechargeBusinessModule.classList.add("hidden");
  stockManagementModule.classList.add("hidden");
  monthlyReportsModule.classList.add("hidden");
  document.querySelector(".dashboard-header").classList.remove("hidden");
  document.querySelector(".summary-grid").classList.remove("hidden");
  document.querySelector(".dashboard-grid").classList.remove("hidden");
  document.querySelector(".activity-panel").classList.remove("hidden");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.module === "Dashboard");
  });
  renderDashboardData();
}

function renderDashboardData() {
  const incomeRecords = getIncomeRecords();
  const expenseRecords = getExpenseRecords();

  if (incomeRecords === null || expenseRecords === null) {
    dashboardIncomeTotal.textContent = "—";
    dashboardExpenseTotal.textContent = "—";
    dashboardBalance.textContent = "—";
    dashboardProfit.textContent = "—";
    return;
  }

  const totalIncome = incomeRecords.reduce((sum, record) => sum + record.amount, 0);
  const totalExpenses = expenseRecords.reduce((sum, record) => sum + record.amount, 0);
  const balance = totalIncome - totalExpenses;
  const profitRate = totalIncome > 0 ? (balance / totalIncome) * 100 : 0;

  dashboardIncomeTotal.textContent = formatReportCurrency(totalIncome);
  dashboardExpenseTotal.textContent = formatReportCurrency(totalExpenses);
  dashboardBalance.textContent = formatReportCurrency(balance);
  dashboardProfit.textContent = `${profitRate.toFixed(1)}%`;

  renderDashboardCashFlow(incomeRecords, expenseRecords);
  renderDashboardRecentActivity(incomeRecords, expenseRecords);
}

function renderDashboardCashFlow(incomeRecords, expenseRecords) {
  dashboardCashFlow.replaceChildren();

  const now = new Date();
  const monthKeys = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    monthKeys.push({
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      label: new Intl.DateTimeFormat("kn-IN", { month: "short" }).format(date),
    });
  }

  const incomeByMonth = Object.fromEntries(monthKeys.map(({ key }) => [key, 0]));
  const expenseByMonth = Object.fromEntries(monthKeys.map(({ key }) => [key, 0]));

  incomeRecords.forEach((record) => {
    const key = record.date.slice(0, 7);
    if (Object.prototype.hasOwnProperty.call(incomeByMonth, key)) {
      incomeByMonth[key] += record.amount;
    }
  });
  expenseRecords.forEach((record) => {
    const key = record.date.slice(0, 7);
    if (Object.prototype.hasOwnProperty.call(expenseByMonth, key)) {
      expenseByMonth[key] += record.amount;
    }
  });

  const maximum = Math.max(
    ...monthKeys.flatMap(({ key }) => [
      incomeByMonth[key],
      expenseByMonth[key],
    ]),
    1,
  );

  monthKeys.forEach(({ key, label }) => {
    const column = document.createElement("div");
    column.className = "chart-column";

    const bars = document.createElement("div");
    bars.className = "chart-bars";

    const incomeBar = document.createElement("span");
    incomeBar.className = "bar income-bar";
    incomeBar.style.height = `${Math.max(0, (incomeByMonth[key] / maximum) * 100)}%`;
    incomeBar.title = `Income: ${formatReportCurrency(incomeByMonth[key])}`;

    const expenseBar = document.createElement("span");
    expenseBar.className = "bar expense-bar";
    expenseBar.style.height = `${Math.max(0, (expenseByMonth[key] / maximum) * 100)}%`;
    expenseBar.title = `Expenses: ${formatReportCurrency(expenseByMonth[key])}`;

    const monthLabel = document.createElement("small");
    monthLabel.textContent = label;

    bars.append(incomeBar, expenseBar);
    column.append(bars, monthLabel);
    dashboardCashFlow.append(column);
  });
}

function renderDashboardRecentActivity(incomeRecords, expenseRecords) {
  dashboardRecentActivity.replaceChildren();

  const activities = [
    ...incomeRecords.map((record) => ({
      date: record.date,
      type: "Income",
      description: record.description,
      amount: record.amount,
    })),
    ...expenseRecords.map((record) => ({
      date: record.date,
      type: "Expense",
      description: record.description,
      amount: record.amount,
    })),
  ].sort((first, second) => second.date.localeCompare(first.date)).slice(0, 5);

  if (activities.length === 0) {
    const empty = document.createElement("p");
    empty.className = "activity-empty";
    empty.textContent = "Income ಅಥವಾ Expense ದಾಖಲೆಗಳಿಲ್ಲ.";
    dashboardRecentActivity.append(empty);
    return;
  }

  activities.forEach((activity) => {
    const item = document.createElement("div");
    item.className = "activity-item";

    const icon = document.createElement("span");
    icon.className = `activity-icon ${activity.type.toLowerCase()}`;
    icon.textContent = activity.type === "Income" ? "↗" : "↘";

    const details = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = `${activity.type} added`;
    const description = document.createElement("small");
    description.textContent = `${activity.description} — ${formatReportCurrency(activity.amount)}`;
    details.append(title, description);

    const date = document.createElement("time");
    date.textContent = activity.date;

    item.append(icon, details, date);
    dashboardRecentActivity.append(item);
  });
}

function showExpensesModule() {
  document.querySelector(".dashboard-header").classList.add("hidden");
  document.querySelector(".summary-grid").classList.add("hidden");
  document.querySelector(".dashboard-grid").classList.add("hidden");
  document.querySelector(".activity-panel").classList.add("hidden");
  incomeModule.classList.add("hidden");
  bankAccountsModule.classList.add("hidden");
  cashModule.classList.add("hidden");
  walletModule.classList.add("hidden");
  transfersModule.classList.add("hidden");
  watchBusinessModule.classList.add("hidden");
  rechargeBusinessModule.classList.add("hidden");
  stockManagementModule.classList.add("hidden");
  monthlyReportsModule.classList.add("hidden");
  expensesModule.classList.remove("hidden");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.module === "Expenses");
  });
  renderExpenseRecords();
}

function showBankAccountsModule() {
  document.querySelector(".dashboard-header").classList.add("hidden");
  document.querySelector(".summary-grid").classList.add("hidden");
  document.querySelector(".dashboard-grid").classList.add("hidden");
  document.querySelector(".activity-panel").classList.add("hidden");
  incomeModule.classList.add("hidden");
  expensesModule.classList.add("hidden");
  cashModule.classList.add("hidden");
  walletModule.classList.add("hidden");
  transfersModule.classList.add("hidden");
  watchBusinessModule.classList.add("hidden");
  rechargeBusinessModule.classList.add("hidden");
  stockManagementModule.classList.add("hidden");
  monthlyReportsModule.classList.add("hidden");
  bankAccountsModule.classList.remove("hidden");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.module === "Bank Accounts");
  });
  renderBankAccounts();
}

function showCashModule() {
  document.querySelector(".dashboard-header").classList.add("hidden");
  document.querySelector(".summary-grid").classList.add("hidden");
  document.querySelector(".dashboard-grid").classList.add("hidden");
  document.querySelector(".activity-panel").classList.add("hidden");
  incomeModule.classList.add("hidden");
  expensesModule.classList.add("hidden");
  bankAccountsModule.classList.add("hidden");
  transfersModule.classList.add("hidden");
  watchBusinessModule.classList.add("hidden");
  rechargeBusinessModule.classList.add("hidden");
  stockManagementModule.classList.add("hidden");
  monthlyReportsModule.classList.add("hidden");
  cashModule.classList.remove("hidden");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.module === "Cash");
  });
  renderCashRecords();
}

function showWalletModule() {
  document.querySelector(".dashboard-header").classList.add("hidden");
  document.querySelector(".summary-grid").classList.add("hidden");
  document.querySelector(".dashboard-grid").classList.add("hidden");
  document.querySelector(".activity-panel").classList.add("hidden");
  incomeModule.classList.add("hidden");
  expensesModule.classList.add("hidden");
  bankAccountsModule.classList.add("hidden");
  cashModule.classList.add("hidden");
  transfersModule.classList.add("hidden");
  watchBusinessModule.classList.add("hidden");
  rechargeBusinessModule.classList.add("hidden");
  stockManagementModule.classList.add("hidden");
  monthlyReportsModule.classList.add("hidden");
  walletModule.classList.remove("hidden");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.module === "Wallet");
  });
  renderWalletRecords();
}

function showTransfersModule() {
  document.querySelector(".dashboard-header").classList.add("hidden");
  document.querySelector(".summary-grid").classList.add("hidden");
  document.querySelector(".dashboard-grid").classList.add("hidden");
  document.querySelector(".activity-panel").classList.add("hidden");
  incomeModule.classList.add("hidden");
  expensesModule.classList.add("hidden");
  bankAccountsModule.classList.add("hidden");
  cashModule.classList.add("hidden");
  walletModule.classList.add("hidden");
  watchBusinessModule.classList.add("hidden");
  rechargeBusinessModule.classList.add("hidden");
  stockManagementModule.classList.add("hidden");
  monthlyReportsModule.classList.add("hidden");
  transfersModule.classList.remove("hidden");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.module === "Transfers");
  });
  renderTransferRecords();
}

function showWatchBusinessModule() {
  document.querySelector(".dashboard-header").classList.add("hidden");
  document.querySelector(".summary-grid").classList.add("hidden");
  document.querySelector(".dashboard-grid").classList.add("hidden");
  document.querySelector(".activity-panel").classList.add("hidden");
  incomeModule.classList.add("hidden");
  expensesModule.classList.add("hidden");
  bankAccountsModule.classList.add("hidden");
  cashModule.classList.add("hidden");
  walletModule.classList.add("hidden");
  transfersModule.classList.add("hidden");
  rechargeBusinessModule.classList.add("hidden");
  stockManagementModule.classList.add("hidden");
  monthlyReportsModule.classList.add("hidden");
  watchBusinessModule.classList.remove("hidden");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.module === "Watch Business");
  });
  renderWatchedBusinesses();
}

function showRechargeBusinessModule() {
  document.querySelector(".dashboard-header").classList.add("hidden");
  document.querySelector(".summary-grid").classList.add("hidden");
  document.querySelector(".dashboard-grid").classList.add("hidden");
  document.querySelector(".activity-panel").classList.add("hidden");
  incomeModule.classList.add("hidden");
  expensesModule.classList.add("hidden");
  bankAccountsModule.classList.add("hidden");
  cashModule.classList.add("hidden");
  walletModule.classList.add("hidden");
  transfersModule.classList.add("hidden");
  watchBusinessModule.classList.add("hidden");
  stockManagementModule.classList.add("hidden");
  monthlyReportsModule.classList.add("hidden");
  rechargeBusinessModule.classList.remove("hidden");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.module === "Recharge Business");
  });
  renderRechargeRecords();
}

function showStockManagementModule() {
  document.querySelector(".dashboard-header").classList.add("hidden");
  document.querySelector(".summary-grid").classList.add("hidden");
  document.querySelector(".dashboard-grid").classList.add("hidden");
  document.querySelector(".activity-panel").classList.add("hidden");
  incomeModule.classList.add("hidden");
  expensesModule.classList.add("hidden");
  bankAccountsModule.classList.add("hidden");
  cashModule.classList.add("hidden");
  walletModule.classList.add("hidden");
  transfersModule.classList.add("hidden");
  watchBusinessModule.classList.add("hidden");
  rechargeBusinessModule.classList.add("hidden");
  monthlyReportsModule.classList.add("hidden");
  stockManagementModule.classList.remove("hidden");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.module === "Stock Management");
  });
  renderStockRecords();
}

function showMonthlyReportsModule() {
  document.querySelector(".dashboard-header").classList.add("hidden");
  document.querySelector(".summary-grid").classList.add("hidden");
  document.querySelector(".dashboard-grid").classList.add("hidden");
  document.querySelector(".activity-panel").classList.add("hidden");
  incomeModule.classList.add("hidden");
  expensesModule.classList.add("hidden");
  bankAccountsModule.classList.add("hidden");
  cashModule.classList.add("hidden");
  walletModule.classList.add("hidden");
  transfersModule.classList.add("hidden");
  watchBusinessModule.classList.add("hidden");
  rechargeBusinessModule.classList.add("hidden");
  stockManagementModule.classList.add("hidden");
  monthlyReportsModule.classList.remove("hidden");
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.module === "Monthly Reports");
  });
  renderMonthlyReport();
}

function getIncomeRecords() {
  try {
    const savedRecords = localStorage.getItem(INCOME_STORAGE_KEY);
    if (savedRecords === null) {
      return [];
    }

    const records = JSON.parse(savedRecords);
    if (
      !Array.isArray(records) ||
      records.some((record) =>
        !record ||
        typeof record.id !== "string" ||
        typeof record.date !== "string" ||
        typeof record.category !== "string" ||
        typeof record.description !== "string" ||
        typeof record.amount !== "number"
      )
    ) {
      throw new Error("Invalid income records");
    }
    return records;
  } catch {
    showToast("Income data ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return null;
  }
}

function renderIncomeRecords() {
  const records = getIncomeRecords();
  incomeRecordsBody.replaceChildren();

  if (records === null) {
    addIncomeTableMessage("ದಾಖಲೆಗಳನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.");
    return;
  }
  if (records.length === 0) {
    addIncomeTableMessage("ಇನ್ನೂ ಯಾವುದೇ Income ದಾಖಲೆಗಳಿಲ್ಲ.");
    return;
  }

  records.forEach((record) => {
    const row = document.createElement("tr");
    [record.date, record.category, record.description].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    const amountCell = document.createElement("td");
    amountCell.textContent = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(record.amount);
    row.append(amountCell);

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "income-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete income: ${record.description}`);
    deleteButton.addEventListener("click", () => deleteIncomeRecord(record.id));
    actionCell.append(deleteButton);
    row.append(actionCell);
    incomeRecordsBody.append(row);
  });
}

function addIncomeTableMessage(message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.className = "income-empty";
  cell.colSpan = 5;
  cell.textContent = message;
  row.append(cell);
  incomeRecordsBody.append(row);
}

function saveIncomeRecords(records) {
  try {
    localStorage.setItem(INCOME_STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    showToast("Income data ಉಳಿಸಲಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return false;
  }
}

function deleteIncomeRecord(id) {
  const records = getIncomeRecords();
  if (records === null) {
    return;
  }
  if (saveIncomeRecords(records.filter((record) => record.id !== id))) {
    renderIncomeRecords();
    showToast("Income ದಾಖಲೆ ಅಳಿಸಲಾಗಿದೆ.");
  }
}

function getExpenseRecords() {
  try {
    const savedRecords = localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (savedRecords === null) {
      return [];
    }

    const records = JSON.parse(savedRecords);
    if (
      !Array.isArray(records) ||
      records.some((record) =>
        !record ||
        typeof record.id !== "string" ||
        typeof record.date !== "string" ||
        typeof record.category !== "string" ||
        typeof record.description !== "string" ||
        typeof record.amount !== "number"
      )
    ) {
      throw new Error("Invalid expense records");
    }
    return records;
  } catch {
    showToast("Expenses data ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return null;
  }
}

function renderExpenseRecords() {
  const records = getExpenseRecords();
  expensesRecordsBody.replaceChildren();

  if (records === null) {
    addExpenseTableMessage("ದಾಖಲೆಗಳನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.");
    return;
  }
  if (records.length === 0) {
    addExpenseTableMessage("ಇನ್ನೂ ಯಾವುದೇ Expense ದಾಖಲೆಗಳಿಲ್ಲ.");
    return;
  }

  records.forEach((record) => {
    const row = document.createElement("tr");
    [record.date, record.category, record.description].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    const amountCell = document.createElement("td");
    amountCell.textContent = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(record.amount);
    row.append(amountCell);

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "expenses-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete expense: ${record.description}`);
    deleteButton.addEventListener("click", () => deleteExpenseRecord(record.id));
    actionCell.append(deleteButton);
    row.append(actionCell);
    expensesRecordsBody.append(row);
  });
}

function addExpenseTableMessage(message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.className = "expenses-empty";
  cell.colSpan = 5;
  cell.textContent = message;
  row.append(cell);
  expensesRecordsBody.append(row);
}

function saveExpenseRecords(records) {
  try {
    localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    showToast("Expenses data ಉಳಿಸಲಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return false;
  }
}

function deleteExpenseRecord(id) {
  const records = getExpenseRecords();
  if (records === null) {
    return;
  }
  if (saveExpenseRecords(records.filter((record) => record.id !== id))) {
    renderExpenseRecords();
    showToast("Expense ದಾಖಲೆ ಅಳಿಸಲಾಗಿದೆ.");
  }
}

function getBankAccounts() {
  try {
    const savedAccounts = localStorage.getItem(BANK_ACCOUNTS_STORAGE_KEY);
    if (savedAccounts === null) {
      return [];
    }

    const accounts = JSON.parse(savedAccounts);
    if (
      !Array.isArray(accounts) ||
      accounts.some((account) =>
        !account ||
        typeof account.id !== "string" ||
        typeof account.bankName !== "string" ||
        typeof account.accountNumber !== "string" ||
        typeof account.accountHolder !== "string" ||
        typeof account.accountType !== "string" ||
        typeof account.openingBalance !== "number"
      )
    ) {
      throw new Error("Invalid bank account records");
    }
    return accounts;
  } catch {
    showToast("Bank Accounts data ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return null;
  }
}

function renderBankAccounts() {
  const accounts = getBankAccounts();
  bankAccountRecordsBody.replaceChildren();

  if (accounts === null) {
    addBankAccountTableMessage("ದಾಖಲೆಗಳನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.");
    return;
  }
  if (accounts.length === 0) {
    addBankAccountTableMessage("ಇನ್ನೂ ಯಾವುದೇ Bank Account ದಾಖಲೆಗಳಿಲ್ಲ.");
    return;
  }

  accounts.forEach((account) => {
    const row = document.createElement("tr");
    [
      account.bankName,
      account.accountNumber,
      account.accountHolder,
      account.accountType,
    ].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    const balanceCell = document.createElement("td");
    balanceCell.textContent = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(account.openingBalance);
    row.append(balanceCell);

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "bank-account-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete bank account at ${account.bankName}`);
    deleteButton.addEventListener("click", () => deleteBankAccount(account.id));
    actionCell.append(deleteButton);
    row.append(actionCell);
    bankAccountRecordsBody.append(row);
  });
}

function addBankAccountTableMessage(message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.className = "bank-account-empty";
  cell.colSpan = 6;
  cell.textContent = message;
  row.append(cell);
  bankAccountRecordsBody.append(row);
}

function saveBankAccounts(accounts) {
  try {
    localStorage.setItem(BANK_ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    return true;
  } catch {
    showToast("Bank Accounts data ಉಳಿಸಲಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return false;
  }
}

function deleteBankAccount(id) {
  const accounts = getBankAccounts();
  if (accounts === null) {
    return;
  }
  if (saveBankAccounts(accounts.filter((account) => account.id !== id))) {
    renderBankAccounts();
    showToast("Bank Account ಅಳಿಸಲಾಗಿದೆ.");
  }
}

function getCashRecords() {
  try {
    const savedRecords = localStorage.getItem(CASH_STORAGE_KEY);
    if (savedRecords === null) {
      return [];
    }

    const records = JSON.parse(savedRecords);
    if (
      !Array.isArray(records) ||
      records.some((record) =>
        !record ||
        typeof record.id !== "string" ||
        typeof record.date !== "string" ||
        typeof record.category !== "string" ||
        typeof record.description !== "string" ||
        typeof record.amount !== "number"
      )
    ) {
      throw new Error("Invalid cash records");
    }
    return records;
  } catch {
    showToast("Cash data ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return null;
  }
}

function renderCashRecords() {
  const records = getCashRecords();
  cashRecordsBody.replaceChildren();

  if (records === null) {
    addCashTableMessage("ದಾಖಲೆಗಳನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.");
    return;
  }
  if (records.length === 0) {
    addCashTableMessage("ಇನ್ನೂ ಯಾವುದೇ Cash ದಾಖಲೆಗಳಿಲ್ಲ.");
    return;
  }

  records.forEach((record) => {
    const row = document.createElement("tr");
    [record.date, record.category, record.description].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    const amountCell = document.createElement("td");
    amountCell.textContent = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(record.amount);
    row.append(amountCell);

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "cash-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete cash entry: ${record.description}`);
    deleteButton.addEventListener("click", () => deleteCashRecord(record.id));
    actionCell.append(deleteButton);
    row.append(actionCell);
    cashRecordsBody.append(row);
  });
}

function addCashTableMessage(message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.className = "cash-empty";
  cell.colSpan = 5;
  cell.textContent = message;
  row.append(cell);
  cashRecordsBody.append(row);
}

function saveCashRecords(records) {
  try {
    localStorage.setItem(CASH_STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    showToast("Cash data ಉಳಿಸಲಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return false;
  }
}

function deleteCashRecord(id) {
  const records = getCashRecords();
  if (records === null) {
    return;
  }
  if (saveCashRecords(records.filter((record) => record.id !== id))) {
    renderCashRecords();
    showToast("Cash ದಾಖಲೆ ಅಳಿಸಲಾಗಿದೆ.");
  }
}

function getWalletRecords() {
  try {
    const savedRecords = localStorage.getItem(WALLET_STORAGE_KEY);
    if (savedRecords === null) {
      return [];
    }

    const records = JSON.parse(savedRecords);
    if (
      !Array.isArray(records) ||
      records.some((record) =>
        !record ||
        typeof record.id !== "string" ||
        typeof record.date !== "string" ||
        typeof record.walletName !== "string" ||
        typeof record.description !== "string" ||
        typeof record.amount !== "number"
      )
    ) {
      throw new Error("Invalid wallet records");
    }
    return records;
  } catch {
    showToast("Wallet data ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return null;
  }
}

function renderWalletRecords() {
  const records = getWalletRecords();
  walletRecordsBody.replaceChildren();

  if (records === null) {
    addWalletTableMessage("ದಾಖಲೆಗಳನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.");
    return;
  }
  if (records.length === 0) {
    addWalletTableMessage("ಇನ್ನೂ ಯಾವುದೇ Wallet ದಾಖಲೆಗಳಿಲ್ಲ.");
    return;
  }

  records.forEach((record) => {
    const row = document.createElement("tr");
    [record.date, record.walletName, record.description].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    const amountCell = document.createElement("td");
    amountCell.textContent = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(record.amount);
    row.append(amountCell);

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "wallet-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete wallet entry: ${record.walletName}`);
    deleteButton.addEventListener("click", () => deleteWalletRecord(record.id));
    actionCell.append(deleteButton);
    row.append(actionCell);
    walletRecordsBody.append(row);
  });
}

function addWalletTableMessage(message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.className = "wallet-empty";
  cell.colSpan = 5;
  cell.textContent = message;
  row.append(cell);
  walletRecordsBody.append(row);
}

function saveWalletRecords(records) {
  try {
    localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    showToast("Wallet data ಉಳಿಸಲಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return false;
  }
}

function deleteWalletRecord(id) {
  const records = getWalletRecords();
  if (records === null) {
    return;
  }
  if (saveWalletRecords(records.filter((record) => record.id !== id))) {
    renderWalletRecords();
    showToast("Wallet ದಾಖಲೆ ಅಳಿಸಲಾಗಿದೆ.");
  }
}

function getTransferRecords() {
  try {
    const savedRecords = localStorage.getItem(TRANSFERS_STORAGE_KEY);
    if (savedRecords === null) {
      return [];
    }

    const records = JSON.parse(savedRecords);
    if (
      !Array.isArray(records) ||
      records.some((record) =>
        !record ||
        typeof record.id !== "string" ||
        typeof record.date !== "string" ||
        typeof record.fromAccount !== "string" ||
        typeof record.toAccount !== "string" ||
        typeof record.description !== "string" ||
        typeof record.amount !== "number"
      )
    ) {
      throw new Error("Invalid transfer records");
    }
    return records;
  } catch {
    showToast("Transfers data ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return null;
  }
}

function renderTransferRecords() {
  const records = getTransferRecords();
  transferRecordsBody.replaceChildren();

  if (records === null) {
    addTransferTableMessage("ದಾಖಲೆಗಳನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.");
    return;
  }
  if (records.length === 0) {
    addTransferTableMessage("ಇನ್ನೂ ಯಾವುದೇ Transfer ದಾಖಲೆಗಳಿಲ್ಲ.");
    return;
  }

  records.forEach((record) => {
    const row = document.createElement("tr");
    [
      record.date,
      record.fromAccount,
      record.toAccount,
      record.description,
    ].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    const amountCell = document.createElement("td");
    amountCell.textContent = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(record.amount);
    row.append(amountCell);

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "transfer-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute(
      "aria-label",
      `Delete transfer from ${record.fromAccount} to ${record.toAccount}`,
    );
    deleteButton.addEventListener("click", () => deleteTransferRecord(record.id));
    actionCell.append(deleteButton);
    row.append(actionCell);
    transferRecordsBody.append(row);
  });
}

function addTransferTableMessage(message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.className = "transfer-empty";
  cell.colSpan = 6;
  cell.textContent = message;
  row.append(cell);
  transferRecordsBody.append(row);
}

function saveTransferRecords(records) {
  try {
    localStorage.setItem(TRANSFERS_STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    showToast("Transfers data ಉಳಿಸಲಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return false;
  }
}

function deleteTransferRecord(id) {
  const records = getTransferRecords();
  if (records === null) {
    return;
  }
  if (saveTransferRecords(records.filter((record) => record.id !== id))) {
    renderTransferRecords();
    showToast("Transfer ದಾಖಲೆ ಅಳಿಸಲಾಗಿದೆ.");
  }
}

function getWatchedBusinesses() {
  try {
    const savedBusinesses = localStorage.getItem(WATCHED_BUSINESSES_STORAGE_KEY);
    if (savedBusinesses === null) {
      return [];
    }

    const businesses = JSON.parse(savedBusinesses);
    if (
      !Array.isArray(businesses) ||
      businesses.some((business) =>
        !business ||
        typeof business.id !== "string" ||
        typeof business.businessName !== "string" ||
        typeof business.ownerName !== "string" ||
        typeof business.category !== "string" ||
        typeof business.contactNumber !== "string" ||
        typeof business.monthlyRevenue !== "number"
      )
    ) {
      throw new Error("Invalid watched business records");
    }
    return businesses;
  } catch {
    showToast("Watch Business data ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return null;
  }
}

function renderWatchedBusinesses() {
  const businesses = getWatchedBusinesses();
  watchedBusinessRecordsBody.replaceChildren();

  if (businesses === null) {
    addWatchedBusinessTableMessage("ದಾಖಲೆಗಳನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.");
    return;
  }
  if (businesses.length === 0) {
    addWatchedBusinessTableMessage("ಇನ್ನೂ ಯಾವುದೇ Business ದಾಖಲೆಗಳಿಲ್ಲ.");
    return;
  }

  businesses.forEach((business) => {
    const row = document.createElement("tr");
    [
      business.businessName,
      business.ownerName,
      business.category,
      business.contactNumber,
    ].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    const revenueCell = document.createElement("td");
    revenueCell.textContent = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(business.monthlyRevenue);
    row.append(revenueCell);

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "watched-business-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete business: ${business.businessName}`);
    deleteButton.addEventListener("click", () => deleteWatchedBusiness(business.id));
    actionCell.append(deleteButton);
    row.append(actionCell);
    watchedBusinessRecordsBody.append(row);
  });
}

function addWatchedBusinessTableMessage(message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.className = "watched-business-empty";
  cell.colSpan = 6;
  cell.textContent = message;
  row.append(cell);
  watchedBusinessRecordsBody.append(row);
}

function saveWatchedBusinesses(businesses) {
  try {
    localStorage.setItem(WATCHED_BUSINESSES_STORAGE_KEY, JSON.stringify(businesses));
    return true;
  } catch {
    showToast("Watch Business data ಉಳಿಸಲಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return false;
  }
}

function deleteWatchedBusiness(id) {
  const businesses = getWatchedBusinesses();
  if (businesses === null) {
    return;
  }
  if (saveWatchedBusinesses(businesses.filter((business) => business.id !== id))) {
    renderWatchedBusinesses();
    showToast("Business ದಾಖಲೆ ಅಳಿಸಲಾಗಿದೆ.");
  }
}

function getRechargeRecords() {
  try {
    const savedRecords = localStorage.getItem(RECHARGE_BUSINESSES_STORAGE_KEY);
    if (savedRecords === null) {
      return [];
    }

    const records = JSON.parse(savedRecords);
    if (
      !Array.isArray(records) ||
      records.some((record) =>
        !record ||
        typeof record.id !== "string" ||
        typeof record.businessName !== "string" ||
        typeof record.rechargeType !== "string" ||
        typeof record.mobileAccountNumber !== "string" ||
        typeof record.amount !== "number" ||
        typeof record.date !== "string"
      )
    ) {
      throw new Error("Invalid recharge records");
    }
    return records;
  } catch {
    showToast("Recharge Business data ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return null;
  }
}

function renderRechargeRecords() {
  const records = getRechargeRecords();
  rechargeRecordsBody.replaceChildren();

  if (records === null) {
    addRechargeTableMessage("ದಾಖಲೆಗಳನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.");
    return;
  }
  if (records.length === 0) {
    addRechargeTableMessage("ಇನ್ನೂ ಯಾವುದೇ Recharge ದಾಖಲೆಗಳಿಲ್ಲ.");
    return;
  }

  records.forEach((record) => {
    const row = document.createElement("tr");
    [
      record.date,
      record.businessName,
      record.rechargeType,
      record.mobileAccountNumber,
    ].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    const amountCell = document.createElement("td");
    amountCell.textContent = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(record.amount);
    row.append(amountCell);

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "recharge-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute(
      "aria-label",
      `Delete recharge for ${record.businessName}`,
    );
    deleteButton.addEventListener("click", () => deleteRechargeRecord(record.id));
    actionCell.append(deleteButton);
    row.append(actionCell);
    rechargeRecordsBody.append(row);
  });
}

function addRechargeTableMessage(message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.className = "recharge-empty";
  cell.colSpan = 6;
  cell.textContent = message;
  row.append(cell);
  rechargeRecordsBody.append(row);
}

function saveRechargeRecords(records) {
  try {
    localStorage.setItem(RECHARGE_BUSINESSES_STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    showToast("Recharge Business data ಉಳಿಸಲಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return false;
  }
}

function deleteRechargeRecord(id) {
  const records = getRechargeRecords();
  if (records === null) {
    return;
  }
  if (saveRechargeRecords(records.filter((record) => record.id !== id))) {
    renderRechargeRecords();
    showToast("Recharge ದಾಖಲೆ ಅಳಿಸಲಾಗಿದೆ.");
  }
}

function getStockRecords() {
  try {
    const savedRecords = localStorage.getItem(STOCK_STORAGE_KEY);
    if (savedRecords === null) {
      return [];
    }

    const records = JSON.parse(savedRecords);
    if (
      !Array.isArray(records) ||
      records.some((record) =>
        !record ||
        typeof record.id !== "string" ||
        typeof record.productName !== "string" ||
        typeof record.category !== "string" ||
        typeof record.quantity !== "number" ||
        typeof record.unitPrice !== "number" ||
        typeof record.supplier !== "string" ||
        typeof record.date !== "string"
      )
    ) {
      throw new Error("Invalid stock records");
    }
    return records;
  } catch {
    showToast("Stock data ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return null;
  }
}

function renderStockRecords() {
  const records = getStockRecords();
  stockRecordsBody.replaceChildren();

  if (records === null) {
    addStockTableMessage("ದಾಖಲೆಗಳನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.");
    return;
  }
  if (records.length === 0) {
    addStockTableMessage("ಇನ್ನೂ ಯಾವುದೇ Stock ದಾಖಲೆಗಳಿಲ್ಲ.");
    return;
  }

  records.forEach((record) => {
    const row = document.createElement("tr");
    [record.productName, record.category].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    const quantityCell = document.createElement("td");
    quantityCell.textContent = new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 3,
    }).format(record.quantity);
    row.append(quantityCell);

    const unitPriceCell = document.createElement("td");
    unitPriceCell.textContent = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(record.unitPrice);
    row.append(unitPriceCell);

    [record.supplier, record.date].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "stock-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete stock item: ${record.productName}`);
    deleteButton.addEventListener("click", () => deleteStockRecord(record.id));
    actionCell.append(deleteButton);
    row.append(actionCell);
    stockRecordsBody.append(row);
  });
}

function addStockTableMessage(message) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.className = "stock-empty";
  cell.colSpan = 7;
  cell.textContent = message;
  row.append(cell);
  stockRecordsBody.append(row);
}

function saveStockRecords(records) {
  try {
    localStorage.setItem(STOCK_STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    showToast("Stock data ಉಳಿಸಲಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.");
    return false;
  }
}

function deleteStockRecord(id) {
  const records = getStockRecords();
  if (records === null) {
    return;
  }
  if (saveStockRecords(records.filter((record) => record.id !== id))) {
    renderStockRecords();
    showToast("Stock ದಾಖಲೆ ಅಳಿಸಲಾಗಿದೆ.");
  }
}

function formatReportCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

function appendReportRow(body, values) {
  const row = document.createElement("tr");
  values.forEach((value) => {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.append(cell);
  });
  body.append(row);
}

function appendReportMessage(body, message, columnCount) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.className = "report-empty";
  cell.colSpan = columnCount;
  cell.textContent = message;
  row.append(cell);
  body.append(row);
}

function renderMonthlyReport() {
  const selectedMonth = reportMonthInput.value;
  const incomeRecords = getIncomeRecords();
  const expenseRecords = getExpenseRecords();
  const bankAccounts = getBankAccounts();
  const cashRecords = getCashRecords();
  const walletRecords = getWalletRecords();
  const transferRecords = getTransferRecords();
  const watchedBusinesses = getWatchedBusinesses();
  const rechargeRecords = getRechargeRecords();
  const stockRecords = getStockRecords();
  const allRecordSets = [
    incomeRecords,
    expenseRecords,
    bankAccounts,
    cashRecords,
    walletRecords,
    transferRecords,
    watchedBusinesses,
    rechargeRecords,
    stockRecords,
  ];

  monthlyIncomeTotal.textContent = "—";
  monthlyExpensesTotal.textContent = "—";
  monthlyNetBalance.textContent = "—";
  monthlyRecordCount.textContent = "—";
  monthlyReportRecordsBody.replaceChildren();
  reportSnapshotsBody.replaceChildren();

  if (!selectedMonth) {
    appendReportMessage(monthlyReportRecordsBody, "ವರದಿ ನೋಡಲು ತಿಂಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.", 4);
    appendReportMessage(reportSnapshotsBody, "ವರದಿ ನೋಡಲು ತಿಂಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.", 3);
    return;
  }

  if (allRecordSets.some((records) => records === null)) {
    appendReportMessage(
      monthlyReportRecordsBody,
      "ಒಂದು ಅಥವಾ ಹೆಚ್ಚು module ದಾಖಲೆಗಳನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. Browser storage ಪರಿಶೀಲಿಸಿ.",
      4,
    );
    appendReportMessage(reportSnapshotsBody, "Snapshot ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.", 3);
    return;
  }

  const rows = [];
  currentMonthlyReportRows = [];
  currentMonthlyReportSummary = null;
  const monthlyIncomeRecords = incomeRecords.filter((record) =>
    record.date.slice(0, 7) === selectedMonth
  );
  const monthlyExpenseRecords = expenseRecords.filter((record) =>
    record.date.slice(0, 7) === selectedMonth
  );
  const monthlyCashRecords = cashRecords.filter((record) =>
    record.date.slice(0, 7) === selectedMonth
  );
  const monthlyWalletRecords = walletRecords.filter((record) =>
    record.date.slice(0, 7) === selectedMonth
  );
  const monthlyTransferRecords = transferRecords.filter((record) =>
    record.date.slice(0, 7) === selectedMonth
  );
  const monthlyRechargeRecords = rechargeRecords.filter((record) =>
    record.date.slice(0, 7) === selectedMonth
  );
  const monthlyStockRecords = stockRecords.filter((record) =>
    record.date.slice(0, 7) === selectedMonth
  );

  monthlyIncomeRecords.forEach((record) => {
    rows.push({
      date: record.date,
      module: "Income",
      details: `${record.category} — ${record.description}`,
      value: record.amount,
    });
  });
  monthlyExpenseRecords.forEach((record) => {
    rows.push({
      date: record.date,
      module: "Expenses",
      details: `${record.category} — ${record.description}`,
      value: record.amount,
    });
  });
  monthlyCashRecords.forEach((record) => {
    rows.push({
      date: record.date,
      module: "Cash",
      details: `${record.category} — ${record.description}`,
      value: record.amount,
    });
  });
  monthlyWalletRecords.forEach((record) => {
    rows.push({
      date: record.date,
      module: "Wallet",
      details: `${record.walletName} — ${record.description}`,
      value: record.amount,
    });
  });
  monthlyTransferRecords.forEach((record) => {
    rows.push({
      date: record.date,
      module: "Transfers",
      details: `${record.fromAccount} → ${record.toAccount} — ${record.description}`,
      value: record.amount,
    });
  });
  monthlyRechargeRecords.forEach((record) => {
    rows.push({
      date: record.date,
      module: "Recharge Business",
      details: `${record.businessName} — ${record.rechargeType} — ${record.mobileAccountNumber}`,
      value: record.amount,
    });
  });
  monthlyStockRecords.forEach((record) => {
    rows.push({
      date: record.date,
      module: "Stock Management",
      details: `${record.productName} — ${record.category} — ${record.quantity} × ${formatReportCurrency(record.unitPrice)}`,
      value: record.quantity * record.unitPrice,
    });
  });
  rows.sort((first, second) => second.date.localeCompare(first.date));

  const cashIncome = monthlyCashRecords
    .filter((record) => record.category === "Cash In")
    .reduce((total, record) => total + record.amount, 0);
  const cashExpenses = monthlyCashRecords
    .filter((record) => record.category === "Cash Out")
    .reduce((total, record) => total + record.amount, 0);
  const totalIncome = monthlyIncomeRecords
    .reduce((total, record) => total + record.amount, 0) + cashIncome;
  const totalExpenses = monthlyExpenseRecords
    .reduce((total, record) => total + record.amount, 0) + cashExpenses;

  monthlyIncomeTotal.textContent = formatReportCurrency(totalIncome);
  monthlyExpensesTotal.textContent = formatReportCurrency(totalExpenses);
  monthlyNetBalance.textContent = formatReportCurrency(totalIncome - totalExpenses);
  monthlyRecordCount.textContent = String(rows.length);
  currentMonthlyReportRows = rows;
  currentMonthlyReportSummary = {
    month: selectedMonth,
    income: totalIncome,
    expenses: totalExpenses,
    netBalance: totalIncome - totalExpenses,
    recordCount: rows.length,
  };

  if (rows.length === 0) {
    appendReportMessage(monthlyReportRecordsBody, "ಆಯ್ದ ತಿಂಗಳಲ್ಲಿ ದಾಖಲೆಗಳಿಲ್ಲ.", 4);
  } else {
    rows.forEach((record) => {
      appendReportRow(monthlyReportRecordsBody, [
        record.module,
        record.date,
        record.details,
        formatReportCurrency(record.value),
      ]);
    });
  }

  function escapeCsvValue(value) {
    let text = String(value ?? "");
    if (/^[=+\-@]/.test(text)) {
      text = `'${text}`;
    }
    return `"${text.replace(/"/g, '""')}"`;
  }

  function downloadMonthlyCsv() {
    if (!currentMonthlyReportSummary || currentMonthlyReportRows.length === 0) {
      showToast("Export ಮಾಡಲು selected month ನಲ್ಲಿ ದಾಖಲೆಗಳಿಲ್ಲ.");
      return;
    }

    const csvRows = [
      ["ARONA Monthly Report", currentMonthlyReportSummary.month],
      ["Monthly Income", currentMonthlyReportSummary.income],
      ["Monthly Expenses", currentMonthlyReportSummary.expenses],
      ["Net Balance", currentMonthlyReportSummary.netBalance],
      ["Record Count", currentMonthlyReportSummary.recordCount],
      [],
      ["Module", "Date", "Record", "Amount / Value"],
      ...currentMonthlyReportRows.map((record) => [
        record.module,
        record.date,
        record.details,
        record.value,
      ]),
    ];

    const csv = csvRows
      .map((row) => row.map(escapeCsvValue).join(","))
      .join("\r\n");
    const blob = new Blob([`\ufeff${csv}`], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ARONA-${currentMonthlyReportSummary.month}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("CSV report download ಆಗಿದೆ.");
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function exportMonthlyPdf() {
    if (!currentMonthlyReportSummary || currentMonthlyReportRows.length === 0) {
      showToast("PDF export ಮಾಡಲು selected month ನಲ್ಲಿ ದಾಖಲೆಗಳಿಲ್ಲ.");
      return;
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showToast("PDF window block ಆಗಿದೆ. Popup permission enable ಮಾಡಿ.");
      return;
    }
    printWindow.opener = null;

    const tableRows = currentMonthlyReportRows
      .map((record) => `
        <tr>
          <td>${escapeHtml(record.module)}</td>
          <td>${escapeHtml(record.date)}</td>
          <td>${escapeHtml(record.details)}</td>
          <td>${escapeHtml(formatReportCurrency(record.value))}</td>
        </tr>
      `)
      .join("");

    printWindow.document.write(`
      <!doctype html>
      <html lang="kn">
        <head>
          <meta charset="utf-8">
          <title>ARONA Monthly Report - ${escapeHtml(currentMonthlyReportSummary.month)}</title>
          <style>
            body { margin: 32px; color: #172033; font-family: Arial, sans-serif; }
            h1 { margin-bottom: 4px; }
            p { color: #697386; }
            .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 24px 0; }
            .card { padding: 14px; border: 1px solid #dbe2ec; border-radius: 8px; }
            .card span { display: block; color: #697386; font-size: 12px; }
            .card strong { display: block; margin-top: 6px; font-size: 18px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { padding: 9px; border: 1px solid #dbe2ec; text-align: left; vertical-align: top; }
            th { background: #eef2ff; }
            @media print {
              body { margin: 12mm; }
              .summary { break-inside: avoid; }
              tr { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <h1>ARONA Monthly Report</h1>
          <p>Month: ${escapeHtml(currentMonthlyReportSummary.month)}</p>
          <section class="summary">
            <div class="card"><span>Monthly Income</span><strong>${escapeHtml(formatReportCurrency(currentMonthlyReportSummary.income))}</strong></div>
            <div class="card"><span>Monthly Expenses</span><strong>${escapeHtml(formatReportCurrency(currentMonthlyReportSummary.expenses))}</strong></div>
            <div class="card"><span>Net Balance</span><strong>${escapeHtml(formatReportCurrency(currentMonthlyReportSummary.netBalance))}</strong></div>
            <div class="card"><span>Record Count</span><strong>${currentMonthlyReportSummary.recordCount}</strong></div>
          </section>
          <table>
            <thead><tr><th>Module</th><th>Date</th><th>Record</th><th>Amount / Value</th></tr></thead>
            <tbody>${tableRows}</tbody>
          </table>
          <script>window.onload = () => window.print();<\/script>
        </body>
      </html>
    `);
    printWindow.document.close();
    showToast("PDF print dialog ತೆರೆಯುತ್ತಿದೆ. Save as PDF ಆಯ್ಕೆಮಾಡಿ.");
  }

  window.downloadMonthlyCsv = downloadMonthlyCsv;
  window.exportMonthlyPdf = exportMonthlyPdf;

  let snapshotCount = 0;
  bankAccounts.forEach((account) => {
    appendReportRow(reportSnapshotsBody, [
      "Bank Accounts",
      `${account.bankName} — ${account.accountHolder} — ${account.accountType} — ${account.accountNumber}`,
      `Opening Balance: ${formatReportCurrency(account.openingBalance)}`,
    ]);
    snapshotCount += 1;
  });
  watchedBusinesses.forEach((business) => {
    appendReportRow(reportSnapshotsBody, [
      "Watch Business",
      `${business.businessName} — ${business.ownerName} — ${business.category}`,
      `Monthly Revenue: ${formatReportCurrency(business.monthlyRevenue)}`,
    ]);
    snapshotCount += 1;
  });
  if (snapshotCount === 0) {
    appendReportMessage(reportSnapshotsBody, "ಪ್ರಸ್ತುತ snapshot ದಾಖಲೆಗಳಿಲ್ಲ.", 3);
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");

  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("visible");
  }, 2400);
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = usernameInput.value.trim();
  const password = passwordInput.value;

  if (!loginForm.checkValidity()) {
    loginForm.reportValidity();
    return;
  }

  const submitButton = loginForm.querySelector("button[type='submit']");
  submitButton.disabled = true;
  submitButton.textContent = "Signing in...";

  try {
    await signInWithEmailAndPassword(auth, email, password);
    loginError.textContent = "";
  } catch (error) {
    loginError.textContent = getAuthErrorMessage(error.code);
    passwordInput.select();
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Login to ARONA";
  }
});

passwordToggle.addEventListener("click", () => {
  const isPasswordHidden = passwordInput.type === "password";
  passwordInput.type = isPasswordHidden ? "text" : "password";
  passwordToggle.textContent = isPasswordHidden ? "Hide" : "Show";
  passwordToggle.setAttribute(
    "aria-label",
    isPasswordHidden ? "Hide password" : "Show password",
  );
});

logoutButton.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    showToast(getAuthErrorMessage(error.code));
  }
});

document.querySelectorAll("[data-module]").forEach((button) => {
  button.addEventListener("click", () => {
    const moduleName = button.dataset.module;

    if (moduleName === "Dashboard") {
      showDashboardModule();
      showToast("Dashboard ಈಗ ತೆರೆದಿದೆ.");
      return;
    }

    if (moduleName === "Income" || moduleName === "Add Income") {
      showIncomeModule();
      return;
    }

    if (moduleName === "Expenses" || moduleName === "Add Expense") {
      showExpensesModule();
      return;
    }

    if (moduleName === "Bank Accounts") {
      showBankAccountsModule();
      return;
    }

    if (moduleName === "Cash") {
      showCashModule();
      return;
    }

    if (moduleName === "Wallet") {
      showWalletModule();
      return;
    }

    if (moduleName === "Transfers") {
      showTransfersModule();
      return;
    }

    if (moduleName === "Watch Business") {
      showWatchBusinessModule();
      return;
    }

    if (moduleName === "Recharge Business") {
      showRechargeBusinessModule();
      return;
    }

    if (moduleName === "Stock Management") {
      showStockManagementModule();
      return;
    }

    if (moduleName === "Monthly Reports") {
      showMonthlyReportsModule();
      return;
    }

    showToast(`${moduleName} module ಮುಂದಿನ ಹಂತದಲ್ಲಿ ಸೇರಿಸಲಾಗುತ್ತದೆ.`);
  });
});

incomeDateInput.value = getLocalDateValue();
incomeForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!incomeForm.reportValidity()) {
    return;
  }

  const records = getIncomeRecords();
  if (records === null) {
    return;
  }

  const formData = new FormData(incomeForm);
  const record = {
    id: window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    date: formData.get("date").toString(),
    category: formData.get("category").toString(),
    description: formData.get("description").toString().trim(),
    amount: Number(formData.get("amount")),
  };
  if (!Number.isFinite(record.amount) || record.amount <= 0 || !record.description) {
    showToast("ಸರಿಯಾದ ಆದಾಯದ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.");
    return;
  }

  records.unshift(record);
  if (saveIncomeRecords(records)) {
    incomeForm.reset();
    incomeDateInput.value = getLocalDateValue();
    renderIncomeRecords();
    showToast("Income ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ.");
  }
});

expenseDateInput.value = getLocalDateValue();
expensesForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!expensesForm.reportValidity()) {
    return;
  }

  const records = getExpenseRecords();
  if (records === null) {
    return;
  }

  const formData = new FormData(expensesForm);
  const record = {
    id: window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    date: formData.get("date").toString(),
    category: formData.get("category").toString(),
    description: formData.get("description").toString().trim(),
    amount: Number(formData.get("amount")),
  };
  if (!Number.isFinite(record.amount) || record.amount <= 0 || !record.description) {
    showToast("ಸರಿಯಾದ ಖರ್ಚಿನ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.");
    return;
  }

  records.unshift(record);
  if (saveExpenseRecords(records)) {
    expensesForm.reset();
    expenseDateInput.value = getLocalDateValue();
    renderExpenseRecords();
    showToast("Expense ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ.");
  }
});

bankAccountForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!bankAccountForm.reportValidity()) {
    return;
  }

  const accounts = getBankAccounts();
  if (accounts === null) {
    return;
  }

  const formData = new FormData(bankAccountForm);
  const account = {
    id: window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    bankName: formData.get("bankName").toString().trim(),
    accountNumber: formData.get("accountNumber").toString().trim(),
    accountHolder: formData.get("accountHolder").toString().trim(),
    accountType: formData.get("accountType").toString(),
    openingBalance: Number(formData.get("openingBalance")),
  };
  if (
    !account.bankName ||
    !account.accountNumber ||
    !account.accountHolder ||
    !Number.isFinite(account.openingBalance) ||
    account.openingBalance < 0
  ) {
    showToast("ಸರಿಯಾದ Bank Account ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.");
    return;
  }

  accounts.unshift(account);
  if (saveBankAccounts(accounts)) {
    bankAccountForm.reset();
    renderBankAccounts();
    showToast("Bank Account ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ.");
  }
});

cashDateInput.value = getLocalDateValue();
cashForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!cashForm.reportValidity()) {
    return;
  }

  const records = getCashRecords();
  if (records === null) {
    return;
  }

  const formData = new FormData(cashForm);
  const record = {
    id: window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    date: formData.get("date").toString(),
    category: formData.get("category").toString(),
    description: formData.get("description").toString().trim(),
    amount: Number(formData.get("amount")),
  };
  if (!Number.isFinite(record.amount) || record.amount <= 0 || !record.description) {
    showToast("ಸರಿಯಾದ Cash ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.");
    return;
  }

  records.unshift(record);
  if (saveCashRecords(records)) {
    cashForm.reset();
    cashDateInput.value = getLocalDateValue();
    renderCashRecords();
    showToast("Cash ದಾಖಲೆ ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ.");
  }
});

walletDateInput.value = getLocalDateValue();
walletForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!walletForm.reportValidity()) {
    return;
  }

  const records = getWalletRecords();
  if (records === null) {
    return;
  }

  const formData = new FormData(walletForm);
  const record = {
    id: window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    date: formData.get("date").toString(),
    walletName: formData.get("walletName").toString().trim(),
    description: formData.get("description").toString().trim(),
    amount: Number(formData.get("amount")),
  };
  if (
    !record.walletName ||
    !record.description ||
    !Number.isFinite(record.amount) ||
    record.amount <= 0
  ) {
    showToast("ಸರಿಯಾದ Wallet ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.");
    return;
  }

  records.unshift(record);
  if (saveWalletRecords(records)) {
    walletForm.reset();
    walletDateInput.value = getLocalDateValue();
    renderWalletRecords();
    showToast("Wallet ದಾಖಲೆ ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ.");
  }
});

transferDateInput.value = getLocalDateValue();
transferForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!transferForm.reportValidity()) {
    return;
  }

  const records = getTransferRecords();
  if (records === null) {
    return;
  }

  const formData = new FormData(transferForm);
  const record = {
    id: window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    date: formData.get("date").toString(),
    fromAccount: formData.get("fromAccount").toString().trim(),
    toAccount: formData.get("toAccount").toString().trim(),
    description: formData.get("description").toString().trim(),
    amount: Number(formData.get("amount")),
  };
  if (
    !record.fromAccount ||
    !record.toAccount ||
    record.fromAccount.toLowerCase() === record.toAccount.toLowerCase() ||
    !record.description ||
    !Number.isFinite(record.amount) ||
    record.amount <= 0
  ) {
    showToast("ಸರಿಯಾದ Transfer ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ; From ಮತ್ತು To accounts ಬೇರೆ ಇರಲಿ.");
    return;
  }

  records.unshift(record);
  if (saveTransferRecords(records)) {
    transferForm.reset();
    transferDateInput.value = getLocalDateValue();
    renderTransferRecords();
    showToast("Transfer ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ.");
  }
});

watchedBusinessForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!watchedBusinessForm.reportValidity()) {
    return;
  }

  const businesses = getWatchedBusinesses();
  if (businesses === null) {
    return;
  }

  const formData = new FormData(watchedBusinessForm);
  const business = {
    id: window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    businessName: formData.get("businessName").toString().trim(),
    ownerName: formData.get("ownerName").toString().trim(),
    category: formData.get("category").toString(),
    contactNumber: formData.get("contactNumber").toString().trim(),
    monthlyRevenue: Number(formData.get("monthlyRevenue")),
  };
  if (
    !business.businessName ||
    !business.ownerName ||
    !business.category ||
    !business.contactNumber ||
    !Number.isFinite(business.monthlyRevenue) ||
    business.monthlyRevenue < 0
  ) {
    showToast("ಸರಿಯಾದ Business ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.");
    return;
  }

  businesses.unshift(business);
  if (saveWatchedBusinesses(businesses)) {
    watchedBusinessForm.reset();
    renderWatchedBusinesses();
    showToast("Business ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ.");
  }
});

rechargeDateInput.value = getLocalDateValue();
rechargeForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!rechargeForm.reportValidity()) {
    return;
  }

  const records = getRechargeRecords();
  if (records === null) {
    return;
  }

  const formData = new FormData(rechargeForm);
  const record = {
    id: window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    businessName: formData.get("businessName").toString().trim(),
    rechargeType: formData.get("rechargeType").toString(),
    mobileAccountNumber: formData.get("mobileAccountNumber").toString().trim(),
    amount: Number(formData.get("amount")),
    date: formData.get("date").toString(),
  };
  if (
    !record.businessName ||
    !record.rechargeType ||
    !record.mobileAccountNumber ||
    !Number.isFinite(record.amount) ||
    record.amount <= 0 ||
    !record.date
  ) {
    showToast("ಸರಿಯಾದ Recharge ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.");
    return;
  }

  records.unshift(record);
  if (saveRechargeRecords(records)) {
    rechargeForm.reset();
    rechargeDateInput.value = getLocalDateValue();
    renderRechargeRecords();
    showToast("Recharge ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ.");
  }
});

stockDateInput.value = getLocalDateValue();
stockForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!stockForm.reportValidity()) {
    return;
  }

  const records = getStockRecords();
  if (records === null) {
    return;
  }

  const formData = new FormData(stockForm);
  const record = {
    id: window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    productName: formData.get("productName").toString().trim(),
    category: formData.get("category").toString(),
    quantity: Number(formData.get("quantity")),
    unitPrice: Number(formData.get("unitPrice")),
    supplier: formData.get("supplier").toString().trim(),
    date: formData.get("date").toString(),
  };
  if (
    !record.productName ||
    !record.category ||
    !Number.isFinite(record.quantity) ||
    record.quantity <= 0 ||
    !Number.isFinite(record.unitPrice) ||
    record.unitPrice < 0 ||
    !record.supplier ||
    !record.date
  ) {
    showToast("ಸರಿಯಾದ Stock ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.");
    return;
  }

  records.unshift(record);
  if (saveStockRecords(records)) {
    stockForm.reset();
    stockDateInput.value = getLocalDateValue();
    renderStockRecords();
    showToast("Stock ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ.");
  }
});

reportMonthInput.value = getLocalDateValue().slice(0, 7);
reportMonthInput.addEventListener("change", renderMonthlyReport);
exportCsvButton.addEventListener("click", () => window.downloadMonthlyCsv());
exportPdfButton.addEventListener("click", () => window.exportMonthlyPdf());

setPersistence(auth, browserLocalPersistence)
  .then(() => {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        startCloudStorageSync(user);
        showDashboard();
      } else {
        if (cloudUnsubscribe) {
          cloudUnsubscribe();
          cloudUnsubscribe = null;
        }
        showLogin();
      }
    });
  })
  .catch((error) => {
    loginError.textContent = getAuthErrorMessage(error.code);
  });
