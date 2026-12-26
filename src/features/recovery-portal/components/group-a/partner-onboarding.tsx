import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  CheckCircle2,
  ClipboardCheck,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
  Upload,
  UserCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { KpiTile, ModuleHero, ModuleScopeStrip, ModuleTabBar, OVERVIEW_UI } from '../kit';

type OnbTabId =
  | 'registration'
  | 'kyb-kyc'
  | 'screening-dd'
  | 'workflow-clarifications'
  | 'approval-reverification';

const ONB_TABS: { id: OnbTabId; label: string; icon: typeof UserCheck }[] = [
  { id: 'registration', label: 'Registration & Intake', icon: ClipboardCheck },
  { id: 'kyb-kyc', label: 'KYB / KYC & UBO Checks', icon: UserCheck },
  { id: 'screening-dd', label: 'Screening & Due Diligence', icon: ShieldCheck },
  { id: 'workflow-clarifications', label: 'Workflow & Clarifications', icon: MessageSquareWarning },
  { id: 'approval-reverification', label: 'Approval & Reverification', icon: CheckCircle2 },
];

const VERIFICATION_CHECKS = [
  { item: 'KYB Verification', owner: 'BoldFi KYB Team', evidence: 'Certificate, Registry Extract, Tax ID', score: '100%', status: 'Verified' },
  { item: 'KYC Verification', owner: 'Identity & TSAS', evidence: 'Authorised signatories ID & liveness', score: '100%', status: 'Verified' },
  { item: 'UBO Verification', owner: 'Compliance Desk', evidence: '4 UBO declarations & proof of address', score: '100%', status: 'Verified' },
  { item: 'Director Verification', owner: 'Compliance Desk', evidence: '4 director IDs & CR12 filing', score: '100%', status: 'Verified' },
  { item: 'Licensing Verification', owner: 'Legal & Regulatory', evidence: '9 collection licences across 4 countries', score: '95%', status: '1 Expiring' },
];

const SCREENING_RESULTS = [
  { check: 'AML/CFT Screening', provider: 'BoldFi Risk Engine', lastRun: '2026-12-18', hits: 0, risk: 'Low', status: 'Clear' },
  { check: 'Sanctions Screening', provider: 'OFAC / EU / UN / Local', lastRun: '2026-12-25', hits: 0, risk: 'Low', status: 'Clear' },
  { check: 'PEP Screening', provider: 'Global Watchlist Feed', lastRun: '2026-12-25', hits: 0, risk: 'Low', status: 'Clear' },
  { check: 'Business Due Diligence', provider: 'Internal Review', lastRun: '2026-11-30', hits: 0, risk: 'Low', status: 'Passed' },
  { check: 'Financial Due Diligence', provider: 'Audited FY25 Statements', lastRun: '2026-11-12', hits: 0, risk: 'Low', status: 'Passed' },
  { check: 'Operational Due Diligence', provider: 'Site & InfoSec Audit', lastRun: '2026-11-15', hits: 0, risk: 'Low', status: 'Passed' },
  { check: 'Reference Checks', provider: '3 Institutional Lenders', lastRun: '2025-01-08', hits: 0, risk: 'Low', status: 'Verified' },
  { check: 'Risk Assessment', provider: 'Composite Risk Score', lastRun: '2026-12-20', hits: 0, risk: '18 / 100 (Low)', status: 'Approved' },
];

const WORKFLOW_STAGES = [
  { stage: '1. Partner Registration & Account Creation', date: '2024-11-14', status: 'Completed' },
  { stage: '2. Organization Onboarding & Document Submission', date: '2024-11-28', status: 'Completed' },
  { stage: '3. KYB, KYC, UBO & Director Verification', date: '2024-12-10', status: 'Completed' },
  { stage: '4. AML/CFT, Sanctions, PEP & Due Diligence', date: '2024-12-22', status: 'Completed' },
  { stage: '5. Clarification Requests Resolution', date: '2025-01-04', status: 'Completed' },
  { stage: '6. Risk Committee Approval & Partner Activation', date: '2025-01-12', status: 'Completed' },
  { stage: '7. Periodic Reverification Cycle (2027)', date: 'Scheduled Q2 2027', status: 'Upcoming' },
];

interface ClarificationItem {
  id: string;
  topic: string;
  request: string;
  due: string;
  status: 'Open' | 'Submitted';
}

export function PartnerOnboardingModule({
  sectionId,
  navigate,
}: {
  sectionId?: string;
  navigate: (path: string) => void;
}) {
  const reduced = useReducedMotion();
  const activeTab: OnbTabId = ONB_TABS.some(t => t.id === sectionId)
    ? (sectionId as OnbTabId)
    : 'registration';

  const [clarifications, setClarifications] = useState<ClarificationItem[]>([
    {
      id: 'CLR-2026-08',
      topic: 'Accra Collections Permit Renewal',
      request: 'Upload renewed Ghana permit receipt ahead of 2027-02-09 expiry.',
      due: '2027-01-15',
      status: 'Open',
    },
    {
      id: 'CLR-2026-09',
      topic: 'Updated Indemnity Insurance Endorsement',
      request: 'Confirm $5M aggregate limit covers distressed liquidation execution.',
      due: '2027-01-10',
      status: 'Open',
    },
  ]);

  const [activeClarification, setActiveClarification] = useState<ClarificationItem | null>(null);
  const [responseText, setResponseText] = useState('');

  const setTab = (id: OnbTabId) => navigate(`/partner-onboarding/${id}`);

  const submitClarification = () => {
    if (!activeClarification) return;
    setClarifications(prev =>
      prev.map(c =>
        c.id === activeClarification.id ? { ...c, status: 'Submitted' } : c,
      ),
    );
    toast.success(`Response submitted for ${activeClarification.id}`, {
      description: 'Sent to BoldFi Compliance Team for review.',
    });
    setActiveClarification(null);
    setResponseText('');
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Partner Onboarding, KYB & Continuous Verification"
        description="Track KYB/KYC due diligence, UBO and director screening, AML/CFT, sanctions, licensing verification, clarification requests, and periodic reverification cycles."
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile icon={CheckCircle2} label="Onboarding Status" value="Activated" note="Live since 12 Jan 2025" tone="success" />
          <KpiTile icon={UserCheck} label="KYB / KYC / UBO" value="100% Verified" note="All governance checks clear" tone="success" />
          <KpiTile icon={MessageSquareWarning} label="Open Clarifications" value={clarifications.filter(c => c.status === 'Open').length} note="Action due Jan 2027" tone="warning" />
          <KpiTile icon={ShieldCheck} label="Risk Rating" value="Low (18/100)" note="Periodic review Q2 2027" tone="info" />
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar
          tabs={ONB_TABS}
          activeId={activeTab}
          onChange={setTab}
          layoutId="onb-tab-pill"
        />

      <motion.div
        key={activeTab}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={OVERVIEW_UI.tabBody}
      >
        {/* 1. Registration, Account Creation & Document Submission */}
        {activeTab === 'registration' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 p-4">
              <h3 className="text-sm font-semibold">Partner Registration &amp; Account Creation</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">Organization onboarding baseline record</p>
              <div className="mt-3 space-y-2.5 text-xs">
                {[
                  { label: 'Application Reference', value: 'ONB-RCP-2024-0084' },
                  { label: 'Account Created', value: '14 Nov 2024 · MFA Enforced' },
                  { label: 'Organization Onboarding', value: 'Complete' },
                  { label: 'Primary Admin Account', value: 'David Ochieng (d.ochieng@apexrecovery.co.ke)' },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 px-3 py-2.5">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="font-medium text-foreground">{item.value}</span>
                  </div>
                ))}
              </div>
              <Progress value={100} className="mt-4 h-2" />
            </Card>

            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Document Submission Vault</h3>
                  <p className="text-xs text-muted-foreground">14 verified onboarding documents sealed</p>
                </div>
                <Button size="xs" variant="outline" onClick={() => toast.info('Document upload opened')} className="gap-1">
                  <Upload className="size-3" /> Upload
                </Button>
              </div>
              <ul className="mt-3 divide-y divide-border/50 text-xs">
                {[
                  'Corporate Registration & CR12',
                  'UBO & Director KYC Package (8 files)',
                  'Audited Financial Statements (FY24 & FY25)',
                  'Regional Debt Collection Licences (9 permits)',
                  'AML/CFT & Data Protection Policy v3.2',
                ].map(doc => (
                  <li key={doc} className="flex items-center justify-between py-2.5">
                    <span className="font-medium text-foreground">{doc}</span>
                    <Badge className="rounded-full bg-success/10 text-[10px] text-success">Verified</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}

        {/* 2. KYB / KYC / UBO / Director / Licensing Verification */}
        {activeTab === 'kyb-kyc' && (
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="border-b border-border/60 px-5 py-3.5">
              <h3 className="text-sm font-semibold">KYB, KYC, UBO, Director &amp; Licensing Verification</h3>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Verification Track</TableHead>
                    <TableHead>Reviewing Authority</TableHead>
                    <TableHead>Evidence Basis</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {VERIFICATION_CHECKS.map(v => (
                    <TableRow key={v.item}>
                      <TableCell className="text-xs font-semibold">{v.item}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{v.owner}</TableCell>
                      <TableCell className="text-xs">{v.evidence}</TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">{v.score}</TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={cn(
                            'rounded-full text-[10px]',
                            v.status === 'Verified' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning',
                          )}
                        >
                          {v.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {/* 3. AML/CFT, Sanctions, PEP & Due Diligence */}
        {activeTab === 'screening-dd' && (
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">AML/CFT, Sanctions, PEP Screening &amp; Due Diligence</h3>
                <p className="text-xs text-muted-foreground">Continuous screening powered by BoldFi Risk Engine</p>
              </div>
              <Badge className="rounded-full bg-success/12 text-[10px] text-success">0 Watchlist Hits</Badge>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Check / Assessment</TableHead>
                    <TableHead>Source / Provider</TableHead>
                    <TableHead>Last Run</TableHead>
                    <TableHead className="text-right">Hits</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead>Outcome</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SCREENING_RESULTS.map(s => (
                    <TableRow key={s.check}>
                      <TableCell className="text-xs font-semibold">{s.check}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{s.provider}</TableCell>
                      <TableCell className="font-mono text-xs tabular-nums">{s.lastRun}</TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">{s.hits}</TableCell>
                      <TableCell className="text-xs">{s.risk}</TableCell>
                      <TableCell><Badge className="rounded-full bg-success/10 text-[10px] text-success">{s.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {/* 4. Verification Workflow & Clarification Requests */}
        {activeTab === 'workflow-clarifications' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 p-4">
              <h3 className="mb-3 text-sm font-semibold">Verification Workflow Timeline</h3>
              <ul className="space-y-2">
                {WORKFLOW_STAGES.map(st => (
                  <li key={st.stage} className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/60 px-3 py-2.5 text-xs">
                    <span className="font-medium text-foreground">{st.stage}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[10.5px] text-muted-foreground">{st.date}</span>
                      <Badge variant="secondary" className={cn('rounded-full text-[10px]', st.status === 'Completed' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary')}>
                        {st.status}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 p-4">
              <h3 className="mb-3 text-sm font-semibold">Clarification Requests</h3>
              <div className="space-y-3">
                {clarifications.map(item => (
                  <div key={item.id} className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-semibold text-primary">{item.id}</span>
                      <Badge className={cn('rounded-full text-[10px]', item.status === 'Submitted' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>
                        {item.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-foreground">{item.topic}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{item.request}</p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-[10.5px] text-muted-foreground">Due {item.due}</span>
                      {item.status === 'Open' && (
                        <Button size="xs" onClick={() => setActiveClarification(item)}>
                          Respond
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* 5. Approval & Rejection, Partner Activation & Periodic Reverification */}
        {activeTab === 'approval-reverification' && (
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="gap-2 rounded-2xl border border-border/70 p-4">
              <p className="text-[10.5px] font-bold text-success uppercase tracking-wider">Approval &amp; Rejection</p>
              <p className="text-lg font-bold text-foreground">Approved (Tier 1)</p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Approved by BoldFi Partner Risk Committee on 12 Jan 2025 with zero conditions. Legal &amp; liquidation permissions tracked separately.
              </p>
            </Card>
            <Card className="gap-2 rounded-2xl border border-border/70 p-4">
              <p className="text-[10.5px] font-bold text-primary uppercase tracking-wider">Partner Activation</p>
              <p className="text-lg font-bold text-foreground">Live Production</p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Mandate intake, case execution, field operations, and proceeds declaration rails enabled for KE, NG, GH, and ZM.
              </p>
            </Card>
            <Card className="gap-2 rounded-2xl border border-border/70 p-4">
              <p className="text-[10.5px] font-bold text-warning uppercase tracking-wider">Periodic Reverification</p>
              <p className="text-lg font-bold text-foreground">Due Q2 2027</p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Annual KYB/AML refresh &amp; licence audit scheduled 15 Jun 2027. Automated alerts begin 60 days prior.
              </p>
            </Card>
          </div>
        )}
      </motion.div>

      <div className="flex items-start gap-2.5 rounded-xl border border-border/60 bg-muted/35 px-4 py-2.5 text-[11px] text-muted-foreground">
        <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-primary" />
        Partner onboarding approval &amp; activation decisions remain exclusively under BoldFi governance; partners cannot self-approve KYB or screening checks.
      </div>

      <Dialog open={Boolean(activeClarification)} onOpenChange={open => !open && setActiveClarification(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base">Respond to {activeClarification?.id}</DialogTitle>
            <DialogDescription className="text-xs">{activeClarification?.topic}</DialogDescription>
          </DialogHeader>
          <Textarea
            value={responseText}
            onChange={e => setResponseText(e.target.value)}
            placeholder="Provide clarification details and document reference…"
            rows={4}
            className="text-xs"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setActiveClarification(null)}>Cancel</Button>
            <Button size="sm" onClick={submitClarification}>Submit Response</Button>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
