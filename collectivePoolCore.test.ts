import { marketReconnectDelayMs } from "./marketReconnect.ts";
import {
  allocateProRata,
  calculateWithdrawal,
  createTradeSnapshot,
  formatLamports,
  parseSolToLamports,
  settleTrade,
  sumVerifiedIncomingTransfers,
  parseUsdcToUnits,
  formatUsdcUnits,
  sumVerifiedIncomingUsdcTransfers,
  USDC_MINT_MAINNET,
  type ParticipantBalance,
} from "./collectivePoolCore.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
function equal(actual: unknown, expected: unknown, message: string) {
  assert(actual === expected, `${message}: expected ${String(expected)}, got ${String(actual)}`);
}


Deno.test("USDC parsing uses exact six-decimal integer units", () => {
  equal(parseUsdcToUnits("1.000001"), 1_000_001n, "USDC parse");
  equal(formatUsdcUnits(1_230_000n), "1.23", "USDC format");
  let threw = false;
  try { parseUsdcToUnits("0.0000001"); } catch { threw = true; }
  assert(threw, "more than 6 decimals must be rejected");
});

Deno.test("USDC SPL verifier accepts only sender-authorized checked transfers to pool-owned token accounts", () => {
  const instructions = [{
    program: "spl-token",
    parsed: { type: "transferChecked", info: {
      authority: "owner", source: "ownerAta", destination: "poolAta",
      mint: USDC_MINT_MAINNET, tokenAmount: { amount: "2500000", decimals: 6 }
    } }
  }];
  const owners = new Map([["poolAta", "pool"]]);
  equal(sumVerifiedIncomingUsdcTransfers(instructions, "owner", "pool", owners), 2_500_000n,
    "verified USDC units");
  let rejected = false;
  try { sumVerifiedIncomingUsdcTransfers(instructions, "impostor", "pool", owners); } catch { rejected = true; }
  assert(rejected, "wrong sender must be rejected");
  rejected = false;
  try { sumVerifiedIncomingUsdcTransfers(instructions, "owner", "pool", new Map([["poolAta", "attacker"]])); } catch { rejected = true; }
  assert(rejected, "token account not owned by pool must be rejected");
  rejected = false;
  try { sumVerifiedIncomingUsdcTransfers(instructions, "owner", "pool", owners, "wrong-mint"); } catch { rejected = true; }
  assert(rejected, "wrong mint must be rejected");
});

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
