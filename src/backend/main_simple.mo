import Debug "mo:base/Debug";
import Time "mo:base/Time";
import Array "mo:base/Array";
import HashMap "mo:base/HashMap";
import Principal "mo:base/Principal";
import Result "mo:base/Result";
import Iter "mo:base/Iter";
import Int "mo:base/Int";
import Hash "mo:base/Hash";

persistent actor BlockchainTransactionTracker {
    
    // Simple types for deployment
    type Transaction = {
        id: Nat;
        hash: Text;
        fromAddress: Text;
        toAddress: Text;
        amount: Nat;
        timestamp: Time.Time;
    };

    // Simple stable state
    private var nextTransactionId: Nat = 1;
    private var transactionsEntries: [(Nat, Transaction)] = [];
    private var transactions = HashMap.HashMap<Nat, Transaction>(100, func(a: Nat, b: Nat): Bool { a == b }, func(n: Nat): Hash.Hash { Hash.hash(n) });

    // Upgrade hooks
    system func preupgrade() {
        transactionsEntries := Iter.toArray(transactions.entries());
    };

    system func postupgrade() {
        transactions := HashMap.fromIter<Nat, Transaction>(transactionsEntries.vals(), transactionsEntries.size(), func(a: Nat, b: Nat): Bool { a == b }, func(n: Nat): Hash.Hash { Hash.hash(n) });
        transactionsEntries := [];
    };

    // Simple health check
    public query func healthCheck(): async Bool {
        true
    };

    // Simple whoami function
    public query func whoami(): async Text {
        "Blockchain Transaction Tracker v1.0"
    };

    // Simple transaction recording (without authentication for now)
    public func recordTransaction(
        fromAddress: Text,
        toAddress: Text,
        amount: Nat,
        hash: Text
    ): async Result.Result<Transaction, Text> {
        
        let newTransaction: Transaction = {
            id = nextTransactionId;
            hash = hash;
            fromAddress = fromAddress;
            toAddress = toAddress;
            amount = amount;
            timestamp = Time.now();
        };

        transactions.put(nextTransactionId, newTransaction);
        nextTransactionId += 1;
        #ok(newTransaction)
    };

    // Get transaction
    public query func getTransaction(id: Nat): async ?Transaction {
        transactions.get(id)
    };

    // Get all transactions
    public query func getAllTransactions(): async [Transaction] {
        Iter.toArray(transactions.vals())
    };

    // Get system stats
    public query func getSystemStats(): async {
        totalTransactions: Nat;
    } {
        {
            totalTransactions = transactions.size();
        }
    };
}
