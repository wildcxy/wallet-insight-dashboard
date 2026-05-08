# Deployment Guide

This guide explains how to deploy Wallet Insight Dashboard to Vercel.

## Current Build Status

The project has been verified with:

```bash
npm run build
```

Expected result:

```text
Compiled successfully
```

## Deployment Target

- Platform: Vercel
- Framework preset: Next.js
- Build command: `npm run build`
- Install command: `npm install`
- Output directory: managed by Vercel for Next.js

## Required Environment Variables

Configure these in Vercel Project Settings -> Environment Variables.

```bash
NEXT_PUBLIC_DEFAULT_CHAIN=ethereum
ETHERSCAN_API_KEY=your_etherscan_api_key
```

Optional:

```bash
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
```

Reserved for future integrations:

```bash
ALCHEMY_API_KEY=
COVALENT_API_KEY=
MORALIS_API_KEY=
```

Do not commit real API keys to Git.

## How To Deploy To Vercel

1. Push the project to a GitHub repository.
2. Open [Vercel](https://vercel.com).
3. Click `Add New` -> `Project`.
4. Import the GitHub repository.
5. Confirm the framework preset is `Next.js`.
6. Keep the default install command:

```bash
npm install
```

7. Keep the default build command:

```bash
npm run build
```

8. Add environment variables:

```bash
NEXT_PUBLIC_DEFAULT_CHAIN=ethereum
ETHERSCAN_API_KEY=your_etherscan_api_key
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
```

9. Click `Deploy`.
10. After deployment, open the generated Vercel URL and test a public Ethereum address.

## Local Pre-Deploy Check

Run:

```bash
npm install
npm run lint
npm run build
```

Then start locally:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## What To Test After Deployment

- The landing page loads.
- The wallet connect button renders.
- An invalid Ethereum address shows a friendly error.
- A valid Ethereum address shows ETH balance.
- If `ETHERSCAN_API_KEY` is configured, recent transactions load.
- If `ETHERSCAN_API_KEY` is missing, the page shows a friendly configuration message and does not crash.
- The risk score disclaimer is visible.
- The page works on mobile width.

## Notes

- This app is read-only.
- It does not deploy smart contracts.
- It does not request private keys or seed phrases.
- It does not sign or send transactions.
- The risk score is for learning and demo purposes only.

