import { useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  Landmark,
  Link2,
  Lock,
  Plus,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { RoleId } from '../../governance';
import {
  KpiTile,
  LifecycleStepper,
  ModuleHero,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { FinanceControlBanner, formatMoney } from './group-f-data';

type TabId =
  | 'overview'
  | 'banks'
  | 'wallets'
  | 'remittance'
  | 'routing'
  | 'history';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Building2 },
  { id: 'banks', label: 'Bank Accounts', icon: Landmark },
  { id: 'wallets', label: 'Wallets & Rails', icon: Wallet },
  { id: 'remittance', label: 'Send to Capital Providers', icon: Send },
  { id: 'routing', label: 'Auto-Sweep Rules', icon: RefreshCw },
  { id: 'history', label: 'Remittance History', icon: Activity },
] as const;

const REM_STEPS = [
  'Awaiting Approval',
  'Instruction Created',
  'Submitted to Payment System',
  'Bank Accepted',
  'Processing',
  'Settled',
  'Reconciled',
];

interface BankAccount {
  id: string;
  label: string;
  bankName: string;
  accountMasked: string;
  swiftOrRouting: string;
  currency: 'USD' | 'EUR' | 'KES' | 'GHS';
  purpose: 'Collections Escrow' | 'Operating Payout' | 'Capital Provider Sweep';
  country: string;
  status: 'Verified' | 'Pending Micro-Deposit' | 'Under KYB Review';
  isDefault: boolean;
}

interface WalletIntegration {
  id: string;
  name: string;
  railType: 'Treasury Stablecoin Wallet' | 'Institutional Custody API' | 'Real-Time Bank Rail';
  networkOrProvider: string;
  addressMasked: string;
  currency: string;
  dailyLimitUsd: number;
  webhookStatus: 'Healthy' | 'Degraded' | 'Disconnected';
  status: 'Connected' | 'Pending Approval' | 'Paused';
  lastPing: string;
}

interface RemittanceInstruction {
  id: string;
  beneficiarySpv: string;
  sourceAccount: string;
  caseOrBatchRef: string;
  verifiedPoolUsd: number;
  amountUsd: number;
  fxRate: string;
  rail: string;
  bankRef: string;
  createdBy: string;
  status: (typeof REM_STEPS)[number] | 'Cancelled';
  createdAt: string;
}

const INITIAL_BANKS: BankAccount[] = [
  { id: 'ACCT-01', label: 'Apex USD Recovery Escrow', bankName: 'Standard Chartered', accountMasked: '····4821', swiftOrRouting: 'SCBLKENX', currency: 'USD', purpose: 'Collections Escrow', country: 'Kenya', status: 'Verified', isDefault: true },
  { id: 'ACCT-02', label: 'Apex Partner Payout Operating', bankName: 'Citibank Europe', accountMasked: '····9104', swiftOrRouting: 'CITIIE2X', currency: 'USD', purpose: 'Operating Payout', country: 'Ireland', status: 'Verified', isDefault: false },
  { id: 'ACCT-03', label: 'Ghana Cedi Local Collections', bankName: 'Ecobank Ghana', accountMasked: '····3317', swiftOrRouting: 'ECOCGHAC', currency: 'GHS', purpose: 'Collections Escrow', country: 'Ghana', status: 'Verified', isDefault: false },
  { id: 'ACCT-04', label: 'Euro Cross-Border Sweep Account', bankName: 'Deutsche Bank', accountMasked: '····6602', swiftOrRouting: 'DEUTDEFF', currency: 'EUR', purpose: 'Capital Provider Sweep', country: 'Germany', status: 'Pending Micro-Deposit', isDefault: false },
];

const INITIAL_WALLETS: WalletIntegration[] = [
  { id: 'WLT-01', name: 'BoldFi USDC Settlement Treasury', railType: 'Treasury Stablecoin Wallet', networkOrProvider: 'Circle Institutional · Base', addressMasked: '0x71C…9A4F', currency: 'USDC', dailyLimitUsd: 1000000, webhookStatus: 'Healthy', status: 'Connected', lastPing: '18s ago' },
  { id: 'WLT-02', name: 'Cross-Border FX Liquidity Rail', railType: 'Real-Time Bank Rail', networkOrProvider: 'J.P. Morgan Kinexys / SWIFT GPI', addressMasked: 'GPI-APEX-09', currency: 'USD / EUR', dailyLimitUsd: 2500000, webhookStatus: 'Healthy', status: 'Connected', lastPing: '1m ago' },
  { id: 'WLT-03', name: 'Custody Multi-Sig Vault (Backup)', railType: 'Institutional Custody API', networkOrProvider: 'Fireblocks Vault #12', addressMasked: '0xB24…11D8', currency: 'USDC / EURC', dailyLimitUsd: 500000, webhookStatus: 'Healthy', status: 'Pending Approval', lastPing: '4m ago' },
];

const INITIAL_REMITTANCES: RemittanceInstruction[] = [
  { id: 'REM-501', beneficiarySpv: 'BoldFi Gulf Trade SPV (Capital Pool)', sourceAccount: 'ACCT-01 (····4821)', caseOrBatchRef: 'COL-1002 · RC-2026-0134', verifiedPoolUsd: 164500, amountUsd: 164500, fxRate: '1.0000 USD/USD (Locked)', rail: 'SWIFT GPI Wire', bankRef: 'GPI-2026-88412', createdBy: 'R. Adebayo', status: 'Bank Accepted', createdAt: '2026-12-25 11:20 UTC' },
  { id: 'REM-502', beneficiarySpv: 'BoldFi West Africa Facility SPV', sourceAccount: 'ACCT-01 (····4821)', caseOrBatchRef: 'COL-1001 · RC-2026-0129', verifiedPoolUsd: 95000, amountUsd: 88350, fxRate: '1.0000 USD/USD (Locked)', rail: 'USDC Settlement Rail', bankRef: 'tx:0x9f2c…44e1', createdBy: 'T. Balogun', status: 'Settled', createdAt: '2026-12-16 09:15 UTC' },
  { id: 'REM-503', beneficiarySpv: 'BoldFi Trade Receivables Trust I', sourceAccount: 'ACCT-01 (····4821)', caseOrBatchRef: 'COL-1004 · RC-2026-0148', verifiedPoolUsd: 29100, amountUsd: 27280, fxRate: '1.0000 USD/USD (Locked)', rail: 'SWIFT GPI Wire', bankRef: 'Pending release', createdBy: 'A. Kamara', status: 'Awaiting Approval', createdAt: '2026-12-26 08:40 UTC' },
];

const INITIAL_SWEEP_RULES = [
  { id: 'SWP-01', name: 'Verified USD Collections → Capital Provider SPV', mandate: 'All active USD mandates', rail: 'SWIFT GPI Wire', cadence: 'Daily 16:00 UTC (net of fees)', minUsd: 5000, enabled: true },
  { id: 'SWP-02', name: 'Verified Liquidation Awards → Treasury USDC Vault', mandate: 'MND-GH-012 / Auction awards', rail: 'USDC Base Rail', cadence: 'On verified settlement', minUsd: 10000, enabled: true },
  { id: 'SWP-03', name: 'GHS Local Escrow → USD Conversion Sweep', mandate: 'Ghana corridor', rail: 'Approved FX Desk', cadence: 'Weekly Friday (FX lock)', minUsd: 2500, enabled: false },
];

export function AccountsSettlementsModule({
  activeRole: _activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate: (path: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('overview');
  const [banks, setBanks] = useState<BankAccount[]>(INITIAL_BANKS);
  const [wallets, setWallets] = useState<WalletIntegration[]>(INITIAL_WALLETS);
  const [remittances, setRemittances] = useState<RemittanceInstruction[]>(INITIAL_REMITTANCES);
  const [sweepRules, setSweepRules] = useState(INITIAL_SWEEP_RULES);

  // Sheets & Modals
  const [remSheet, setRemSheet] = useState<RemittanceInstruction | null>(null);
  const [addBankOpen, setAddBankOpen] = useState(false);
  const [bkLabel, setBkLabel] = useState('');
  const [bkName, setBkName] = useState('');
  const [bkSwift, setBkSwift] = useState('');
  const [bkCurrency, setBkCurrency] = useState<BankAccount['currency']>('USD');

  const [addWalletOpen, setAddWalletOpen] = useState(false);
  const [wlName, setWlName] = useState('');
  const [wlNet, setWlNet] = useState('Base · USDC');
  const [wlAddr, setWlAddr] = useState('');

  const [sweepOpen, setSweepOpen] = useState(false);
  const [swName, setSwName] = useState('');
  const [swMandate, setSwMandate] = useState('All active USD mandates');
  const [swRail, setSwRail] = useState('SWIFT GPI Wire');
  const [swMin, setSwMin] = useState('5000');

  const [sendOpen, setSendOpen] = useState(false);
  const [remSpv, setRemSpv] = useState('BoldFi Trade Receivables Trust I');
  const [remSource, setRemSource] = useState('ACCT-01 (····4821)');
  const [remRail, setRemRail] = useState('SWIFT GPI Wire');
  const [remAmount, setRemAmount] = useState('12400');
  const [remAck, setRemAck] = useState(false);

  const verifiedPoolRemaining = 291000 - remittances.filter(r => r.status === 'Settled' || r.status === 'Reconciled' || r.status === 'Bank Accepted' || r.status === 'Processing').reduce((s, r) => s + r.amountUsd, 0);

  const handleAdvanceRem = (id: string) => {
    setRemittances(prev => prev.map(r => {
      if (r.id !== id) return r;
      if (r.status === 'Awaiting Approval' && r.createdBy === 'Current User') return r;
      const idx = REM_STEPS.indexOf(r.status);
      if (idx === -1 || idx >= REM_STEPS.length - 1) return r;
      const next = REM_STEPS[idx + 1];
      return {
        ...r,
        status: next,
        bankRef: next === 'Submitted to Payment System' ? `GPI-2026-${Math.floor(10000 + Math.random() * 89999)}` : r.bankRef,
      };
    }));
  };

  const activeRemSheet = remSheet ? remittances.find(r => r.id === remSheet.id) ?? remSheet : null;

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Accounts, Wallets & Capital Provider Settlements"
        description="Manage verified bank/escrow accounts, institutional wallet integrations, automated sweep rules, and maker-checker remittances sending verified recovered proceeds to BoldFi capital providers."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => setAddBankOpen(true)}><Plus className="size-3.5" /> Add Bank Account</Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => setSendOpen(true)}><Send className="size-3.5" /> Remit to Capital Provider</Button>
          </>
        }
        notice={
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <ShieldAlert className="size-4 shrink-0 text-warning" />
            <span><strong className="text-foreground">Verified Funds & Finality Control:</strong> Only verified proceeds may be remitted. Maker-checker blocks self-approval; bank acceptance ≠ settled finality.</span>
          </div>
        }
      />

      <FinanceControlBanner periodLabel="Treasury & Remittance Rails · Live Health OK" navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="group-f-accounts-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'overview' && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <KpiTile icon={Landmark} label="Verified Banks" value={banks.filter(b => b.status === 'Verified').length} note={`${banks.length} registered`} tone="success" onClick={() => setTab('banks')} />
                <KpiTile icon={Wallet} label="Connected Wallets" value={wallets.filter(w => w.status === 'Connected').length} note="Webhooks healthy" tone="success" onClick={() => setTab('wallets')} />
                <KpiTile icon={CheckCircle2} label="Eligible to Remit" value={formatMoney(Math.max(0, verifiedPoolRemaining))} note="Verified proceeds" tone="info" onClick={() => setTab('remittance')} />
                <KpiTile icon={Clock} label="Pending Finality" value={remittances.filter(r => r.status === 'Bank Accepted' || r.status === 'Awaiting Approval' || r.status === 'Processing').length} note="In flight" tone="warning" onClick={() => setTab('remittance')} />
                <KpiTile icon={RefreshCw} label="Auto-Sweep Rules" value={sweepRules.filter(s => s.enabled).length} note="Active routing" tone="info" onClick={() => setTab('routing')} />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={ShieldCheck} title="Rail Health Summary" description="Live connectivity of treasury wallets and bank APIs">
                  <div className="space-y-2.5 text-xs">
                    {wallets.map(w => (
                      <div key={w.id} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/55 px-3.5 py-2.5">
                        <div><p className="font-semibold">{w.name}</p><p className="text-[11px] text-muted-foreground">{w.networkOrProvider} · Ping {w.lastPing}</p></div>
                        <StatusPill status={w.status} />
                      </div>
                    ))}
                  </div>
                </PanelCard>
                <PanelCard icon={Send} title="Recent Capital Provider Remittances" description="Verified proceeds transferred back to BoldFi SPVs">
                  <div className="space-y-2.5 text-xs">
                    {remittances.map(r => (
                      <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/55 px-3.5 py-2.5">
                        <div><p className="font-semibold">{r.id} · {r.beneficiarySpv}</p><p className="text-[11px] text-muted-foreground">{r.rail} · {formatMoney(r.amountUsd)}</p></div>
                        <StatusPill status={r.status} />
                      </div>
                    ))}
                  </div>
                </PanelCard>
              </div>
            </div>
          )}

          {tab === 'banks' && (
            <PanelCard icon={Landmark} title="Verified Bank Accounts & Escrow Directory" description="Masked account numbers — verify pending micro-deposit accounts prior to default selection" action={<Button size="xs" className="gap-1" onClick={() => setAddBankOpen(true)}><Plus className="size-3" /> Add Bank Account</Button>}>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Account</TableHead><TableHead>Bank & SWIFT</TableHead><TableHead>Purpose</TableHead><TableHead>Currency / Country</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {banks.map(b => (
                      <TableRow key={b.id}>
                        <TableCell className="text-xs"><div className="font-mono font-semibold text-primary">{b.id} · {b.accountMasked}</div><div className="font-medium">{b.label}</div></TableCell>
                        <TableCell className="text-xs"><div>{b.bankName}</div><div className="font-mono text-[10.5px] text-muted-foreground">{b.swiftOrRouting}</div></TableCell>
                        <TableCell className="text-xs">{b.purpose}</TableCell>
                        <TableCell className="text-xs">{b.currency} · {b.country}</TableCell>
                        <TableCell><StatusPill status={b.status} /></TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1.5">
                            {b.status !== 'Verified' && (
                              <Button size="xs" variant="outline" onClick={() => setBanks(prev => prev.map(x => (x.id === b.id ? { ...x, status: 'Verified' } : x)))}>Confirm Verify</Button>
                            )}
                            {b.isDefault ? <Badge variant="secondary" className="text-[10px]">Default</Badge> : (
                              <Button size="xs" variant="ghost" disabled={b.status !== 'Verified'} onClick={() => setBanks(prev => prev.map(x => ({ ...x, isDefault: x.id === b.id })))}>Set Default</Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'wallets' && (
            <PanelCard icon={Wallet} title="Institutional Wallets & Payment Rail Integrations" description="Test connectivity, approve pending vaults, or pause rails" action={<Button size="xs" className="gap-1" onClick={() => setAddWalletOpen(true)}><Link2 className="size-3" /> Connect Wallet</Button>}>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {wallets.map(w => (
                  <Card key={w.id} className="glass-card rounded-2xl border border-border/70 p-4 text-xs space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div><p className="font-mono font-semibold text-primary">{w.id}</p><h3 className="text-sm font-semibold">{w.name}</h3></div>
                      <StatusPill status={w.status} />
                    </div>
                    <div className="rounded-lg border border-border/50 bg-background/55 p-2.5 space-y-1">
                      <p><strong>Network:</strong> {w.networkOrProvider}</p>
                      <p><strong>Address:</strong> <span className="font-mono">{w.addressMasked}</span></p>
                      <p><strong>Daily Limit:</strong> {formatMoney(w.dailyLimitUsd)}</p>
                      <p><strong>Webhook:</strong> {w.webhookStatus} ({w.lastPing})</p>
                    </div>
                    <div className="flex gap-1.5">
                      <Button size="xs" variant="outline" className="flex-1 gap-1" onClick={() => setWallets(prev => prev.map(x => (x.id === w.id ? { ...x, lastPing: 'Just now', webhookStatus: 'Healthy' } : x)))}><RefreshCw className="size-3" /> Ping</Button>
                      {w.status === 'Pending Approval' ? (
                        <Button size="xs" className="flex-1" onClick={() => setWallets(prev => prev.map(x => (x.id === w.id ? { ...x, status: 'Connected' } : x)))}>Approve</Button>
                      ) : (
                        <Button size="xs" variant="ghost" className="flex-1" onClick={() => setWallets(prev => prev.map(x => (x.id === w.id ? { ...x, status: x.status === 'Paused' ? 'Connected' : 'Paused' } : x)))}>{w.status === 'Paused' ? 'Resume' : 'Pause'}</Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </PanelCard>
          )}

          {tab === 'remittance' && (
            <PanelCard icon={Send} title="Capital Provider Remittance Desk" description="Enforces verified funds cap, creator ≠ approver maker-checker, and finality progression" action={<Button size="xs" className="gap-1" onClick={() => setSendOpen(true)}><Send className="size-3" /> New Remittance</Button>}>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Remittance</TableHead><TableHead>Beneficiary SPV</TableHead><TableHead>Source / Rail</TableHead><TableHead>Amount / FX</TableHead><TableHead>Bank / Chain Ref</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {remittances.map(r => {
                      const isSelfPending = r.status === 'Awaiting Approval' && r.createdBy === 'Current User';
                      return (
                        <TableRow key={r.id}>
                          <TableCell className="text-xs"><div className="font-mono font-semibold text-primary">{r.id}</div><div className="text-[10.5px] text-muted-foreground">{r.createdAt}</div></TableCell>
                          <TableCell className="text-xs"><div className="font-medium">{r.beneficiarySpv}</div><div className="text-[10.5px] text-muted-foreground">{r.caseOrBatchRef}</div></TableCell>
                          <TableCell className="text-xs"><div>{r.sourceAccount}</div><div className="text-[10.5px] text-muted-foreground">{r.rail}</div></TableCell>
                          <TableCell className="text-xs"><div className="font-semibold tabular-nums">{formatMoney(r.amountUsd)}</div><div className="text-[10.5px] text-muted-foreground">{r.fxRate}</div></TableCell>
                          <TableCell className="font-mono text-[11px]">{r.bankRef}</TableCell>
                          <TableCell><StatusPill status={r.status} /></TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button size="xs" variant="ghost" onClick={() => setRemSheet(r)}><Eye className="size-3.5" /></Button>
                              {r.status !== 'Reconciled' && r.status !== 'Cancelled' && (
                                <Button size="xs" variant="outline" disabled={isSelfPending} title={isSelfPending ? 'Creator cannot self-approve' : undefined} onClick={() => handleAdvanceRem(r.id)}>
                                  {isSelfPending ? 'Self-Lock' : 'Advance'}
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'routing' && (
            <PanelCard icon={RefreshCw} title="Automated Sweep & Routing Rules" description="Only independently verified proceeds qualify for automated sweeps" action={<Button size="xs" className="gap-1" onClick={() => setSweepOpen(true)}><Plus className="size-3" /> Add Rule</Button>}>
              <div className="space-y-3 text-xs">
                {sweepRules.map(sr => (
                  <div key={sr.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/55 p-4">
                    <div>
                      <div className="flex items-center gap-2"><span className="font-mono font-semibold text-primary">{sr.id}</span><span className="text-sm font-semibold">{sr.name}</span></div>
                      <p className="mt-0.5 text-muted-foreground">{sr.mandate} · {sr.rail} · {sr.cadence} · Min {formatMoney(sr.minUsd)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-muted-foreground">{sr.enabled ? 'Active' : 'Paused'}</span>
                      <Switch checked={sr.enabled} onCheckedChange={v => setSweepRules(prev => prev.map(x => (x.id === sr.id ? { ...x, enabled: v } : x)))} />
                    </div>
                  </div>
                ))}
              </div>
            </PanelCard>
          )}

          {tab === 'history' && (
            <PanelCard icon={Activity} title="Remittance Finality & Integration Audit" description="Distinguishes bank acceptance from settled finality">
              <div className="space-y-2 text-xs">
                {remittances.map(r => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/50 px-3.5 py-2.5">
                    <div><span className="font-mono font-semibold text-primary">{r.id}</span> · {formatMoney(r.amountUsd)} → {r.beneficiarySpv} ({r.rail})</div>
                    <div className="flex items-center gap-2"><span className="text-[11px] text-muted-foreground">By {r.createdBy}</span><StatusPill status={r.status} /></div>
                  </div>
                ))}
                <Button size="xs" variant="outline" className="mt-2 gap-1" onClick={() => navigate('/settlement-reconciliation')}>Open Reconciliation <ArrowUpRight className="size-3" /></Button>
              </div>
            </PanelCard>
          )}
        </div>
      </div>

      {/* Remittance Detail & Finality Sheet */}
      <Sheet open={Boolean(activeRemSheet)} onOpenChange={open => !open && setRemSheet(null)}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          {activeRemSheet && (
            <>
              <SheetHeader><SheetTitle>{activeRemSheet.id} — Remittance Receipt</SheetTitle><SheetDescription>{activeRemSheet.beneficiarySpv}</SheetDescription></SheetHeader>
              <div className="mt-5 space-y-4 text-xs">
                <LifecycleStepper sequence={REM_STEPS} current={activeRemSheet.status} />
                <div className="rounded-xl border border-border/60 bg-muted/25 p-3 space-y-1">
                  <p><strong>Amount:</strong> {formatMoney(activeRemSheet.amountUsd)}</p>
                  <p><strong>Source:</strong> {activeRemSheet.sourceAccount}</p>
                  <p><strong>Rail / FX:</strong> {activeRemSheet.rail} · {activeRemSheet.fxRate}</p>
                  <p><strong>Bank / Chain Ref:</strong> <span className="font-mono">{activeRemSheet.bankRef}</span></p>
                </div>
                {(activeRemSheet.status === 'Awaiting Approval' || activeRemSheet.status === 'Instruction Created') && (
                  <Button size="sm" variant="outline" className="w-full text-destructive" onClick={() => { setRemittances(prev => prev.map(x => (x.id === activeRemSheet.id ? { ...x, status: 'Cancelled' } : x))); setRemSheet(null); }}>Cancel Instruction</Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Modals */}
      <Dialog open={addBankOpen} onOpenChange={setAddBankOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Register Banking / Escrow Account</DialogTitle><DialogDescription>Queued for KYB and micro-deposit verification.</DialogDescription></DialogHeader>
          <div className="space-y-3 text-xs">
            <Input value={bkLabel} onChange={e => setBkLabel(e.target.value)} placeholder="Account Label" className="h-9 text-xs" />
            <Input value={bkName} onChange={e => setBkName(e.target.value)} placeholder="Bank Name" className="h-9 text-xs" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input value={bkSwift} onChange={e => setBkSwift(e.target.value)} placeholder="SWIFT / Routing" className="h-9 text-xs font-mono" />
              <Select value={bkCurrency} onValueChange={v => setBkCurrency(v as BankAccount['currency'])}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD</SelectItem><SelectItem value="EUR">EUR</SelectItem><SelectItem value="KES">KES</SelectItem><SelectItem value="GHS">GHS</SelectItem></SelectContent></Select>
            </div>
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setAddBankOpen(false)}>Cancel</Button><Button size="sm" disabled={!bkLabel.trim() || !bkName.trim()} onClick={() => { setBanks(prev => [{ id: `ACCT-0${prev.length + 1}`, label: bkLabel.trim(), bankName: bkName.trim(), accountMasked: `····${Math.floor(1000 + Math.random() * 8999)}`, swiftOrRouting: bkSwift.trim() || 'PENDING', currency: bkCurrency, purpose: 'Collections Escrow', country: 'Multi-Currency', status: 'Under KYB Review', isDefault: false }, ...prev]); setAddBankOpen(false); setBkLabel(''); setBkName(''); setBkSwift(''); }}>Submit</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addWalletOpen} onOpenChange={setAddWalletOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Connect Treasury Wallet / Rail</DialogTitle></DialogHeader>
          <div className="space-y-3 text-xs">
            <Input value={wlName} onChange={e => setWlName(e.target.value)} placeholder="Wallet / Rail Name" className="h-9 text-xs" />
            <Input value={wlNet} onChange={e => setWlNet(e.target.value)} placeholder="Network / Provider" className="h-9 text-xs" />
            <Input value={wlAddr} onChange={e => setWlAddr(e.target.value)} placeholder="Address / Endpoint ID" className="h-9 text-xs font-mono" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setAddWalletOpen(false)}>Cancel</Button><Button size="sm" disabled={!wlName.trim() || !wlAddr.trim()} onClick={() => { setWallets(prev => [{ id: `WLT-0${prev.length + 1}`, name: wlName.trim(), railType: 'Treasury Stablecoin Wallet', networkOrProvider: wlNet, addressMasked: wlAddr.slice(0, 6) + '…' + wlAddr.slice(-4), currency: 'USDC', dailyLimitUsd: 500000, webhookStatus: 'Healthy', status: 'Pending Approval', lastPing: 'Just now' }, ...prev]); setAddWalletOpen(false); setWlName(''); setWlAddr(''); }}>Connect</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={sweepOpen} onOpenChange={setSweepOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Create Auto-Sweep Rule</DialogTitle></DialogHeader>
          <div className="space-y-3 text-xs">
            <Input value={swName} onChange={e => setSwName(e.target.value)} placeholder="Rule Name" className="h-9 text-xs" />
            <Input value={swMandate} onChange={e => setSwMandate(e.target.value)} placeholder="Mandate Scope" className="h-9 text-xs" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input value={swRail} onChange={e => setSwRail(e.target.value)} placeholder="Rail" className="h-9 text-xs" />
              <Input type="number" value={swMin} onChange={e => setSwMin(e.target.value)} placeholder="Min Amount ($)" className="h-9 text-xs" />
            </div>
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setSweepOpen(false)}>Cancel</Button><Button size="sm" disabled={!swName.trim()} onClick={() => { setSweepRules(prev => [{ id: `SWP-0${prev.length + 1}`, name: swName.trim(), mandate: swMandate, rail: swRail, cadence: 'Daily 16:00 UTC', minUsd: Number(swMin) || 0, enabled: true }, ...prev]); setSweepOpen(false); setSwName(''); }}>Add Rule</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={sendOpen} onOpenChange={setSendOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Create Capital Provider Remittance</DialogTitle><DialogDescription>Eligible verified balance: {formatMoney(Math.max(0, verifiedPoolRemaining))}.</DialogDescription></DialogHeader>
          <div className="space-y-3 text-xs">
            <Select value={remSpv} onValueChange={setRemSpv}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="BoldFi Trade Receivables Trust I">BoldFi Trade Receivables Trust I</SelectItem><SelectItem value="BoldFi Gulf Trade SPV (Capital Pool)">BoldFi Gulf Trade SPV (Capital Pool)</SelectItem><SelectItem value="BoldFi West Africa Facility SPV">BoldFi West Africa Facility SPV</SelectItem></SelectContent></Select>
            <div className="grid gap-3 sm:grid-cols-2">
              <Select value={remSource} onValueChange={setRemSource}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ACCT-01 (····4821)">ACCT-01 (····4821)</SelectItem><SelectItem value="WLT-01 (0x71C…9A4F)">WLT-01 (0x71C…9A4F)</SelectItem></SelectContent></Select>
              <Select value={remRail} onValueChange={setRemRail}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="SWIFT GPI Wire">SWIFT GPI Wire</SelectItem><SelectItem value="USDC Settlement Rail">USDC Settlement Rail</SelectItem></SelectContent></Select>
            </div>
            <Input type="number" value={remAmount} onChange={e => setRemAmount(e.target.value)} className="h-9 text-xs" />
            <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-muted/25 px-3 py-2 text-[11px]"><Lock className="size-3.5 text-primary" />FX Rate Locked: <strong>1.0000 USD/USD</strong></div>
            <label className="flex items-start gap-2 rounded-lg border border-border/60 bg-muted/30 p-2.5"><Checkbox checked={remAck} onCheckedChange={v => setRemAck(Boolean(v))} className="mt-0.5" /><span className="text-[11px] text-muted-foreground">Draws solely from verified proceeds; independent approval required before release.</span></label>
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setSendOpen(false)}>Cancel</Button><Button size="sm" disabled={!remAck || (Number(remAmount) || 0) <= 0 || Number(remAmount) > verifiedPoolRemaining} onClick={() => { setRemittances(prev => [{ id: `REM-${501 + prev.length}`, beneficiarySpv: remSpv, sourceAccount: remSource, caseOrBatchRef: 'Verified Proceeds Pool', verifiedPoolUsd: verifiedPoolRemaining, amountUsd: Number(remAmount) || 0, fxRate: '1.0000 USD/USD (Locked)', rail: remRail, bankRef: 'Pending approval', createdBy: 'Current User', status: 'Awaiting Approval', createdAt: '2026-12-26 Just now' }, ...prev]); setSendOpen(false); setRemAck(false); setTab('remittance'); }}>Queue for Approval</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
