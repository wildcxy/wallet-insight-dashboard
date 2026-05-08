# 7-Day Development Plan

## Day 1: Project Setup and Documentation

### Goals

- Establish project scope and technical direction.
- Create initial documentation.
- Prepare the app scaffold.

### Tasks

- Create README.md
- Create PRD.md
- Create TECH_SPEC.md
- Create AGENTS.md
- Create TASKS.md
- Scaffold Next.js + TypeScript project
- Add Tailwind CSS
- Confirm local dev server starts

### Acceptance Result

- Repository has clear documentation.
- App can start locally and show a basic placeholder page.

## Day 2: Dashboard Layout and Input Flow

### Goals

- Build the first usable dashboard screen.
- Let users enter and validate wallet addresses.

### Tasks

- Create dashboard page layout
- Add wallet address input
- Add chain selector
- Add query button
- Add example address shortcuts
- Add client-side address validation
- Add loading, empty, and invalid address states

### Acceptance Result

- User can input a wallet address.
- Invalid addresses show a clear message.
- Example address can populate the input.
- Page layout is ready for real data.

## Day 3: API Route and Data Provider Layer

### Goals

- Add backend API route for wallet queries.
- Isolate external Web3 data provider logic.

### Tasks

- Create `GET /api/wallet`
- Define shared response types
- Define supported chain config
- Add server-side address validation
- Add provider interface
- Add placeholder provider or first real provider integration
- Add normalized error responses

### Acceptance Result

- Frontend can call `/api/wallet`.
- API returns normalized success or error responses.
- Invalid address and unsupported chain cases are handled.

## Day 4: Native Balance and Token Balances

### Goals

- Display real wallet asset data.

### Tasks

- Configure selected Web3 data provider
- Fetch native token balance
- Fetch token balances
- Normalize token response data
- Build Wallet Summary component
- Build Token Table component
- Add formatting helpers for balances and addresses

### Acceptance Result

- A valid wallet address shows native token balance.
- Token balances appear in a readable table.
- Empty token balances display a friendly empty state.

## Day 5: Transactions and Activity Stats

### Goals

- Show wallet transaction history and derived activity metrics.

### Tasks

- Fetch recent transactions
- Normalize transaction records
- Detect transaction direction
- Generate explorer links
- Build Transaction Table component
- Compute activity stats
- Build Activity Stats and Chart components

### Acceptance Result

- Dashboard shows recent transactions.
- Each transaction has hash, time, direction, status, and explorer link.
- Activity summary updates based on wallet data.

## Day 6: Risk Insights and Demo Polish

### Goals

- Add basic explanatory insights and improve demo readiness.

### Tasks

- Implement local risk insight rules
- Add Risk Insight Panel
- Add graceful partial-data handling
- Improve responsive layout
- Improve loading skeletons
- Add example addresses for demos
- Add copy and labels for non-Web3 users

### Acceptance Result

- Dashboard explains basic wallet activity patterns.
- Risk insights are informational and not overly definitive.
- Page works well for a live demo or screen recording.

## Day 7: Testing, Deployment, and Submission Prep

### Goals

- Make the project stable enough to submit.

### Tasks

- Run lint and build
- Fix runtime errors
- Test valid address flow
- Test invalid address flow
- Test no-data or low-activity wallet flow
- Update README run instructions
- Add environment variable documentation
- Prepare deployment on Vercel
- Prepare short demo script for hackathon or bounty submission

### Acceptance Result

- Project builds successfully.
- Project runs locally.
- README explains setup clearly.
- Dashboard can be demonstrated end to end.
- Submission is ready for review.

