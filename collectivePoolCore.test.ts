import { marketReconnectDelayMs } from "./marketReconnect.ts";
import {
  allocateProRata,
  calculateGlobalAllocation,
  calculateWithdrawal,
  createTradeSnapshot,
  formatLamports,
  parseSolToLamports,
  settleTrade,
  sumVerifiedIncomingTransfers,
  type ParticipantBalance,
} from "./collectivePoolCore.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
function equal(actual: unknown, expected: unknown, message: string) {
  assert(actual === expected, `${message}: expected ${String(expected)}, got ${String(actual)}`);
}

Deno.test("SOL conversion uses exact integer lamports", () => {
  equal(parseSolToLamports("1.000000001"), 1_000_000_001n, "parse");
  equal(formatLamports(1_230_000_000n), "1.23", "format");
  let threw = false;
  try { parseSolToLamports("0.0000000001"); } catch { threw = true; }
  assert(threw, "more than 9 decimals must be rejected");
});

Deno.test("late deposit is excluded from a trade opened before it", () => {
  const people: ParticipantBalance[] = [
    { wallet: "A", availableLamports: 5_000_000_000n, allocatedLamports: 0n, joinedAt: 100 },
    { wallet: "B", availableLamports: 3_000_000_000n, allocatedLamports: 0n, joinedAt: 300 },
  ];
  const { snapshot } = createTradeSnapshot("trade-1", "mint", 200, people, 10_000);
  equal(snapshot.shares.length, 1, "only early participant");
  equal(snapshot.shares[0].wallet, "A", "late participant excluded");
  equal(snapshot.totalInvestedLamports, 5_000_000_000n, "invested total");
});

Deno.test("trade profit and gas are allocated only by the saved entry snapshot", () => {
  const { snapshot } = createTradeSnapshot("trade-2", "mint", 500, [
    { wallet: "A", availableLamports: 5_000_000_000n, allocatedLamports: 0n, joinedAt: 1 },
    { wallet: "B", availableLamports: 3_000_000_000n, allocatedLamports: 0n, joinedAt: 2 },
    { wallet: "C", availableLamports: 10_000_000_000n, allocatedLamports: 0n, joinedAt: 600 },
  ], 10_000);
  const result = settleTrade(snapshot, 1_000_000_000n, 80_000_000n);
  const byWallet = new Map(result.shares.map(x => [x.wallet, x.pnlLamports]));
  equal(byWallet.get("A"), 575_000_000n, "A gets 5/8 of net pnl");
  equal(byWallet.get("B"), 345_000_000n, "B gets 3/8 of net pnl");
  assert(!byWallet.has("C"), "late depositor gets no previous-trade profit");
});

Deno.test("losses are allocated proportionally and cannot debit more than invested capital", () => {
  const { snapshot } = createTradeSnapshot("trade-3", "mint", 1, [
    { wallet: "A", availableLamports: 1_000n, allocatedLamports: 0n, joinedAt: 0 },
    { wallet: "B", availableLamports: 3_000n, allocatedLamports: 0n, joinedAt: 0 },
  ], 10_000);
  const result = settleTrade(snapshot, -5_000n, 0n);
  equal(result.distributedPnlLamports, -4_000n, "loss capped at invested capital");
  equal(result.unallocatedLossLamports, 1_000n, "uncovered loss disclosed");
  assert(result.shares.every(x => x.returnedLamports >= 0n), "no negative user balances");
});

Deno.test("platform-owned bonus shares participate in trade PnL without becoming customer principal", () => {
  const { snapshot } = createTradeSnapshot("trade-bonus", "mint", 500, [
    { wallet: "A", availableLamports: 800n, allocatedLamports: 0n, joinedAt: 1 },
  ], 10_000);
  snapshot.bonusShares = [
    { contributionId: "bonus-lot-1", customerWallet: "A", investedLamports: 200n },
  ];
  snapshot.totalInvestedLamports += 200n;
  const result = settleTrade(snapshot, 100n, 0n);
  equal(result.shares[0].pnlLamports, 80n, "customer capital receives its proportional profit");
  equal(result.bonusShares[0].pnlLamports, 20n, "bonus capital receives its proportional profit attribution");
  equal(result.bonusShares[0].returnedLamports, 220n, "trade result preserves bonus lot accounting before principal/profit split");
  equal(result.distributedPnlLamports, 100n, "all net profit is attributed exactly once");
});

Deno.test("bonus losses reduce platform bonus principal and never create negative customer balances", () => {
  const { snapshot } = createTradeSnapshot("trade-bonus-loss", "mint", 500, [
    { wallet: "A", availableLamports: 800n, allocatedLamports: 0n, joinedAt: 1 },
  ], 10_000);
  snapshot.bonusShares = [
    { contributionId: "bonus-lot-loss", customerWallet: "A", investedLamports: 200n },
  ];
  snapshot.totalInvestedLamports += 200n;
  const result = settleTrade(snapshot, -500n, 0n);
  equal(result.bonusShares[0].pnlLamports, -100n, "bonus lot absorbs its pro-rata loss");
  equal(result.bonusShares[0].returnedLamports, 100n, "remaining platform principal is preserved");
  equal(result.shares[0].returnedLamports, 400n, "customer balance cannot be debited by bonus losses");
});


Deno.test("global allocation caps all customer and platform capital at 80 percent across repeated trades", () => {
  const totalEquity = 1_000n;
  const firstAllocation = calculateGlobalAllocation(totalEquity, 0n, 1_000n);
  equal(firstAllocation, 800n, "first allocation reaches 80 percent ceiling");
  const secondAllocation = calculateGlobalAllocation(totalEquity, firstAllocation, 200n);
  equal(secondAllocation, 0n, "later allocation cannot exceed global ceiling");
  const partialAllocation = calculateGlobalAllocation(1_000n, 600n, 400n);
  equal(partialAllocation, 200n, "only remaining capacity can be allocated");
  equal(calculateGlobalAllocation(1_000n, 900n, 100n), 0n, "existing over-ceiling allocation blocks new trades");
});

Deno.test("withdrawal fee is 3 percent and network fee is separate", () => {
  const result = calculateWithdrawal(1_000_000_000n, 5_000n);
  equal(result.platformFeeLamports, 30_000_000n, "3 percent fee");
  equal(result.networkFeeLamports, 5_000n, "actual network fee");
  equal(result.netLamports, 969_995_000n, "net transfer");
});

Deno.test("deposit verification rejects another sender and accepts only direct incoming SOL transfer", () => {
  const ix = [{ program: "system", parsed: { type: "transfer", info: {
    source: "owner", destination: "pool", lamports: "250000000"
  } } }];
  equal(sumVerifiedIncomingTransfers(ix, "owner", "pool"), 250_000_000n, "verified transfer");
  let threw = false;
  try { sumVerifiedIncomingTransfers(ix, "impostor", "pool"); } catch { threw = true; }
  assert(threw, "mismatched sender must not be credited");
});

Deno.test("pro-rata allocation preserves every lamport", () => {
  const result = allocateProRata(10n, [
    { wallet: "B", investedLamports: 1n },
    { wallet: "A", investedLamports: 2n },
  ]);
  equal([...result.values()].reduce((a, b) => a + b, 0n), 10n, "sum conserved");
});

Deno.test("withdrawal rejects amounts consumed by the platform and network fees", () => {
  let threw = false;
  try { calculateWithdrawal(10_000n, 9_700n); } catch { threw = true; }
  assert(threw, "withdrawal must not create a zero or negative transfer");
});

Deno.test("trade allocation never exceeds each participant's available balance", () => {
  const people: ParticipantBalance[] = [
    { wallet: "A", availableLamports: 101n, allocatedLamports: 50n, joinedAt: 0 },
    { wallet: "B", availableLamports: 99n, allocatedLamports: 0n, joinedAt: 0 },
  ];
  const { snapshot, allocations } = createTradeSnapshot("trade-safe", "mint", 10, people, 8_000);
  for (const person of people) {
    assert((allocations.get(person.wallet) || 0n) <= person.availableLamports,
      "allocation cannot exceed available funds");
  }
  equal(snapshot.totalInvestedLamports, [...allocations.values()].reduce((a, b) => a + b, 0n),
    "snapshot total must equal allocated amounts");
});

Deno.test("settlement rejects negative real network costs", () => {
  const { snapshot } = createTradeSnapshot("trade-cost", "mint", 10, [
    { wallet: "A", availableLamports: 1_000n, allocatedLamports: 0n, joinedAt: 0 },
  ], 10_000);
  let threw = false;
  try { settleTrade(snapshot, 100n, -1n); } catch { threw = true; }
  assert(threw, "negative costs must be rejected");
});

Deno.test("market websocket reconnect backoff is bounded and grows exponentially", () => {
  const delays = [0, 1, 2, 3, 4, 5, 6, 20].map(marketReconnectDelayMs);
  const expected = [1_000, 2_000, 4_000, 8_000, 16_000, 30_000, 30_000, 30_000];
  assert(delays.every((delay, index) => delay === expected[index]), "reconnect delays must grow and remain capped");
  equal(marketReconnectDelayMs(-10), 1_000, "negative attempts are clamped");
  equal(marketReconnectDelayMs(Number.NaN), 1_000, "invalid attempts are safe");
});

Deno.test("pro-rata allocation rejects negative, duplicate, and blank wallet weights", () => {
  const invalidWeights = [
    [{ wallet: "A", investedLamports: 10n }, { wallet: "B", investedLamports: -1n }],
    [{ wallet: "A", investedLamports: 10n }, { wallet: "A", investedLamports: 5n }],
    [{ wallet: " ", investedLamports: 10n }],
  ];
  for (const weights of invalidWeights) {
    let threw = false;
    try { allocateProRata(10n, weights); } catch { threw = true; }
    assert(threw, "invalid allocation weights must be rejected");
  }
});

Deno.test("pro-rata denominator uses positive weights and conserves all value", () => {
  const result = allocateProRata(100n, [
    { wallet: "A", investedLamports: 3n },
    { wallet: "B", investedLamports: 1n },
    { wallet: "C", investedLamports: 0n },
  ]);
  equal(result.get("A"), 75n, "A share");
  equal(result.get("B"), 25n, "B share");
  equal(result.has("C"), false, "zero weight excluded");
  equal([...result.values()].reduce((a, b) => a + b, 0n), 100n, "all value conserved");
});
