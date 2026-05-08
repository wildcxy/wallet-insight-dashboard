import { NextRequest, NextResponse } from "next/server";
import { formatEther, isAddress } from "viem";

type EtherscanTransaction = {
  hash: string;
  timeStamp: string;
  from: string;
  to: string;
  value: string;
  input: string;
};

type WalletTransaction = {
  hash: string;
  from: string;
  to: string;
  value: string;
  timestamp: string;
  direction: "in" | "out" | "contract interaction";
};

type EtherscanResponse =
  | {
      status: "1";
      message: string;
      result: EtherscanTransaction[];
    }
  | {
      status: "0";
      message: string;
      result: string;
    };

const ETHERSCAN_API_URL = "https://api.etherscan.io/v2/api";

function getDirection(
  transaction: EtherscanTransaction,
  walletAddress: string
): WalletTransaction["direction"] {
  const normalizedWallet = walletAddress.toLowerCase();
  const from = transaction.from.toLowerCase();
  const to = transaction.to.toLowerCase();
  const hasCallData = transaction.input !== "" && transaction.input !== "0x";

  if (hasCallData) {
    return "contract interaction";
  }

  if (to === normalizedWallet) {
    return "in";
  }

  if (from === normalizedWallet) {
    return "out";
  }

  return "contract interaction";
}

function normalizeTransaction(
  transaction: EtherscanTransaction,
  walletAddress: string
): WalletTransaction {
  return {
    hash: transaction.hash,
    from: transaction.from,
    to: transaction.to || "Contract creation",
    value: formatEther(BigInt(transaction.value || "0")),
    timestamp: new Date(Number(transaction.timeStamp) * 1000).toISOString(),
    direction: getDirection(transaction, walletAddress)
  };
}

export async function GET(request: NextRequest) {
  const address = request.nextUrl.searchParams.get("address")?.trim();
  const apiKey = process.env.ETHERSCAN_API_KEY;

  if (!address || !isAddress(address)) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_ADDRESS",
          message: "Please provide a valid Ethereum address."
        }
      },
      { status: 400 }
    );
  }

  if (!apiKey) {
    return NextResponse.json(
      {
        error: {
          code: "MISSING_API_KEY",
          message:
            "ETHERSCAN_API_KEY is not configured. Add it to .env.local to load recent transactions."
        }
      },
      { status: 503 }
    );
  }

  const url = new URL(ETHERSCAN_API_URL);
  url.searchParams.set("chainid", "1");
  url.searchParams.set("module", "account");
  url.searchParams.set("action", "txlist");
  url.searchParams.set("address", address);
  url.searchParams.set("startblock", "0");
  url.searchParams.set("endblock", "99999999");
  url.searchParams.set("page", "1");
  url.searchParams.set("offset", "10");
  url.searchParams.set("sort", "desc");
  url.searchParams.set("apikey", apiKey);

  try {
    const response = await fetch(url, {
      headers: {
        accept: "application/json"
      },
      next: {
        revalidate: 30
      }
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          error: {
            code: "PROVIDER_ERROR",
            message: "Etherscan did not return a successful response."
          }
        },
        { status: 502 }
      );
    }

    const data = (await response.json()) as EtherscanResponse;

    if (data.status === "0") {
      if (data.message === "No transactions found") {
        return NextResponse.json({
          transactions: [],
          updatedAt: new Date().toISOString()
        });
      }

      return NextResponse.json(
        {
          error: {
            code: "PROVIDER_ERROR",
            message: data.result || "Etherscan could not load transactions."
          }
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      transactions: data.result
        .slice(0, 10)
        .map((transaction) => normalizeTransaction(transaction, address)),
      updatedAt: new Date().toISOString()
    });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "PROVIDER_ERROR",
          message: "Could not connect to Etherscan right now."
        }
      },
      { status: 502 }
    );
  }
}

