# Wallet Insight Dashboard

Wallet Insight Dashboard is a read-only Web3 dashboard for hackathon and bounty submissions. It lets users enter a public Ethereum wallet address, read live on-chain data, and view ETH balance, recent transactions, activity stats, and a lightweight rule-based risk score.

This project is intentionally scoped as a safe Web3 data tool. It does not deploy smart contracts, request private keys, ask for seed phrases, sign messages, send transactions, or move funds.

## Problem

Many Web3 demos quickly become risky or difficult to review because they depend on wallet signatures, contract deployment, token approvals, or real transactions. Reviewers and non-Web3 users often need a safer way to understand what a project does before trusting any write operation.

Wallet Insight Dashboard solves a smaller but practical problem: make public wallet activity easier to inspect and explain through a clean, read-only interface.

## Core Features

- Public Ethereum address input and validation
- ETH balance lookup
- Recent transaction lookup through a server-side route
- Recent transactions table with hash, from, to, value, timestamp, and direction
- Activity card with incoming, outgoing, contract interaction, and latest activity counts
- Rule-based risk score card: Low / Medium / High
- Wallet connection button powered by RainbowKit
- Friendly empty, loading, and error states
- Clear disclaimer that the risk score is for learning and demo purposes only
- Responsive landing page and dashboard for desktop and mobile

## Tech Stack

- Next.js
- TypeScript
- React
- Tailwind CSS
- RainbowKit
- wagmi
- viem
- Etherscan API V2
- npm

## Local Setup

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Run checks:

```bash
npm run lint
npm run build
```

## Environment Variables

All required and reserved variables are documented in [.env.example](.env.example).

```bash
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=
NEXT_PUBLIC_DEFAULT_CHAIN=ethereum
ETHERSCAN_API_KEY=
ALCHEMY_API_KEY=
COVALENT_API_KEY=
MORALIS_API_KEY=
```

Required for recent transaction lookup:

- `ETHERSCAN_API_KEY`: server-side only, used by `/api/wallet`.

Optional:

- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`: used by RainbowKit / WalletConnect.

Reserved for future integrations:

- `ALCHEMY_API_KEY`
- `COVALENT_API_KEY`
- `MORALIS_API_KEY`

Do not commit real API keys.

## Demo Link

Live demo placeholder:

```text
https://your-vercel-demo-url.vercel.app
```

Repository placeholder:

```text
https://github.com/your-username/wallet-insight-dashboard
```

## Screenshots

Screenshots will be added after final deployment or recording.

```text
docs/assets/demo-home.png
docs/assets/demo-dashboard.png
```

## Deployment

Recommended target: Vercel.

Basic settings:

- Framework preset: `Next.js`
- Install command: `npm install`
- Build command: `npm run build`

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the full deployment checklist.

## Roadmap

- Add ERC-20 token balances
- Add multi-chain support
- Add explorer links for every transaction
- Add transaction activity charts
- Add known contract labels
- Add CSV export
- Add test coverage for API and risk scoring logic
- Add real demo screenshots after deployment

## Boundaries

This is not a professional security audit tool and does not provide investment advice. The risk score is a simple educational signal based on visible wallet activity.

