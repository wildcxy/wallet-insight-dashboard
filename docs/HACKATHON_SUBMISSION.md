# Hackathon Submission

## Project Name

Wallet Insight Dashboard

## One-liner

A read-only Ethereum wallet dashboard that shows balance, recent transactions, activity stats, and a simple educational risk score.

## Problem

Web3 wallet activity is public, but it is still difficult for newcomers and reviewers to interpret quickly. Many demos require signatures, token approvals, contract deployments, or real transactions before the reviewer understands the value of the product.

For a hackathon or bounty setting, a safer first step is useful: show meaningful wallet insights using only public on-chain data.

## Solution

Wallet Insight Dashboard provides a clean read-only interface for inspecting a public Ethereum address. A user enters an address, the app validates it, reads ETH balance and recent transaction data, then summarizes the result into dashboard cards and a transaction table.

The app also includes a simple rule-based risk score. The score is clearly marked as educational and is not presented as a professional security audit.

## Key Features

- Ethereum address validation
- ETH balance lookup
- Recent transaction lookup via Etherscan API V2
- Server-side route for external API calls
- Balance Card
- Activity Card
- Risk Score Card
- Recent Transactions Table
- RainbowKit wallet connection button
- Responsive landing page and dashboard
- Friendly API-key-missing state
- No private keys, seed phrases, signatures, transfers, or smart contracts

## Tech Stack

- Next.js
- TypeScript
- React
- Tailwind CSS
- RainbowKit
- wagmi
- viem
- Etherscan API V2

## What We Built

We built a working MVP that can run locally and be deployed to Vercel. The project includes:

- A polished landing page and dashboard UI
- A wallet address analysis flow
- Live ETH balance reading through wagmi / viem
- Recent transaction reading through a server-side Next.js route
- Transaction direction labeling: in, out, or contract interaction
- Activity summary cards
- A lightweight rule-based risk score
- Documentation for hackathon submission, demo recording, bounty profile, and deployment

## Challenges

- Keeping the MVP focused on read-only data instead of expanding into risky transaction flows.
- Avoiding overclaims around risk scoring.
- Handling missing Etherscan API keys without crashing the page.
- Keeping the Etherscan API key server-side only.
- Making the UI clear enough for non-Web3 reviewers.

## Future Plan

- Add ERC-20 token balances
- Add multi-chain support
- Add transaction charts
- Add explorer links
- Add contract labels
- Add CSV export
- Improve risk scoring with more transparent rules
- Add tests for API routes and risk logic
- Deploy a public demo and add screenshots

