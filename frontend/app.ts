// Blockchain Transaction Tracker Frontend - TypeScript Version
// ICP Integration and UI Management

// Access the globals from UMD bundles
declare global {
  interface Window {
    ICP: {
      HttpAgent: any;
      Actor: any;
      IDL: any;
      Principal: any;
    };
  }
}

// Import types
type BackendActor = import("./types").BackendActor;
type User = import("./types").User;
type Transaction = import("./types").Transaction;
type Wallet = import("./types").Wallet;
type SystemStats = import("./types").SystemStats;
type ConnectionStatus = import("./types").ConnectionStatus;
type ToastType = import("./types").ToastType;
type SectionName = import("./types").SectionName;
type TransactionDisplay = import("./types").TransactionDisplay;
type WalletDisplay = import("./types").WalletDisplay;
type Role = import("./types").Role;
type TokenType = import("./types").TokenType;
type TransactionType = import("./types").TransactionType;
type TransactionStatus = import("./types").TransactionStatus;
type WalletType = import("./types").WalletType;
type Result<T, E> = import("./types").Result<T, E>;

// Use the global objects
const HttpAgent = (window as any).HttpAgent || (window as any).ICP?.HttpAgent;
const Actor = (window as any).Actor || (window as any).ICP?.Actor;
const IDL = (window as any).IDL || (window as any).ICP?.IDL;
const Principal = (window as any).Principal || (window as any).ICP?.Principal;

// Global state
let canisterActor: BackendActor | null = null;
let isConnected: boolean = false;
let currentUser: User | null = null;
let systemStats: SystemStats | null = null;

// Configuration
const CANISTER_ID: string =
  window.location.hostname === "localhost"
    ? "yvo33-jqaaa-aaaaf-qbxra-cai" // Your deployed backend canister
    : "yvo33-jqaaa-aaaaf-qbxra-cai"; // Your deployed backend canister

const HOST: string =
  window.location.hostname === "localhost"
    ? "http://127.0.0.1:4943"
    : "https://ic0.app";

// IDL Interface Definition
const createIDL = ({ IDL }: { IDL: any }) => {
  const Role = IDL.Variant({
    Admin: IDL.Null,
    User: IDL.Null,
    Auditor: IDL.Null,
  });

  const User = IDL.Record({
    id: IDL.Nat,
    principal: IDL.Principal,
    role: Role,
    name: IDL.Text,
    email: IDL.Text,
    createdAt: IDL.Int,
    isActive: IDL.Bool,
  });

  const WalletType = IDL.Variant({
    InternetIdentity: IDL.Null,
    Ledger: IDL.Null,
    Plug: IDL.Null,
    Stoic: IDL.Null,
    Other: IDL.Text,
  });

  const TokenType = IDL.Variant({
    ICP: IDL.Null,
    ICRC1: IDL.Text,
    Other: IDL.Text,
  });

  const TransactionType = IDL.Variant({
    Transfer: IDL.Null,
    Mint: IDL.Null,
    Burn: IDL.Null,
    Swap: IDL.Null,
    Stake: IDL.Null,
    Unstake: IDL.Null,
    Other: IDL.Text,
  });

  const TransactionStatus = IDL.Variant({
    Pending: IDL.Null,
    Confirmed: IDL.Null,
    Failed: IDL.Null,
    Cancelled: IDL.Null,
  });

  const Wallet = IDL.Record({
    id: IDL.Nat,
    address: IDL.Text,
    walletType: WalletType,
    owner: IDL.Principal,
    walletLabel: IDL.Opt(IDL.Text),
    createdAt: IDL.Int,
    isActive: IDL.Bool,
    totalTransactions: IDL.Nat,
    lastTransactionAt: IDL.Opt(IDL.Int),
  });

  const Transaction = IDL.Record({
    id: IDL.Nat,
    hash: IDL.Text,
    fromAddress: IDL.Text,
    toAddress: IDL.Text,
    amount: IDL.Nat,
    tokenType: TokenType,
    transactionType: TransactionType,
    status: TransactionStatus,
    blockHeight: IDL.Opt(IDL.Nat),
    timestamp: IDL.Int,
    fee: IDL.Nat,
    memo: IDL.Opt(IDL.Text),
    createdBy: IDL.Principal,
    confirmedAt: IDL.Opt(IDL.Int),
    failureReason: IDL.Opt(IDL.Text),
  });

  const Result = (ok: any, err: any) => IDL.Variant({ ok: ok, err: err });

  return IDL.Service({
    whoami: IDL.Func([], [IDL.Principal], ["query"]),
    healthCheck: IDL.Func([], [IDL.Bool], ["query"]),
    registerUser: IDL.Func(
      [Role, IDL.Text, IDL.Text],
      [Result(User, IDL.Text)],
      []
    ),
    createWallet: IDL.Func(
      [IDL.Text, WalletType, IDL.Opt(IDL.Text)],
      [Result(Wallet, IDL.Text)],
      []
    ),
    getWallet: IDL.Func([IDL.Nat], [IDL.Opt(Wallet)], ["query"]),
    getUserWallets: IDL.Func([], [IDL.Vec(Wallet)], ["query"]),
    recordTransaction: IDL.Func(
      [
        IDL.Text,
        IDL.Text,
        IDL.Nat,
        TokenType,
        TransactionType,
        IDL.Opt(IDL.Text),
        IDL.Opt(IDL.Nat),
        IDL.Opt(IDL.Text),
      ],
      [Result(Transaction, IDL.Text)],
      []
    ),
    getTransaction: IDL.Func([IDL.Nat], [IDL.Opt(Transaction)], ["query"]),
    getAllTransactions: IDL.Func([], [IDL.Vec(Transaction)], ["query"]),
    getTransactionsByAddress: IDL.Func(
      [IDL.Text],
      [IDL.Vec(Transaction)],
      ["query"]
    ),
    getTransactionsByStatus: IDL.Func(
      [TransactionStatus],
      [IDL.Vec(Transaction)],
      ["query"]
    ),
    confirmTransaction: IDL.Func(
      [IDL.Nat, IDL.Nat],
      [Result(Transaction, IDL.Text)],
      []
    ),
    failTransaction: IDL.Func(
      [IDL.Nat, IDL.Text],
      [Result(Transaction, IDL.Text)],
      []
    ),
    getSystemStats: IDL.Func(
      [],
      [
        IDL.Record({
          totalTransactions: IDL.Nat,
          totalWallets: IDL.Nat,
          totalUsers: IDL.Nat,
          pendingTransactions: IDL.Nat,
          confirmedTransactions: IDL.Nat,
          failedTransactions: IDL.Nat,
          totalVolume: IDL.Nat,
        }),
      ],
      ["query"]
    ),
  });
};

// Initialize application
document.addEventListener("DOMContentLoaded", async (): Promise<void> => {
  setupNavigation();
  setupForms();
  setupWalletConnect();
  await initializeConnection();
  await loadInitialData();
  initializeCharts();
});

// Connection Management
async function initializeConnection(): Promise<void> {
  try {
    updateConnectionStatus("connecting", "Connecting to ICP...");

    const agent = new HttpAgent({ host: HOST });

    // Only fetch root key for local development
    if (HOST.includes("127.0.0.1") || HOST.includes("localhost")) {
      await agent.fetchRootKey();
    }

    canisterActor = Actor.createActor(createIDL, {
      agent,
      canisterId: CANISTER_ID,
    }) as BackendActor;

    // Test connection with health check
    const healthCheck = await canisterActor.healthCheck();
    if (healthCheck) {
      isConnected = true;
      updateConnectionStatus("connected", "Connected to ICP");
      updateCanisterInfo(CANISTER_ID);
    } else {
      throw new Error("Health check failed");
    }
  } catch (error) {
    console.error("Connection failed:", error);
    isConnected = false;
    updateConnectionStatus("error", "Failed to connect to ICP");
    showToast("Failed to connect to backend", "error");
  }
}

function updateConnectionStatus(
  status: ConnectionStatus,
  message: string
): void {
  const statusElement = document.getElementById("connection-status");
  const statusIcon = document.getElementById("status-icon");
  const statusText = document.getElementById("status-text");

  if (!statusElement || !statusIcon || !statusText) return;

  statusElement.className = "connection-status";
  statusIcon.className = "fas fa-circle";
  statusText.textContent = message;

  const indicator = statusElement.querySelector(".status-indicator");
  if (indicator) {
    indicator.className = `status-indicator ${status}`;
  }
}

function updateCanisterInfo(canisterId: string): void {
  const canisterInfo = document.getElementById("canister-info");
  if (!canisterInfo) return;

  if (
    canisterId &&
    canisterId !== "YOUR_LOCAL_CANISTER_ID" &&
    canisterId !== "YOUR_MAINNET_CANISTER_ID"
  ) {
    canisterInfo.textContent = `Canister: ${canisterId}`;
  } else {
    canisterInfo.innerHTML =
      '<span style="color: var(--error-color);">⚠️ Please configure your canister ID</span>';
  }
}

// Data Loading
async function loadInitialData(): Promise<void> {
  if (!isConnected || !canisterActor) return;

  try {
    showLoading(true);

    // Load system stats
    await loadSystemStats();

    // Try to get current user info
    await getCurrentUser();

    // Load initial dashboard data
    if (getCurrentSection() === "dashboard") {
      await loadDashboardData();
    }
  } catch (error) {
    console.error("Error loading initial data:", error);
    showToast("Error loading data", "error");
  } finally {
    showLoading(false);
  }
}

async function loadSystemStats(): Promise<void> {
  if (!canisterActor) return;

  try {
    systemStats = await canisterActor.getSystemStats();
    updateStatsDisplay();
  } catch (error) {
    console.error("Error loading system stats:", error);
  }
}

async function getCurrentUser(): Promise<void> {
  if (!canisterActor) return;

  try {
    const principal = await canisterActor.whoami();
    updateProfileDisplay(principal);
  } catch (error) {
    console.error("Error getting current user:", error);
  }
}

async function loadDashboardData(): Promise<void> {
  try {
    // Display recent activity and upcoming events
    displayRecentActivity();
    displayUpcomingEvents();

    // If connected to backend, also load transaction data
    if (canisterActor) {
      const transactions = await canisterActor.getAllTransactions();
      const recentTransactions = transactions.slice(-5).reverse();
      // You can still display recent transactions if needed
    }
  } catch (error) {
    console.error("Error loading dashboard data:", error);
  }
}

// Navigation
function setupNavigation(): void {
  const navLinks = document.querySelectorAll<HTMLAnchorElement>(".nav-link");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");

  navLinks.forEach((link) => {
    link.addEventListener("click", (e: Event) => {
      e.preventDefault();
      const section = link.dataset.section as SectionName;
      showSection(section);

      // Update active nav link
      navLinks.forEach((l) => l.classList.remove("active"));
      link.classList.add("active");

      // Close mobile menu
      navMenu?.classList.remove("active");
    });
  });

  // Mobile menu toggle
  navToggle?.addEventListener("click", () => {
    navMenu?.classList.toggle("active");
  });
}

function showSection(sectionName: SectionName): void {
  const sections = document.querySelectorAll<HTMLElement>(".content-section");
  sections.forEach((section) => section.classList.remove("active"));

  const targetSection = document.getElementById(sectionName);
  if (targetSection) {
    targetSection.classList.add("active");
    loadSectionData(sectionName);
  }
}

function getCurrentSection(): SectionName {
  const activeSection = document.querySelector(".content-section.active");
  return activeSection ? (activeSection.id as SectionName) : "dashboard";
}

async function loadSectionData(sectionName: SectionName): Promise<void> {
  if (!isConnected) return;

  try {
    switch (sectionName) {
      case "dashboard":
        await loadDashboardData();
        break;
      case "budget":
        await loadBudgetAnalytics();
        break;
      case "transactions":
        await loadAllTransactions();
        // Also refresh merged audit timeline content when viewing transactions
        await loadAuditTrail();
        break;
      case "events":
        await loadEvents();
        break;
      case "citizens":
        await loadCitizensData();
        break;
      case "profile":
        await getCurrentUser();
        break;
    }
  } catch (error) {
    console.error(`Error loading ${sectionName} data:`, error);
    showToast(`Error loading ${sectionName} data`, "error");
  }
}

// Display Functions
function updateStatsDisplay(): void {
  if (!systemStats) return;

  const totalTxElement = document.getElementById("total-transactions");
  const confirmedTxElement = document.getElementById("confirmed-transactions");
  const pendingTxElement = document.getElementById("pending-transactions");
  const walletsElement = document.getElementById("total-wallets");

  if (totalTxElement)
    totalTxElement.textContent = systemStats.totalTransactions.toString();
  if (confirmedTxElement)
    confirmedTxElement.textContent =
      systemStats.confirmedTransactions.toString();
  if (pendingTxElement)
    pendingTxElement.textContent = systemStats.pendingTransactions.toString();
  if (walletsElement)
    walletsElement.textContent = systemStats.totalWallets.toString();
}

function displayRecentTransactions(transactions: Transaction[]): void {
  const container = document.getElementById("recent-transactions");
  if (!container) return;

  container.innerHTML = "";

  if (transactions.length === 0) {
    container.innerHTML =
      '<p class="text-muted text-center">No transactions found</p>';
    return;
  }

  transactions.forEach((tx) => {
    const txElement = createTransactionElement(tx);
    container.appendChild(txElement);
  });
}

function createTransactionElement(tx: Transaction): HTMLElement {
  const div = document.createElement("div");
  div.className = "transaction-item";

  const statusDisplay = getTransactionStatusDisplay(tx);
  const amount = Number(tx.amount) / 100000000; // Convert from e8s to ICP
  const tokenType = Object.keys(tx.tokenType)[0];
  const txType = Object.keys(tx.transactionType)[0];

  div.innerHTML = `
    <div class="transaction-details">
      <div class="transaction-hash">${tx.hash}</div>
      <div class="transaction-addresses">
        <span class="address">${truncateAddress(tx.fromAddress)}</span>
        <i class="fas fa-arrow-right"></i>
        <span class="address">${truncateAddress(tx.toAddress)}</span>
      </div>
      <div class="transaction-type">${txType}</div>
    </div>
    <div class="transaction-meta">
      <div class="transaction-amount">${amount.toFixed(8)} ${tokenType}</div>
      <span class="status-badge ${statusDisplay.statusClass}">${
    statusDisplay.statusText
  }</span>
    </div>
  `;

  return div;
}

function getTransactionStatusDisplay(tx: Transaction): TransactionDisplay {
  const statusClass = `status-${
    "Pending" in tx.status
      ? "pending"
      : "Confirmed" in tx.status
      ? "confirmed"
      : "failed"
  }`;
  const statusText = Object.keys(tx.status)[0];
  const amount = Number(tx.amount) / 100000000;
  const tokenType = Object.keys(tx.tokenType)[0];
  const txType = Object.keys(tx.transactionType)[0];

  return { statusClass, statusText, amount, tokenType, txType };
}

async function loadAllTransactions(): Promise<void> {
  if (!canisterActor) return;

  try {
    showLoading(true);
    const transactions = await canisterActor.getAllTransactions();
    displayTransactionsList(transactions);
  } catch (error) {
    console.error("Error loading transactions:", error);
    showToast("Error loading transactions", "error");
  } finally {
    showLoading(false);
  }
}

function displayTransactionsList(transactions: Transaction[]): void {
  const container = document.getElementById("transactions-list");
  if (!container) return;

  container.innerHTML = "";

  if (transactions.length === 0) {
    container.innerHTML =
      '<p class="text-muted text-center">No transactions found</p>';
    return;
  }

  // Sort by timestamp (newest first)
  transactions.sort((a, b) => Number(b.timestamp) - Number(a.timestamp));

  transactions.forEach((tx) => {
    const txElement = createTransactionElement(tx);
    container.appendChild(txElement);
  });
}

async function loadUserWallets(): Promise<void> {
  if (!canisterActor) return;

  try {
    showLoading(true);
    const wallets = await canisterActor.getUserWallets();
    displayWallets(wallets);
  } catch (error) {
    console.error("Error loading wallets:", error);
    showToast("Error loading wallets", "error");
  } finally {
    showLoading(false);
  }
}

function displayWallets(wallets: Wallet[]): void {
  const container = document.getElementById("wallets-grid");
  if (!container) return;

  container.innerHTML = "";

  if (wallets.length === 0) {
    container.innerHTML =
      '<p class="text-muted text-center">No wallets found</p>';
    return;
  }

  wallets.forEach((wallet) => {
    const walletElement = createWalletElement(wallet);
    container.appendChild(walletElement);
  });
}

function createWalletElement(wallet: Wallet): HTMLElement {
  const div = document.createElement("div");
  div.className = "wallet-card";

  const display = getWalletDisplay(wallet);

  div.innerHTML = `
    <div class="wallet-header">
      <div class="wallet-label">${display.label}</div>
      <div class="wallet-type">${display.walletType}</div>
    </div>
    <div class="wallet-address">${wallet.address}</div>
    <div class="wallet-stats">
      <div class="wallet-stat">
        <strong>${wallet.totalTransactions}</strong>
        <div class="text-small text-muted">Transactions</div>
      </div>
      <div class="wallet-stat text-right">
        <strong>${display.lastTransaction}</strong>
        <div class="text-small text-muted">Last Activity</div>
      </div>
    </div>
  `;

  return div;
}

function getWalletDisplay(wallet: Wallet): WalletDisplay {
  const walletType = Object.keys(wallet.walletType)[0];
  const label =
    wallet.walletLabel.length > 0
      ? wallet.walletLabel[0]
      : `Wallet ${wallet.id}`;
  const lastTransaction =
    wallet.lastTransactionAt.length > 0
      ? new Date(
          Number(wallet.lastTransactionAt[0]) / 1000000
        ).toLocaleDateString()
      : "Never";

  return { walletType, label, lastTransaction };
}

function updateProfileDisplay(principal: any): void {
  const container = document.getElementById("profile-info");
  if (!container) return;

  container.innerHTML = `
    <h3>Account Information</h3>
    <div class="profile-field">
      <label>Principal ID:</label>
      <div class="profile-value" style="font-family: monospace; font-size: 0.9em; word-break: break-all;">
        ${principal.toString()}
      </div>
    </div>
    <div class="profile-field">
      <label>Status:</label>
      <div class="profile-value">
        ${
          isConnected
            ? '<span style="color: var(--success-color);">✅ Connected</span>'
            : '<span style="color: var(--error-color);">❌ Disconnected</span>'
        }
      </div>
    </div>
  `;
}

// Form Handling
function setupForms(): void {
  const registerForm = document.getElementById(
    "register-form"
  ) as HTMLFormElement;
  const transactionForm = document.getElementById(
    "transaction-form"
  ) as HTMLFormElement;
  const walletForm = document.getElementById("wallet-form") as HTMLFormElement;

  registerForm?.addEventListener("submit", handleUserRegistration);
  transactionForm?.addEventListener("submit", handleTransactionRecord);
  walletForm?.addEventListener("submit", handleWalletCreation);
}

async function handleUserRegistration(e: Event): Promise<void> {
  e.preventDefault();

  if (!isConnected || !canisterActor) {
    showToast("Not connected to backend", "error");
    return;
  }

  const roleSelect = document.getElementById(
    "role-select"
  ) as HTMLSelectElement;
  const nameInput = document.getElementById("user-name") as HTMLInputElement;
  const emailInput = document.getElementById("user-email") as HTMLInputElement;

  const role: Role = { [roleSelect.value as keyof Role]: null } as Role;
  const name = nameInput.value;
  const email = emailInput.value;

  try {
    showLoading(true);
    const result = await canisterActor.registerUser(role, name, email);

    if ("ok" in result) {
      showToast("User registered successfully!", "success");
      currentUser = result.ok;
      updateProfileDisplay(result.ok.principal);
      (e.target as HTMLFormElement).reset();
    } else {
      showToast(`Registration failed: ${result.err}`, "error");
    }
  } catch (error) {
    console.error("Registration error:", error);
    showToast("Registration failed", "error");
  } finally {
    showLoading(false);
  }
}

async function handleTransactionRecord(e: Event): Promise<void> {
  e.preventDefault();

  if (!isConnected || !canisterActor) {
    showToast("Not connected to backend", "error");
    return;
  }

  const form = e.target as HTMLFormElement;
  const formData = new FormData(form);

  const fromAddress = (
    document.getElementById("from-address") as HTMLInputElement
  ).value;
  const toAddress = (document.getElementById("to-address") as HTMLInputElement)
    .value;
  const amount = BigInt(
    Math.floor(
      parseFloat(
        (document.getElementById("amount") as HTMLInputElement).value
      ) * 100000000
    )
  );
  const tokenTypeSelect = document.getElementById(
    "token-type"
  ) as HTMLSelectElement;
  const transactionTypeSelect = document.getElementById(
    "transaction-type"
  ) as HTMLSelectElement;
  const blockHeightInput = document.getElementById(
    "block-height"
  ) as HTMLInputElement;
  const hashInput = document.getElementById("tx-hash") as HTMLInputElement;
  const memoTextarea = document.getElementById("memo") as HTMLTextAreaElement;

  const tokenType: TokenType = {
    [tokenTypeSelect.value as keyof TokenType]: null,
  } as TokenType;
  const transactionType: TransactionType = {
    [transactionTypeSelect.value as keyof TransactionType]: null,
  } as TransactionType;
  const blockHeight = blockHeightInput.value
    ? [BigInt(blockHeightInput.value)]
    : [];
  const hash = hashInput.value ? [hashInput.value] : [];
  const memo = memoTextarea.value ? [memoTextarea.value] : [];

  try {
    showLoading(true);
    const result = await canisterActor.recordTransaction(
      fromAddress,
      toAddress,
      amount,
      tokenType,
      transactionType,
      hash,
      blockHeight,
      memo
    );

    if ("ok" in result) {
      showToast("Transaction recorded successfully!", "success");
      closeModal("record-transaction-modal");
      form.reset();

      // Refresh data
      await loadSystemStats();
      if (getCurrentSection() === "transactions") {
        await loadAllTransactions();
      } else if (getCurrentSection() === "dashboard") {
        await loadDashboardData();
      }
    } else {
      showToast(`Transaction recording failed: ${result.err}`, "error");
    }
  } catch (error) {
    console.error("Transaction recording error:", error);
    showToast("Transaction recording failed", "error");
  } finally {
    showLoading(false);
  }
}

async function handleWalletCreation(e: Event): Promise<void> {
  e.preventDefault();

  if (!isConnected || !canisterActor) {
    showToast("Not connected to backend", "error");
    return;
  }

  const form = e.target as HTMLFormElement;
  const addressInput = document.getElementById(
    "wallet-address"
  ) as HTMLInputElement;
  const typeSelect = document.getElementById(
    "wallet-type"
  ) as HTMLSelectElement;
  const labelInput = document.getElementById(
    "wallet-label"
  ) as HTMLInputElement;

  const address = addressInput.value;
  const walletType: WalletType = {
    [typeSelect.value as keyof WalletType]: null,
  } as WalletType;
  const label = labelInput.value ? [labelInput.value] : [];

  try {
    showLoading(true);
    const result = await canisterActor.createWallet(address, walletType, label);

    if ("ok" in result) {
      showToast("Wallet created successfully!", "success");
      closeModal("add-wallet-modal");
      form.reset();

      // Refresh data
      await loadSystemStats();
      if (getCurrentSection() === "wallets") {
        await loadUserWallets();
      }
    } else {
      showToast(`Wallet creation failed: ${result.err}`, "error");
    }
  } catch (error) {
    console.error("Wallet creation error:", error);
    showToast("Wallet creation failed", "error");
  } finally {
    showLoading(false);
  }
}

// Filter Functions
async function applyFilters(): Promise<void> {
  if (!isConnected || !canisterActor) return;

  const statusFilter = (
    document.getElementById("status-filter") as HTMLSelectElement
  ).value;
  const addressFilter = (
    document.getElementById("address-filter") as HTMLInputElement
  ).value;

  try {
    showLoading(true);
    let transactions: Transaction[];

    if (statusFilter) {
      const status: TransactionStatus = {
        [statusFilter as keyof TransactionStatus]: null,
      } as TransactionStatus;
      transactions = await canisterActor.getTransactionsByStatus(status);
    } else if (addressFilter) {
      transactions = await canisterActor.getTransactionsByAddress(
        addressFilter
      );
    } else {
      transactions = await canisterActor.getAllTransactions();
    }

    displayTransactionsList(transactions);
  } catch (error) {
    console.error("Error applying filters:", error);
    showToast("Error applying filters", "error");
  } finally {
    showLoading(false);
  }
}

function clearFilters(): void {
  const statusFilter = document.getElementById(
    "status-filter"
  ) as HTMLSelectElement;
  const addressFilter = document.getElementById(
    "address-filter"
  ) as HTMLInputElement;

  statusFilter.value = "";
  addressFilter.value = "";
  loadAllTransactions();
}

// Modal Functions
function openModal(modalId: string): void {
  const modal = document.getElementById(modalId);
  modal?.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeModal(modalId: string): void {
  const modal = document.getElementById(modalId);
  modal?.classList.remove("active");
  document.body.style.overflow = "";
}

// Close modal when clicking outside
document.addEventListener("click", (e: Event) => {
  const target = e.target as HTMLElement;
  if (target.classList.contains("modal")) {
    closeModal(target.id);
  }
});

// Loading Overlay
function showLoading(show: boolean): void {
  const overlay = document.getElementById("loading-overlay");
  if (!overlay) return;

  if (show) {
    overlay.classList.add("active");
  } else {
    overlay.classList.remove("active");
  }
}

// Toast Notifications
function showToast(message: string, type: ToastType = "success"): void {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  const icon =
    type === "success"
      ? "check-circle"
      : type === "error"
      ? "exclamation-circle"
      : "info-circle";

  toast.innerHTML = `
    <i class="fas fa-${icon}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Auto remove after 5 seconds
  setTimeout(() => {
    toast.remove();
  }, 5000);

  // Remove on click
  toast.addEventListener("click", () => {
    toast.remove();
  });
}

// Utility Functions
function truncateAddress(
  address: string,
  start: number = 8,
  end: number = 8
): string {
  if (address.length <= start + end) return address;
  return `${address.slice(0, start)}...${address.slice(-end)}`;
}

function formatTimestamp(timestamp: bigint): string {
  return new Date(Number(timestamp) / 1000000).toLocaleString();
}

function formatAmount(amount: bigint, decimals: number = 8): string {
  return (Number(amount) / Math.pow(10, decimals)).toFixed(decimals);
}

// eSihagBa Specific Functions

// Wallet Connect Setup
function setupWalletConnect(): void {
  const walletBtn = document.getElementById("wallet-connect-btn");
  walletBtn?.addEventListener("click", () => {
    // Wallet connection logic will be implemented here
    showToast("Wallet connection feature coming soon!", "info");
  });
}

// Chart Initialization
function initializeCharts(): void {
  initializeBudgetUtilizationChart();
  initializeBudgetAllocationChart();
  initializeMonthlyExpenditureChart();
  initializeCategoryDistributionChart();
}

function initializeBudgetUtilizationChart(): void {
  const ctx = document.getElementById(
    "budgetUtilizationChart"
  ) as HTMLCanvasElement;
  if (!ctx) return;

  new (window as any).Chart(ctx, {
    type: "bar",
    data: {
      labels: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
      datasets: [
        {
          label: "Budget Utilization",
          data: [
            200000, 180000, 220000, 190000, 210000, 195000, 0, 0, 0, 0, 0, 0,
          ],
          backgroundColor: "#1a237e",
          borderColor: "#283593",
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (value) {
              return "₱" + Number(value).toLocaleString();
            },
          },
        },
      },
    },
  });
}

function initializeBudgetAllocationChart(): void {
  const ctx = document.getElementById(
    "budgetAllocationChart"
  ) as HTMLCanvasElement;
  if (!ctx) return;

  new (window as any).Chart(ctx, {
    type: "doughnut",
    data: {
      labels: [
        "Infrastructure",
        "Social Services",
        "Education",
        "Health",
        "Administration",
      ],
      datasets: [
        {
          data: [800000, 600000, 400000, 350000, 350000],
          backgroundColor: [
            "#1a237e",
            "#283593",
            "#5c6bc0",
            "#43a047",
            "#ff9800",
          ],
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });
}

function initializeMonthlyExpenditureChart(): void {
  const ctx = document.getElementById(
    "monthlyExpenditureChart"
  ) as HTMLCanvasElement;
  if (!ctx) return;

  new (window as any).Chart(ctx, {
    type: "line",
    data: {
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      datasets: [
        {
          label: "Monthly Expenditure",
          data: [200000, 180000, 220000, 190000, 210000, 195000],
          borderColor: "#1a237e",
          backgroundColor: "rgba(26, 35, 126, 0.1)",
          tension: 0.4,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (value) {
              return "₱" + Number(value).toLocaleString();
            },
          },
        },
      },
    },
  });
}

function initializeCategoryDistributionChart(): void {
  const ctx = document.getElementById(
    "categoryDistributionChart"
  ) as HTMLCanvasElement;
  if (!ctx) return;

  new (window as any).Chart(ctx, {
    type: "bar",
    data: {
      labels: [
        "Infrastructure",
        "Social Services",
        "Education",
        "Health",
        "Administration",
      ],
      datasets: [
        {
          label: "Budget Distribution",
          data: [800000, 600000, 400000, 350000, 350000],
          backgroundColor: [
            "#1a237e",
            "#283593",
            "#5c6bc0",
            "#43a047",
            "#ff9800",
          ],
        },
      ],
    },
    options: {
      responsive: true,
      indexAxis: "y",
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            callback: function (value) {
              return "₱" + Number(value).toLocaleString();
            },
          },
        },
      },
    },
  });
}

// New Section Data Loading Functions
async function loadBudgetAnalytics(): Promise<void> {
  // Simulate loading budget analytics data
  showToast("Budget analytics loaded successfully", "success");
}

async function loadAuditTrail(): Promise<void> {
  const container = document.getElementById("audit-timeline");
  if (!container) return;

  // Sample audit trail data
  const auditItems = [
    {
      user: "Admin User",
      timestamp: new Date().toLocaleString(),
      action: "Budget allocation approved",
      details: "Infrastructure budget increased by ₱50,000",
      severity: "success",
    },
    {
      user: "Auditor",
      timestamp: new Date(Date.now() - 3600000).toLocaleString(),
      action: "Transaction verified",
      details: "Transaction #TX001 verified on blockchain",
      severity: "success",
    },
    {
      user: "System",
      timestamp: new Date(Date.now() - 7200000).toLocaleString(),
      action: "Budget threshold warning",
      details: "Social services budget 80% utilized",
      severity: "warning",
    },
  ];

  container.innerHTML = auditItems
    .map(
      (item) => `
    <div class="timeline-item ${item.severity}">
      <div>
        <strong>${item.user}</strong> - ${item.action}
        <br>
        <small class="text-muted">${item.timestamp}</small>
        <br>
        ${item.details}
      </div>
    </div>
  `
    )
    .join("");
}

async function loadEvents(): Promise<void> {
  // Events section is under development
  showToast("Event management features coming soon", "info");
}

async function loadCitizensData(): Promise<void> {
  // Citizens portal data loading
  showToast("Citizens portal data loaded", "success");
}

// Activity Timeline for Dashboard
function displayRecentActivity(): void {
  const container = document.getElementById("recent-activity");
  if (!container) return;

  const activities = [
    {
      icon: "bi-check-circle",
      action: "Budget allocation approved",
      details: "Infrastructure project funding approved",
      timestamp: "2 hours ago",
      severity: "success",
    },
    {
      icon: "bi-file-text",
      action: "New transaction recorded",
      details: "Payment to contractor XYZ",
      timestamp: "4 hours ago",
      severity: "default",
    },
    {
      icon: "bi-shield-check",
      action: "Blockchain verification complete",
      details: "Transaction TX001 verified",
      timestamp: "6 hours ago",
      severity: "success",
    },
  ];

  container.innerHTML = activities
    .map(
      (activity) => `
    <div class="timeline-item ${activity.severity}">
      <div>
        <i class="${activity.icon} me-2"></i>
        <strong>${activity.action}</strong>
        <br>
        <small class="text-muted">${activity.timestamp}</small>
        <br>
        ${activity.details}
      </div>
    </div>
  `
    )
    .join("");
}

// Upcoming Events for Dashboard
function displayUpcomingEvents(): void {
  const container = document.getElementById("upcoming-events");
  if (!container) return;

  const events = [
    {
      name: "Barangay Assembly",
      date: "2025-01-15",
      budget: "₱25,000",
      status: "Approved",
    },
    {
      name: "Infrastructure Review",
      date: "2025-01-20",
      budget: "₱15,000",
      status: "Planned",
    },
    {
      name: "Community Health Day",
      date: "2025-01-25",
      budget: "₱30,000",
      status: "Ongoing",
    },
  ];

  container.innerHTML = events
    .map(
      (event) => `
    <div class="d-flex justify-content-between align-items-center mb-2 p-2 border rounded">
      <div>
        <strong>${event.name}</strong>
        <br>
        <small class="text-muted">${event.date}</small>
      </div>
      <div class="text-end">
        <div>${event.budget}</div>
        <span class="badge bg-primary">${event.status}</span>
      </div>
    </div>
  `
    )
    .join("");
}

// Global functions for HTML onclick handlers
declare global {
  interface Window {
    showSection: (section: SectionName) => void;
    openModal: (modalId: string) => void;
    closeModal: (modalId: string) => void;
    applyFilters: () => Promise<void>;
    clearFilters: () => void;
  }
}

window.showSection = showSection;
window.openModal = openModal;
window.closeModal = closeModal;
window.applyFilters = applyFilters;
window.clearFilters = clearFilters;
