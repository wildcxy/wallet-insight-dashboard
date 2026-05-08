# Technical Specification

## 技术目标

第一版技术目标是构建一个稳定、可演示、易扩展的只读 Web3 Dashboard。系统只通过公开 API 查询链上数据，不进行钱包连接、签名或交易发送。

## 技术选型

### 前端框架

- Next.js
- React
- TypeScript

选择原因：

- 适合快速构建黑客松项目
- 支持 API Route / Route Handler，便于隐藏服务端 API Key
- Vercel 部署简单
- TypeScript 方便定义链上数据结构

### UI 和样式

- Tailwind CSS
- lucide-react

选择原因：

- 快速构建响应式 Dashboard
- 样式维护成本低
- 图标组件轻量、清晰

### 数据请求

- TanStack Query 或 React Server Components + Route Handlers

选择原因：

- 支持 loading、error、refetch、cache 等状态
- Dashboard 查询体验更稳定

### 图表

- Recharts

选择原因：

- React 集成简单
- 足够支持柱状图、折线图、饼图等 MVP 需求

### 地址校验

- viem 或 ethers

选择原因：

- 能可靠校验 EVM 地址格式
- 后续可扩展链相关工具函数

### 链上数据源

第一版候选数据源：

- Etherscan API
- Alchemy API
- Covalent API
- Moralis API

优先级：

1. 免费额度可用于演示
2. 支持原生余额、Token 余额、交易列表
3. 文档清晰
4. API 响应稳定

最终实现时可以先选一个主数据源，再保留适配层，便于后续替换。

## 页面结构

```text
/
  DashboardPage
    Header
    WalletSearchForm
    ChainSelector
    QueryStatus
    WalletSummary
    AssetOverview
    TokenTable
    ActivityCharts
    TransactionTable
    RiskInsightPanel
```

## 推荐目录结构

```text
wallet-insight-dashboard/
  app/
    page.tsx
    api/
      wallet/
        route.ts
  components/
    dashboard/
      WalletSearchForm.tsx
      WalletSummary.tsx
      TokenTable.tsx
      TransactionTable.tsx
      ActivityCharts.tsx
      RiskInsightPanel.tsx
    ui/
  lib/
    chains.ts
    address.ts
    format.ts
    risk.ts
    web3-data/
      types.ts
      provider.ts
      etherscan.ts
  docs/
    PRD.md
    TECH_SPEC.md
    TASKS.md
  AGENTS.md
  README.md
```

## 数据流

```text
User Input
  -> Address Validation
  -> Chain Selection
  -> Frontend Query
  -> Next.js API Route
  -> Web3 Data Provider
  -> Normalize Response
  -> Dashboard Rendering
```

## 数据来源

### 原生代币余额

来源候选：

- Etherscan `account` module `balance`
- Alchemy `eth_getBalance`

标准化字段：

```ts
type NativeBalance = {
  chainId: number;
  symbol: string;
  balance: string;
  decimals: number;
  formatted: string;
};
```

### Token 余额

来源候选：

- Alchemy Token API
- Covalent balances endpoint
- Moralis wallet token balances

标准化字段：

```ts
type TokenBalance = {
  contractAddress: string;
  name: string;
  symbol: string;
  balance: string;
  decimals: number;
  formatted: string;
  usdValue?: number;
};
```

### 交易记录

来源候选：

- Etherscan normal transactions
- Etherscan token transfers
- Alchemy transfers API

标准化字段：

```ts
type WalletTransaction = {
  hash: string;
  blockNumber: number;
  timestamp: string;
  from: string;
  to: string | null;
  value: string;
  symbol: string;
  status: "success" | "failed" | "unknown";
  direction: "in" | "out" | "contract" | "self";
  explorerUrl: string;
};
```

### 活动统计

由交易记录计算：

```ts
type ActivityStats = {
  transactionCount: number;
  incomingCount: number;
  outgoingCount: number;
  contractInteractionCount: number;
  failedCount: number;
  lastActiveAt: string | null;
};
```

### 风险提示

由规则函数本地计算：

```ts
type RiskInsight = {
  level: "info" | "warning" | "critical";
  title: string;
  description: string;
};
```

示例规则：

- 最近交易中失败交易比例较高
- 最近交易频率异常密集
- 合约交互数量较多
- 钱包长时间未活跃
- 钱包没有交易历史

## 接口设计

### `GET /api/wallet`

查询钱包 Dashboard 数据。

请求参数：

```text
address=0x...
chain=ethereum
```

成功响应：

```ts
type WalletDashboardResponse = {
  address: string;
  chain: {
    id: number;
    name: string;
    explorerBaseUrl: string;
  };
  nativeBalance: NativeBalance;
  tokens: TokenBalance[];
  transactions: WalletTransaction[];
  activityStats: ActivityStats;
  riskInsights: RiskInsight[];
  updatedAt: string;
};
```

错误响应：

```ts
type ApiErrorResponse = {
  error: {
    code: "INVALID_ADDRESS" | "UNSUPPORTED_CHAIN" | "PROVIDER_ERROR" | "RATE_LIMITED";
    message: string;
  };
};
```

## 错误处理

- 地址格式错误：前端阻止请求，并展示错误提示
- 不支持的链：接口返回 `UNSUPPORTED_CHAIN`
- 数据源失败：接口返回 `PROVIDER_ERROR`
- API 限流：接口返回 `RATE_LIMITED`
- 无交易记录：展示空状态，而不是错误状态

## 环境变量

```bash
NEXT_PUBLIC_DEFAULT_CHAIN=ethereum
ETHERSCAN_API_KEY=
ALCHEMY_API_KEY=
COVALENT_API_KEY=
MORALIS_API_KEY=
```

第一版只需要配置实际使用的数据源 Key。

## 安全原则

- API Key 只放在服务端环境变量中
- 不在前端暴露服务端 API Key
- 不请求私钥、助记词或 Keystore
- 不做交易签名
- 不发送交易
- 不保存用户查询历史

## 可扩展方向

- 多链支持
- NFT 概览
- DeFi 协议交互识别
- 地址标签系统
- 钱包行为评分
- CSV 导出
- 分享链接
- 示例地址库

