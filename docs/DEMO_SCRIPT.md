# 3-Minute Demo Script

## 0:00-0:30

Hi, this is Wallet Insight Dashboard.

It is a read-only Web3 dashboard for checking a public Ethereum wallet address. The goal is to show useful wallet information without asking for private keys, seed phrases, signatures, approvals, or transactions.

## 0:30-1:00

The problem is that many Web3 demos become risky or hard to review because they depend on contract deployment or wallet actions.

This project takes a safer first step: it only reads public on-chain data and turns it into a simple dashboard.

## 1:00-1:30

At the top, we have the project name, a short description, a GitHub placeholder, and a wallet connection button powered by RainbowKit.

The main workflow does not require connecting a wallet. I can paste any public Ethereum address into the input field and click Analyze Wallet.

## 1:30-2:00

The app validates the address first. If the address is invalid, it shows a friendly error.

For a valid address, it reads the ETH balance and calls a server-side route to load recent transactions from Etherscan. The API key stays on the server and is not exposed in the browser.

## 2:00-2:30

Now the dashboard shows the Balance Card, Activity Card, and Risk Score Card.

The activity card summarizes recent transactions, including incoming transfers, outgoing transfers, and contract interactions. The risk score is simple and rule-based, and the UI clearly says it is only for learning and demo purposes.

## 2:30-3:00

At the bottom, the Recent Transactions Table shows the latest transaction hash, from address, to address, value, timestamp, and direction.

This MVP is ready for hackathon or bounty review, and future versions can add token balances, multi-chain support, charts, contract labels, and export features.

