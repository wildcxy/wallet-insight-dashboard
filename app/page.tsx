"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { FormEvent, useState } from "react";
import { formatEther, isAddress, type Address } from "viem";
import { useAccount, useChainId, usePublicClient } from "wagmi";
import { mainnet } from "wagmi/chains";

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

type WalletAnalysis = {
  address: Address;
  balance: string;
  queriedAt: string;
  transactions: WalletTransaction[];
  transactionsError: string;
  risk: RiskAssessment;
};

type WalletTransaction = {
  hash: string;
  from: string;
  to: string;
  value: string;
  timestamp: string;
  direction: "in" | "out" | "contract interaction";
};

type WalletApiResponse =
  | {
      transactions: WalletTransaction[];
      updatedAt: string;
    }
  | {
      error: {
        code: string;
        message: string;
      };
    };

type RiskLevel = "Low" | "Medium" | "High";

type RiskAssessment = {
  level: RiskLevel;
  explanations: string[];
};

type ActivityStats = {
  total: number;
  incoming: number;
  outgoing: number;
  contractInteractions: number;
  lastActiveAt: string;
};

function formatEthValue(value: string) {
  return Number(value).toLocaleString(undefined, {
    maximumFractionDigits: 6
  });
}

function getActivityStats(transactions: WalletTransaction[]): ActivityStats {
  const incoming = transactions.filter(
    (transaction) => transaction.direction === "in"
  ).length;
  const outgoing = transactions.filter(
    (transaction) => transaction.direction === "out"
  ).length;
  const contractInteractions = transactions.filter(
    (transaction) => transaction.direction === "contract interaction"
  ).length;

  return {
    total: transactions.length,
    incoming,
    outgoing,
    contractInteractions,
    lastActiveAt: transactions[0]
      ? new Date(transactions[0].timestamp).toLocaleString()
      : "No recent activity"
  };
}

function getRiskStyles(level: RiskLevel) {
  if (level === "High") {
    return {
      badge: "border-rose-300/40 bg-rose-400/10 text-rose-100",
      panel: "border-rose-300/30 bg-rose-500/10"
    };
  }

  if (level === "Medium") {
    return {
      badge: "border-amber-300/40 bg-amber-400/10 text-amber-100",
      panel: "border-amber-300/30 bg-amber-500/10"
    };
  }

  return {
    badge: "border-teal-300/40 bg-teal-300/10 text-teal-100",
    panel: "border-teal-300/30 bg-teal-300/10"
  };
}

function buildRiskAssessment(
  balance: string,
  transactions: WalletTransaction[],
  transactionsError: string
): RiskAssessment {
  const explanations: string[] = [];
  let score = 0;
  const ethBalance = Number(balance);
  const outgoingTransactions = transactions.filter(
    (transaction) => transaction.direction === "out"
  );
  const contractAddresses = new Set(
    transactions
      .filter((transaction) => transaction.direction === "contract interaction")
      .map((transaction) => transaction.to.toLowerCase())
      .filter((to) => to.startsWith("0x"))
  );

  if (transactionsError) {
    explanations.push(
      "Recent transaction data is unavailable, so activity-based signals are limited."
    );
  } else if (transactions.length <= 2) {
    score += 1;
    explanations.push(
      "Recent transaction count is low, which suggests this wallet has lower recent activity."
    );
  } else {
    explanations.push(
      `Recent activity includes ${transactions.length} transactions in the latest sample.`
    );
  }

  if (transactions.length >= 8) {
    const newest = new Date(transactions[0].timestamp).getTime();
    const oldest = new Date(
      transactions[transactions.length - 1].timestamp
    ).getTime();
    const sampleWindowHours = Math.max((newest - oldest) / 3_600_000, 0);

    if (sampleWindowHours <= 1) {
      score += 2;
      explanations.push(
        "The latest transactions are clustered within a short time window, which may indicate automated or high-frequency interaction."
      );
    }
  }

  if (outgoingTransactions.length >= 5) {
    score += 2;
    explanations.push(
      `There are ${outgoingTransactions.length} outgoing transactions in the latest sample, suggesting relatively more recent fund outflow.`
    );
  } else {
    explanations.push(
      `Outgoing transfers are limited in this sample: ${outgoingTransactions.length} of ${transactions.length}.`
    );
  }

  if (contractAddresses.size >= 3) {
    score += 1;
    explanations.push(
      `This wallet interacted with ${contractAddresses.size} different contract addresses in the latest sample, suggesting frequent contract usage.`
    );
  } else {
    explanations.push(
      `Contract interactions are modest in this sample: ${contractAddresses.size} unique contract address${contractAddresses.size === 1 ? "" : "es"}.`
    );
  }

  if (ethBalance < 0.01) {
    score += 1;
    explanations.push(
      "ETH balance is below 0.01 ETH, which may be low for Ethereum mainnet gas fees."
    );
  } else {
    explanations.push(
      "ETH balance appears sufficient for basic mainnet gas needs in many normal cases."
    );
  }

  const level: RiskLevel = score >= 4 ? "High" : score >= 2 ? "Medium" : "Low";

  return {
    level,
    explanations: explanations.slice(0, 5)
  };
}

export default function Home() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const publicClient = usePublicClient({ chainId: mainnet.id });
  const [walletInput, setWalletInput] = useState("");
  const [analysis, setAnalysis] = useState<WalletAnalysis | null>(null);
  const [error, setError] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const activityStats = analysis
    ? getActivityStats(analysis.transactions)
    : null;

  async function handleAnalyzeWallet(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const candidate = walletInput.trim();
    setError("");
    setAnalysis(null);

    if (!isAddress(candidate)) {
      setError("Please enter a valid Ethereum wallet address that starts with 0x.");
      return;
    }

    if (!publicClient) {
      setError("Ethereum read client is not ready yet. Please try again in a moment.");
      return;
    }

    setIsAnalyzing(true);

    try {
      const [balance, transactionsResponse] = await Promise.all([
        publicClient.getBalance({
          address: candidate as Address
        }),
        fetch(`/api/wallet?address=${encodeURIComponent(candidate)}`)
      ]);

      const transactionsData =
        (await transactionsResponse.json()) as WalletApiResponse;

      const transactions =
        "transactions" in transactionsData ? transactionsData.transactions : [];
      const transactionsError =
        "error" in transactionsData ? transactionsData.error.message : "";

      setAnalysis({
        address: candidate as Address,
        balance: formatEther(balance),
        queriedAt: new Date().toLocaleString(),
        transactions,
        transactionsError,
        risk: buildRiskAssessment(
          formatEther(balance),
          transactions,
          transactionsError
        )
      });
    } catch {
      setError("Could not analyze this wallet right now. Please try again later.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <main className="min-h-screen text-slate-50">
      <header className="border-b border-slate-800/80 bg-slate-950/80 px-5 py-4 backdrop-blur sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-bold tracking-tight">
              Wallet Insight Dashboard
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Read-only Ethereum wallet analysis for hackathon demos.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              className="rounded-lg border border-slate-700 px-4 py-2 text-center text-sm font-medium text-slate-200 transition hover:border-teal-300 hover:text-teal-100"
              href="#"
            >
              GitHub placeholder
            </a>
            <ConnectButton />
          </div>
        </div>
      </header>

      <section className="border-b border-slate-800/80 px-5 py-12 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-teal-300">
              Landing page + live dashboard
            </p>
            <h1 className="max-w-4xl text-4xl font-bold leading-tight sm:text-6xl">
              Wallet Insight Dashboard
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              Enter a public Ethereum address to view ETH balance, recent
              transaction activity, and a simple rule-based risk signal. The app
              only reads public chain data and never requests private keys,
              seed phrases, signatures, approvals, or transfers.
            </p>
          </div>

          <div className="rounded-lg border border-slate-700/80 bg-slate-900/70 p-5 shadow-2xl shadow-black/20 backdrop-blur">
            <dl className="space-y-4">
              <div>
                <dt className="text-sm text-slate-400">
                  Connected wallet address
                </dt>
                <dd className="mt-1 break-all font-mono text-sm text-slate-100">
                  {isConnected && address
                    ? shortenAddress(address)
                    : "Not connected"}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-slate-400">Connected chain ID</dt>
                <dd className="mt-1 font-mono text-sm text-slate-100">
                  {isConnected ? chainId : "Not connected"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="px-5 py-8 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-6xl">
        <div className="rounded-lg border border-slate-700/80 bg-slate-900/70 p-5 shadow-2xl shadow-black/20 backdrop-blur sm:p-6">
          <form className="space-y-4" onSubmit={handleAnalyzeWallet}>
            <div>
              <label
                className="text-sm font-medium text-slate-200"
                htmlFor="wallet-address"
              >
                Ethereum wallet address
              </label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <input
                  className="min-h-11 flex-1 rounded-lg border border-slate-700 bg-slate-950/80 px-4 py-3 font-mono text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-teal-300 focus:ring-2 focus:ring-teal-300/20"
                  id="wallet-address"
                  onChange={(event) => setWalletInput(event.target.value)}
                  placeholder="0x742d35Cc6634C0532925a3b844Bc454e4438f44e"
                  spellCheck={false}
                  type="text"
                  value={walletInput}
                />
                <button
                  className="min-h-11 rounded-lg bg-teal-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-200 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
                  disabled={isAnalyzing}
                  type="submit"
                >
                  {isAnalyzing ? "Analyzing..." : "Analyze Wallet"}
                </button>
              </div>
            </div>

            {error ? (
              <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {error}
              </p>
            ) : null}
          </form>
        </div>

          <div className="mt-8">
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Analysis dashboard
                </h2>
                <p className="text-sm text-slate-400">
                  Results below use live wallet data only after you run an
                  analysis. No sample or fake wallet data is shown.
                </p>
              </div>
              {analysis ? (
                <p className="text-sm text-slate-400">
                  Queried at {analysis.queriedAt}
                </p>
              ) : null}
            </div>

            {analysis && activityStats ? (
              <div className="space-y-5">
                <div className="grid gap-4 lg:grid-cols-3">
                  <section className="rounded-lg border border-slate-700/80 bg-slate-900/70 p-5 shadow-xl shadow-black/10">
                    <p className="text-sm font-medium text-slate-400">
                      Balance Card
                    </p>
                    <p className="mt-3 font-mono text-3xl font-bold text-white">
                      {formatEthValue(analysis.balance)} ETH
                    </p>
                    <p className="mt-3 break-all font-mono text-xs text-slate-400">
                      {analysis.address}
                    </p>
                  </section>

                  <section className="rounded-lg border border-slate-700/80 bg-slate-900/70 p-5 shadow-xl shadow-black/10">
                    <p className="text-sm font-medium text-slate-400">
                      Activity Card
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-2xl font-bold text-white">
                          {activityStats.total}
                        </p>
                        <p className="text-xs text-slate-400">Recent txs</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-white">
                          {activityStats.contractInteractions}
                        </p>
                        <p className="text-xs text-slate-400">Contract calls</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-white">
                          {activityStats.incoming}
                        </p>
                        <p className="text-xs text-slate-400">Incoming</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-white">
                          {activityStats.outgoing}
                        </p>
                        <p className="text-xs text-slate-400">Outgoing</p>
                      </div>
                    </div>
                    <p className="mt-4 text-xs text-slate-400">
                      Last active: {activityStats.lastActiveAt}
                    </p>
                  </section>

                  <section
                    className={`rounded-lg border p-5 shadow-xl shadow-black/10 ${
                      getRiskStyles(analysis.risk.level).panel
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-slate-300">
                          Risk Score Card
                        </p>
                        <p className="mt-3 text-3xl font-bold text-white">
                          {analysis.risk.level}
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1 text-sm font-semibold ${
                          getRiskStyles(analysis.risk.level).badge
                        }`}
                      >
                        {analysis.risk.level} risk
                      </span>
                    </div>
                    <ul className="mt-4 space-y-2 text-sm leading-6 text-slate-100">
                      {analysis.risk.explanations.slice(0, 3).map((explanation) => (
                        <li className="flex gap-2" key={explanation}>
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-300" />
                          <span>{explanation}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 rounded-lg border border-slate-700 bg-slate-950/40 px-4 py-3 text-xs leading-5 text-slate-300">
                      Disclaimer: This score is only for learning and demo
                      purposes. It is not a professional security audit and does
                      not constitute investment, financial, or security advice.
                    </p>
                  </section>
                </div>

                <section className="rounded-lg border border-slate-700/80 bg-slate-900/70 p-5 shadow-xl shadow-black/10">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        Recent Transactions Table
                      </h2>
                      <p className="text-sm text-slate-400">
                        Latest 10 Ethereum mainnet transactions from Etherscan.
                      </p>
                    </div>
                  </div>

                  {analysis.transactionsError ? (
                    <p className="mt-4 rounded-lg border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
                      {analysis.transactionsError}
                    </p>
                  ) : null}

                  {!analysis.transactionsError &&
                  analysis.transactions.length === 0 ? (
                    <p className="mt-4 rounded-lg border border-slate-700 bg-slate-950/50 px-4 py-3 text-sm text-slate-300">
                      No recent transactions were found for this address.
                    </p>
                  ) : null}

                  {analysis.transactions.length > 0 ? (
                    <div className="mt-4 overflow-hidden rounded-lg border border-slate-800">
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[56rem] border-collapse text-left text-sm">
                          <thead className="bg-slate-950/80 text-slate-400">
                            <tr>
                              <th className="px-4 py-3 font-medium">Hash</th>
                              <th className="px-4 py-3 font-medium">From</th>
                              <th className="px-4 py-3 font-medium">To</th>
                              <th className="px-4 py-3 font-medium">Value</th>
                              <th className="px-4 py-3 font-medium">
                                Timestamp
                              </th>
                              <th className="px-4 py-3 font-medium">
                                Direction
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800 bg-slate-950/40">
                            {analysis.transactions.map((transaction) => (
                              <tr key={transaction.hash}>
                                <td className="px-4 py-3 font-mono text-slate-100">
                                  {shortenAddress(transaction.hash)}
                                </td>
                                <td className="px-4 py-3 font-mono text-slate-300">
                                  {shortenAddress(transaction.from)}
                                </td>
                                <td className="px-4 py-3 font-mono text-slate-300">
                                  {transaction.to.startsWith("0x")
                                    ? shortenAddress(transaction.to)
                                    : transaction.to}
                                </td>
                                <td className="px-4 py-3 font-mono text-slate-100">
                                  {formatEthValue(transaction.value)} ETH
                                </td>
                                <td className="px-4 py-3 text-slate-300">
                                  {new Date(
                                    transaction.timestamp
                                  ).toLocaleString()}
                                </td>
                                <td className="px-4 py-3">
                                  <span className="rounded-full border border-teal-300/30 bg-teal-300/10 px-2.5 py-1 text-xs font-medium text-teal-100">
                                    {transaction.direction}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : null}
                </section>
              </div>
            ) : (
              <div className="rounded-lg border border-slate-700/80 bg-slate-900/70 p-8 text-center shadow-xl shadow-black/10">
                <p className="text-lg font-semibold text-white">
                  Ready for live analysis
                </p>
                <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-400">
                  Enter a real public Ethereum address above to populate the
                  Balance Card, Activity Card, Risk Score Card, and Recent
                  Transactions Table. This empty state contains no mock or fake
                  wallet data.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
