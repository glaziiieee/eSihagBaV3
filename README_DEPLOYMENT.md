# 🚀 ICP Mainnet Deployment Guide

This guide will help you deploy your Blockchain Transaction Tracker to the Internet Computer Protocol (ICP) mainnet.

## 📋 Prerequisites

### 1. Install DFX SDK

**Windows (Recommended - Use WSL):**

```bash
# Install WSL first, then:
sh -ci "$(curl -fsSL https://sdk.dfinity.org/install.sh)"
```

**Alternative for Windows (Native):**

- Download from [DFINITY SDK Releases](https://github.com/dfinity/sdk/releases)

**Linux/macOS:**

```bash
sh -ci "$(curl -fsSL https://sdk.dfinity.org/install.sh)"
```

### 2. Get Cycles

You need cycles to deploy on ICP mainnet. Here are your options:

#### Option A: Buy Cycles from DFINITY

1. Visit [DFINITY Cycles Faucet](https://faucet.dfinity.org/)
2. Follow the instructions to purchase cycles with credit card
3. Typical cost: ~$5-20 USD for small applications

#### Option B: Exchange ICP for Cycles

1. Get ICP tokens from an exchange (Coinbase, Binance, etc.)
2. Use [NNS Dapp](https://nns.ic0.app/) to convert ICP to cycles

#### Option C: Development Grant (If Eligible)

1. Apply for [DFINITY Developer Grants](https://dfinity.org/grants/)
2. Get free cycles for qualifying projects

### 3. Set Up Cycles Wallet

After getting cycles, set up your wallet:

```bash
# Create a new identity (optional)
dfx identity new mainnet-deploy

# Use the new identity
dfx identity use mainnet-deploy

# Set up wallet with your cycles wallet canister ID
dfx identity --network ic set-wallet <YOUR_WALLET_CANISTER_ID>

# Verify setup
dfx wallet --network ic balance
```

## 🚀 Deployment Steps

### Method 1: Using Deployment Scripts (Recommended)

**Linux/macOS/WSL:**

```bash
chmod +x deploy_mainnet.sh
./deploy_mainnet.sh
```

**Windows (PowerShell):**

```cmd
.\deploy_mainnet.bat
```

**Using npm scripts:**

```bash
# Linux/macOS/WSL
npm run deploy:mainnet

# Windows
npm run deploy:mainnet:windows
```

### Method 2: Manual Deployment

```bash
# 1. Check your setup
dfx wallet --network ic balance

# 2. Deploy to mainnet
dfx deploy --network ic backend

# 3. Test deployment
dfx canister --network ic call backend healthCheck

# 4. Get your canister ID
dfx canister id backend --network ic
```

## 📊 Post-Deployment

### Verify Your Deployment

```bash
# Health check
npm run test:mainnet

# Check canister status
npm run status:mainnet

# Check cycles usage
npm run wallet:balance
```

### Important URLs

After deployment, save these URLs:

- **Canister URL:** `https://<CANISTER_ID>.ic0.app`
- **Dashboard:** `https://dashboard.internetcomputer.org/canister/<CANISTER_ID>`
- **Candid UI:** `https://<CANISTER_ID>.ic0.app/_/candid`

### Testing Your Deployed Canister

Update `test_api.js` for mainnet testing:

```javascript
// Change this line in test_api.js:
const agent = new HttpAgent({
  host: "https://ic0.app", // Changed from local host
});

// Remove this line for mainnet:
// agent.fetchRootKey(); // Only for local development
```

## 💰 Managing Costs

### Typical Costs

- **Initial Deployment:** ~0.5-2 TC (Trillion Cycles)
- **Monthly Operation:** ~0.1-1 TC (depends on usage)
- **Storage:** ~0.0001 TC per MB per month

### Monitoring Usage

```bash
# Check canister status (includes cycles)
dfx canister --network ic status backend

# Check wallet balance
dfx wallet --network ic balance

# Add cycles to your canister if needed
dfx canister --network ic deposit-cycles 1000000000000 backend
```

## 🔧 Troubleshooting

### Common Issues

#### "Insufficient cycles" Error

```bash
# Add more cycles to your wallet or canister
dfx wallet --network ic balance
dfx canister --network ic deposit-cycles <AMOUNT> backend
```

#### "Identity not recognized" Error

```bash
# Make sure you're using the right identity
dfx identity whoami
dfx identity use <YOUR_IDENTITY>
```

#### "Canister not found" Error

- Double-check your canister ID
- Make sure deployment completed successfully
- Check network connectivity

### Getting Help

1. **DFINITY Developer Forum:** [forum.dfinity.org](https://forum.dfinity.org)
2. **Discord:** [DFINITY Discord](https://discord.gg/cA7y6ezyE2)
3. **Documentation:** [internetcomputer.org/docs](https://internetcomputer.org/docs)

## 🛠 Advanced Configuration

### Custom Network Configuration

Add to `dfx.json` if needed:

```json
{
  "networks": {
    "ic": {
      "providers": ["https://ic0.app"],
      "type": "persistent"
    },
    "testnet": {
      "providers": ["https://testnet.dfinity.network"],
      "type": "persistent"
    }
  }
}
```

### Environment Variables

Create `.env.mainnet` (Linux/macOS) or `.env.mainnet.bat` (Windows):

```bash
export BACKEND_CANISTER_ID_MAINNET=<YOUR_CANISTER_ID>
export DFX_NETWORK=ic
```

## 📚 Next Steps

1. **Set up CI/CD** for automated deployments
2. **Monitor your canister** with logging and alerts
3. **Implement upgrades** with proper state management
4. **Scale your application** with multiple canisters if needed

---

**Need Help?** Check the troubleshooting section or reach out to the DFINITY community!

