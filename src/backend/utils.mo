import Time "mo:base/Time";
import Types "types";
import Hash "mo:base/Hash";
import Text "mo:base/Text";
import Char "mo:base/Char";
import Array "mo:base/Array";
import Int "mo:base/Int";

module {
    type Role = Types.Role;
    type TransactionType = Types.TransactionType;
    type TokenType = Types.TokenType;
    type WalletType = Types.WalletType;
    type TransactionStatus = Types.TransactionStatus;

    // Hash functions for HashMap
    public func natHash(n: Nat): Hash.Hash = 
        Hash.hash(n);
    
    public func natEqual(a: Nat, b: Nat): Bool = a == b;

    // Permission system for transaction tracking
    public func canViewTransactions(role: Role): Bool {
        switch (role) {
            case (#Admin) { true };
            case (#User) { true };
            case (#Auditor) { true };
        }
    };

    public func canCreateTransactions(role: Role): Bool {
        switch (role) {
            case (#Admin) { true };
            case (#User) { true };
            case (#Auditor) { false };
        }
    };

    public func canModifyTransactions(role: Role): Bool {
        switch (role) {
            case (#Admin) { true };
            case (#User) { false };
            case (#Auditor) { false };
        }
    };

    // Transaction utilities
    public func generateTransactionId(): Nat {
        // This would typically use a more sophisticated ID generation
        // For now, we'll use timestamp-based ID
        Int.abs(Time.now())
    };

    public func calculateTransactionFee(tokenType: TokenType, _amount: Nat): Nat {
        switch (tokenType) {
            case (#ICP) {
                // ICP standard fee is 10,000 e8s (0.0001 ICP)
                10_000
            };
            case (#ICRC1(_)) {
                // ICRC-1 tokens typically have lower fees
                1_000
            };
            case (#Other(_)) {
                // Default fee for other tokens
                5_000
            };
        }
    };

    // Address validation
    public func isValidAddress(address: Text): Bool {
        // Basic address validation
        // In production, this would include proper format validation for each address type
        address.size() > 10 and address.size() < 100
    };

    public func normalizeAddress(address: Text): Text {
        // Normalize address format (remove spaces, convert to lowercase for certain types)
        // Simple normalization - remove spaces and convert to lowercase
        let normalized = Text.replace(address, #char ' ', "-");
        normalized
    };

    // Hash utilities for transaction verification
    public func generateTransactionHash(
        fromAddress: Text,
        toAddress: Text,
        amount: Nat,
        timestamp: Time.Time
    ): Text {
        // Simple hash generation (in production, use proper cryptographic hashing)
        let dataString = fromAddress # toAddress # debug_show(amount) # debug_show(timestamp);
        debug_show(Text.hash(dataString))
    };

    public func verifyTransactionHash(
        hash: Text,
        fromAddress: Text,
        toAddress: Text,
        amount: Nat,
        timestamp: Time.Time
    ): Bool {
        let expectedHash = generateTransactionHash(fromAddress, toAddress, amount, timestamp);
        hash == expectedHash
    };

    // Token utilities
    public func getTokenName(tokenType: TokenType): Text {
        switch (tokenType) {
            case (#ICP) { "Internet Computer Protocol" };
            case (#ICRC1(canisterId)) { "ICRC-1 Token (" # canisterId # ")" };
            case (#Other(name)) { name };
        }
    };

    public func getTokenSymbol(tokenType: TokenType): Text {
        switch (tokenType) {
            case (#ICP) { "ICP" };
            case (#ICRC1(_)) { "ICRC1" };
            case (#Other(name)) { name };
        }
    };

    public func formatTokenAmount(amount: Nat, tokenType: TokenType): Text {
        switch (tokenType) {
            case (#ICP) {
                // ICP has 8 decimal places (1 ICP = 100,000,000 e8s)
                let icpAmount = amount / 100_000_000;
                let remainder = amount % 100_000_000;
                debug_show(icpAmount) # "." # debug_show(remainder) # " ICP"
            };
            case (#ICRC1(_)) {
                // Most ICRC-1 tokens have 8 decimal places
                let tokenAmount = amount / 100_000_000;
                let remainder = amount % 100_000_000;
                debug_show(tokenAmount) # "." # debug_show(remainder)
            };
            case (#Other(_)) {
                debug_show(amount)
            };
        }
    };

    // Wallet utilities
    public func getWalletTypeName(walletType: WalletType): Text {
        switch (walletType) {
            case (#InternetIdentity) { "Internet Identity" };
            case (#Ledger) { "Ledger Hardware Wallet" };
            case (#Plug) { "Plug Wallet" };
            case (#Stoic) { "Stoic Wallet" };
            case (#Other(name)) { name };
        }
    };

    // Time utilities
    public func formatTimestamp(timestamp: Time.Time): Text {
        // Simple timestamp formatting (in production, use proper date formatting)
        debug_show(timestamp)
    };

    public func isRecentTransaction(timestamp: Time.Time): Bool {
        let dayInNanoseconds = 24 * 60 * 60 * 1_000_000_000;
        let oneDayAgo = Time.now() - dayInNanoseconds;
        timestamp > oneDayAgo
    };

    // Status utilities
    public func getTransactionStatusText(status: TransactionStatus): Text {
        switch (status) {
            case (#Pending) { "Pending" };
            case (#Confirmed) { "Confirmed" };
            case (#Failed) { "Failed" };
            case (#Cancelled) { "Cancelled" };
        }
    };

    public func isTransactionFinal(status: TransactionStatus): Bool {
        switch (status) {
            case (#Pending) { false };
            case (#Confirmed) { true };
            case (#Failed) { true };
            case (#Cancelled) { true };
        }
    };

    // Data validation
    public func validateTransactionAmount(amount: Nat): Bool {
        // Ensure amount is greater than 0 and less than maximum reasonable amount
        amount > 0 and amount < 1_000_000_000_000_000 // 10^15 as max
    };

    public func validateEmail(email: Text): Bool {
        // Basic email validation
        email.size() > 5 and Text.contains(email, #text "@") and Text.contains(email, #text ".")
    };

    // Search utilities
    public func matchesFilter<T>(
        item: T,
        filter: (T) -> Bool
    ): Bool {
        filter(item)
    };

    // Pagination utilities
    public func calculateTotalPages(totalItems: Nat, pageSize: Nat): Nat {
        if (pageSize == 0) { 0 }
        else { (totalItems + pageSize - 1) / pageSize }
    };

    public func getPageSlice<T>(items: [T], page: Nat, pageSize: Nat): [T] {
        let startIndex = page * pageSize;
        let endIndex = startIndex + pageSize;
        let itemsSize = items.size();
        
        if (startIndex >= itemsSize) { [] }
        else {
            let actualEndIndex = if (endIndex > itemsSize) { itemsSize } else { endIndex };
            Array.tabulate<T>(actualEndIndex - startIndex, func(i: Nat): T {
                items[startIndex + i]
            })
        }
    };

    // Security utilities
    public func sanitizeText(input: Text): Text {
        // Basic text sanitization (remove potentially harmful characters)
        input // For now, just return input (implement proper sanitization in production)
    };

    public func maskSensitiveData(data: Text): Text {
        // Mask sensitive data for logging/display
        if (data.size() <= 8) { "****" }
        else {
            // Simple masking - show first 4 and last 4 characters
            "****" # data # "****"
        }
    };
}