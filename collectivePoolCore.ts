/**
 * Deterministic accounting primitives for the Noxbot collective pool.
 * All money values are integer lamports; never use floating point for ledger math.
 */
export const LAMPORTS_PER_SOL = 1_000_000_000n;
export const WITHDRAWAL_FEE_BPS = 300n;
export const DEPOSIT_FEE_BPS = 0n;

export interface ParticipantBalance {
  wallet: string;
  availableLamports: bigint;
  allocatedLamports: bigint;
  joinedAt: number;
}

export interface TradeShare {
  wallet: string;
  investedLamports: bigint;
}

export interface TradeSnapshot {
  tradeId: string;
  tokenMint: string;
  openedAt: number;
  totalInvestedLamports: bigint;
  shares: TradeShare[];
}

export interface TradeSettlement {
  netPnlLamports: bigint;
  distributedPnlLamports: bigint;
  unallocatedLossLamports: bigint;
  shares: Array<{ wallet: string; investedLamports: bigint; pnlLamports: bigint; returnedLamports: bigint }>;
}

export function parseSolToLamports(value: string | number): bigint {
  const raw = String(value).trim();
  if (!/^(?:0|[1-9]\d*)(?:\.\d{1,9})?$/.test(raw)) {
    throw new Error("مبلغ SOL غير صالح؛ الحد الأقصى 9 منازل عشرية.");
  }
  const [whole, fraction = ""] = raw.split(".");
  return BigInt(whole) * LAMPORTS_PER_SOL + BigInt((fraction + "000000000").slice(0, 9));
}

export function formatLamports(value: bigint): string {
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const whole = absolute / LAMPORTS_PER_SOL;
  const fraction = (absolute % LAMPORTS_PER_SOL).toString().padStart(9, "0").replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole}${fraction ? "." + fraction : ""}`;
}


export const USDC_MINT_MAINNET = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
export const USDC_DECIMALS = 6;

/** Parse a decimal USDC amount without floating point or rounding. */
export function parseUsdcToUnits(value: string | number): bigint {
  const raw = String(value).trim();
  if (!/^(?:0|[1-9]\\d*)(?:\\.\\d{1,6})?$/.test(raw)) {
    throw new Error("مبلغ USDC غير صالح؛ الحد الأقصى 6 منازل عشرية.");
  }
  const [whole, fraction = ""] = raw.split(".");
  return BigInt(whole) * 1_000_000n + BigInt((fraction + "000000").slice(0, 6));
}

export function formatUsdcUnits(value: bigint): string {
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const whole = absolute / 1_000_000n;
  const fraction = (absolute % 1_000_000n).toString().padStart(6, "0").replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole}${fraction ? "." + fraction : ""}`;
}

/**
 * Verify only checked SPL-token transfers: sender authority, exact mint,
 * six decimals, and destination token account ownership must all match.
 * destinationOwners is built from the transaction's parsed pre/post token balances.
 */
export function sumVerifiedIncomingUsdcTransfers(
  instructions: Array<{ program?: string; parsed?: { type?: string; info?: Record<string, any> } }>,
  senderWallet: string,
  poolWallet: string,
  destinationOwners: Map<string, string>,
  expectedMint = USDC_MINT_MAINNET,
): bigint {
  let received = 0n;
  for (const instruction of instructions) {
    if (instruction.program !== "spl-token" || instruction.parsed?.type !== "transferChecked") continue;
    const info = instruction.parsed.info || {};
    const tokenAmount = info.tokenAmount || {};
    if (info.authority !== senderWallet || info.mint !== expectedMint) continue;
    if (destinationOwners.get(String(info.destination)) !== poolWallet) continue;
    if (Number(tokenAmount.decimals) !== USDC_DECIMALS) continue;
    const amount = BigInt(String(tokenAmount.amount ?? "0"));
    if (amount > 0n) received += amount;
  }
  if (received <= 0n) throw new Error("لم يتم العثور على تحويل USDC SPL موثّق إلى حساب الصندوق.");
  return received;
}

/** Allocate integer lamports proportionally and deterministically; remainder goes to sorted wallets. */
export function allocateProRata(total: bigint, weights: TradeShare[]): Map<string, bigint> {
  if (total < 0n) throw new Error("لا يمكن توزيع مبلغ سالب بهذه الدالة.");
  const denominator = weights.reduce((sum, item) => sum + item.investedLamports, 0n);
  if (denominator <= 0n) return new Map();
  const ordered = [...weights].filter(x => x.investedLamports > 0n).sort((a, b) => a.wallet.localeCompare(b.wallet));
  const result = new Map<string, bigint>();
  let assigned = 0n;
  for (const item of ordered) {
    const share = total * item.investedLamports / denominator;
    result.set(item.wallet, share);
    assigned += share;
  }
  let remainder = total - assigned;
  for (const item of ordered) {
    if (remainder === 0n) break;
    result.set(item.wallet, (result.get(item.wallet) || 0n) + 1n);
    remainder -= 1n;
  }
  return result;
}

/**
 * Snapshot is created at trade-open time. Deposits confirmed later are not present
 * and therefore cannot receive this trade's PnL. Allocated capital cannot be withdrawn.
 */
export function createTradeSnapshot(
  tradeId: string,
  tokenMint: string,
  openedAt: number,
  participants: ParticipantBalance[],
  allocationBps = 8_000,
): { snapshot: TradeSnapshot; allocations: Map<string, bigint> } {
  if (!Number.isInteger(allocationBps) || allocationBps < 1 || allocationBps > 10_000) {
    throw new Error("نسبة تخصيص رأس المال يجب أن تكون بين 1 و10000 نقطة أساس.");
  }
  const shares: TradeShare[] = [];
  const allocations = new Map<string, bigint>();
  for (const participant of [...participants].sort((a, b) => a.wallet.localeCompare(b.wallet))) {
    if (participant.joinedAt > openedAt || participant.availableLamports <= 0n) continue;
    const amount = participant.availableLamports * BigInt(allocationBps) / 10_000n;
    if (amount <= 0n) continue;
    shares.push({ wallet: participant.wallet, investedLamports: amount });
    allocations.set(participant.wallet, amount);
  }
  const totalInvestedLamports = shares.reduce((sum, item) => sum + item.investedLamports, 0n);
  return {
    snapshot: { tradeId, tokenMint, openedAt, totalInvestedLamports, shares },
    allocations,
  };
}

/** Gas is a real trade expense shared only by the participants in that trade snapshot. */
export function settleTrade(
  snapshot: TradeSnapshot,
  grossPnlLamports: bigint,
  actualCostsLamports: bigint,
): TradeSettlement {
  if (actualCostsLamports < 0n) throw new Error("المصاريف الفعلية لا يمكن أن تكون سالبة.");
  if (snapshot.totalInvestedLamports <= 0n || snapshot.shares.length === 0) {
    throw new Error("لا توجد مساهمات محفوظة لهذه الصفقة.");
  }
  const netPnlLamports = grossPnlLamports - actualCostsLamports;
  const totalLoss = netPnlLamports < 0n ? -netPnlLamports : 0n;
  const distributableLoss = totalLoss > snapshot.totalInvestedLamports ? snapshot.totalInvestedLamports : totalLoss;
  const distributedMagnitude = netPnlLamports >= 0n ? netPnlLamports : distributableLoss;
  const allocations = allocateProRata(distributedMagnitude, snapshot.shares);
  const shares = snapshot.shares.map(item => {
    const magnitude = allocations.get(item.wallet) || 0n;
    const pnlLamports = netPnlLamports >= 0n ? magnitude : -magnitude;
    const returnedLamports = item.investedLamports + pnlLamports;
    return { ...item, pnlLamports, returnedLamports };
  });
  const distributedPnlLamports = shares.reduce((sum, item) => sum + item.pnlLamports, 0n);
  return {
    netPnlLamports,
    distributedPnlLamports,
    unallocatedLossLamports: totalLoss - distributableLoss,
    shares,
  };
}

export function calculateWithdrawal(grossLamports: bigint, networkFeeLamports: bigint) {
  if (grossLamports <= 0n) throw new Error("مبلغ السحب يجب أن يكون أكبر من صفر.");
  if (networkFeeLamports < 0n) throw new Error("رسوم الشبكة غير صالحة.");
  const platformFeeLamports = grossLamports * WITHDRAWAL_FEE_BPS / 10_000n;
  const netLamports = grossLamports - platformFeeLamports - networkFeeLamports;
  if (netLamports <= 0n) throw new Error("المبلغ لا يكفي بعد عمولة السحب ورسوم الشبكة.");
  return { grossLamports, platformFeeLamports, networkFeeLamports, netLamports };
}

/** Only credit a deposit if the confirmed transaction contains a direct SOL transfer from its owner to the pool. */
export function sumVerifiedIncomingTransfers(
  instructions: Array<{ program?: string; parsed?: { type?: string; info?: Record<string, unknown> } }>,
  senderWallet: string,
  poolWallet: string,
): bigint {
  let received = 0n;
  for (const instruction of instructions) {
    if (instruction.program !== "system" || instruction.parsed?.type !== "transfer") continue;
    const info = instruction.parsed.info || {};
    if (info.source !== senderWallet || info.destination !== poolWallet) continue;
    const lamports = BigInt(String(info.lamports ?? "0"));
    if (lamports > 0n) received += lamports;
  }
  if (received <= 0n) throw new Error("لم يتم العثور على تحويل SOL مباشر من محفظتك إلى محفظة الصندوق.");
  return received;
}
