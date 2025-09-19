import Time "mo:base/Time";
import Principal "mo:base/Principal";

module {
    // User and Authentication Types
    public type Role = {
        #Admin;
        #User;
        #Auditor;
    };

    public type User = {
        id: Nat;
        principal: Principal;
        role: Role;
        name: Text;
        email: Text;
        createdAt: Time.Time;
        isActive: Bool;
    };

    // Transaction Types
    public type TransactionType = {
        #Transfer;
        #Mint;
        #Burn;
        #Swap;
        #Stake;
        #Unstake;
        #Other: Text;
    };

    public type TransactionStatus = {
        #Pending;
        #Confirmed;
        #Failed;
        #Cancelled;
    };

    public type TokenType = {
        #ICP;
        #ICRC1: Text; // Token canister ID
        #Other: Text; // Custom token identifier
    };

    public type Transaction = {
        id: Nat;
        hash: Text; // Transaction hash
        fromAddress: Text;
        toAddress: Text;
        amount: Nat; // Amount in smallest unit (e.g., e8s for ICP)
        tokenType: TokenType;
        transactionType: TransactionType;
        status: TransactionStatus;
        blockHeight: ?Nat; // Block number where transaction was included
        timestamp: Time.Time;
        fee: Nat; // Transaction fee
        memo: ?Text; // Optional memo/note
        createdBy: Principal; // Who recorded this transaction
        confirmedAt: ?Time.Time;
        failureReason: ?Text;
    };

    // Wallet/Address Types
    public type WalletType = {
        #InternetIdentity;
        #Ledger;
        #Plug;
        #Stoic;
        #Other: Text;
    };

    public type Wallet = {
        id: Nat;
        address: Text;
        walletType: WalletType;
        owner: Principal;
        walletLabel: ?Text; // Optional label for the wallet
        createdAt: Time.Time;
        isActive: Bool;
        totalTransactions: Nat;
        lastTransactionAt: ?Time.Time;
    };

    // Balance Tracking
    public type Balance = {
        walletId: Nat;
        tokenType: TokenType;
        amount: Nat;
        lastUpdated: Time.Time;
    };

    // Search and Filter Types
    public type TransactionFilter = {
        fromAddress: ?Text;
        toAddress: ?Text;
        tokenType: ?TokenType;
        transactionType: ?TransactionType;
        status: ?TransactionStatus;
        dateFrom: ?Time.Time;
        dateTo: ?Time.Time;
        minAmount: ?Nat;
        maxAmount: ?Nat;
    };

    public type WalletFilter = {
        owner: ?Principal;
        walletType: ?WalletType;
        isActive: ?Bool;
    };

    // Pagination Types
    public type PaginationParams = {
        page: Nat;
        pageSize: Nat;
    };

    public type PaginatedResult<T> = {
        data: [T];
        total: Nat;
        page: Nat;
        pageSize: Nat;
        totalPages: Nat;
    };

    // Statistics Types
    public type TransactionStats = {
        totalTransactions: Nat;
        totalVolume: Nat; // Total transaction volume in base currency
        pendingTransactions: Nat;
        confirmedTransactions: Nat;
        failedTransactions: Nat;
        averageTransactionSize: Nat;
        topTokensByVolume: [(TokenType, Nat)];
    };

    public type WalletStats = {
        totalWallets: Nat;
        activeWallets: Nat;
        walletsByType: [(WalletType, Nat)];
        totalBalances: [(TokenType, Nat)];
    };

    // Audit and Logging Types
    public type AuditAction = {
        #CreateTransaction;
        #UpdateTransaction;
        #CreateWallet;
        #UpdateWallet;
        #ViewTransaction;
        #ViewWallet;
    };

    public type AuditLog = {
        id: Nat;
        action: AuditAction;
        entityType: Text;
        entityId: Nat;
        userId: Principal;
        timestamp: Time.Time;
        details: Text;
    };

    // API Response Types
    public type ApiResponse<T> = {
        #success: T;
        #error: Text;
    };

    // Blockchain Integration Types
    public type BlockchainNetwork = {
        #InternetComputer;
        #Bitcoin;
        #Ethereum;
        #Other: Text;
    };

    public type ExternalTransaction = {
        network: BlockchainNetwork;
        hash: Text;
        blockHeight: Nat;
        confirmations: Nat;
        timestamp: Time.Time;
        fromAddress: Text;
        toAddress: Text;
        amount: Text; // String representation for large numbers
        fee: Text;
    };
}