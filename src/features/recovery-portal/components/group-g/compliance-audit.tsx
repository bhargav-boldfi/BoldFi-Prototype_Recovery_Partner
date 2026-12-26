import { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileCheck2,
  Globe2,
  Lock,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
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
import { GovernanceBanner, canManageCompliance } from './group-g-data';

type TabId = 'overview' | 'obligations' | 'mandate' | 'conduct' | 'data' | 'audits';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'obligations', label: 'Obligations & Jurisd.', icon: Globe2 },
  { id: 'mandate', label: 'Mandate & Personnel', icon: Users },
  { id: 'conduct', label: 'Conduct, AML & COI', icon: ShieldAlert },
  { id: 'data', label: 'Data, ABC & Evidence', icon: Lock },
  { id: 'audits', label: 'Audits, CAPA & Attest', icon: ClipboardCheck },
] as const;

const CAPA_STEPS = ['Issued', 'Partner Response Pending', 'Remediation Proposed', 'Remediation Underway', 'Evidence Submitted', 'Validation Pending', 'Closed'];

const INITIAL_OBLIGATIONS = [
  { id: 'OBL-01', name: 'Debt Collection Agency Licence Renewal', category: 'Licensing', jurisdiction: 'Ghana', source: 'Ghana Recovery Act §12', due: '2027-02-09', owner: 'E. Owusu', evidenceReq: 'Renewed certificate PDF', status: 'In Progress' },
  { id: 'OBL-02', name: 'Annual Data Protection Impact Assessment', category: 'Data Protection', jurisdiction: 'Kenya', source: 'Kenya DPA 2019', due: '2027-03-15', owner: 'E. Owusu', evidenceReq: 'Signed DPIA report', status: 'Compliant' },
  { id: 'OBL-03', name: 'Professional Indemnity Insurance Certificate', category: 'Insurance', jurisdiction: 'All', source: 'Master Partner Agreement §8', due: '2027-06-30', owner: 'R. Adebayo', evidenceReq: 'Policy endorsement schedule', status: 'Compliant' },
  { id: 'OBL-04', name: 'Quarterly Fair Collection Call Audit', category: 'Conduct', jurisdiction: 'Nigeria', source: 'BoldFi Conduct Standard v3', due: '2027-01-10', owner: 'T. Balogun', evidenceReq: 'QA sample report', status: 'Evidence Submitted' },
];

const JURISDICTIONS = [
  { id: 'JUR-KE', country: 'Kenya', licence: 'CBK-DC-2025-881', expiry: '2027-09-30', status: 'Approved', rules: 'Cross-border transfer requires consent; 08:00–19:00 contact window' },
  { id: 'JUR-GH', country: 'Ghana', licence: 'GH-REC-4410', expiry: '2027-02-09', status: 'Expiring Soon', rules: 'Local counsel required for court filings' },
  { id: 'JUR-NG', country: 'Nigeria', licence: 'NG-CBN-9042', expiry: '2027-11-15', status: 'Approved', rules: 'No third-party disclosure permitted' },
];

const PERSONNEL = [
  { id: 'PER-01', name: 'S. Wanjiku', role: 'Senior Case Manager', jurisdiction: 'Kenya', idVerified: 'Verified', licence: 'N/A', bgCheck: 'Cleared', nextReview: '2027-08-01', access: 'Active' },
  { id: 'PER-02', name: 'L. Njoroge', role: 'Legal Recovery Officer', jurisdiction: 'Kenya', idVerified: 'Verified', licence: 'LSK-2026-441', bgCheck: 'Cleared', nextReview: '2027-06-15', access: 'Active' },
  { id: 'PER-03', name: 'D. Ochieng', role: 'Field Recovery Lead', jurisdiction: 'Kenya', idVerified: 'Verified', licence: 'FLD-KE-112', bgCheck: 'Cleared', nextReview: '2027-05-20', access: 'Active' },
];

const MANDATE_MATRIX = [
  { activity: 'Debtor contact & follow-up', capability: 'Within active mandate', approval: 'Standard controls' },
  { activity: 'Settlement approval (>10% haircut)', capability: 'Restricted', approval: 'BoldFi approval required' },
  { activity: 'Legal enforcement proceedings', capability: 'Only where expressly permitted', approval: 'Legal + mandate approval' },
  { activity: 'Liquidation bidding', capability: 'Separate authorisation', approval: 'Bidding rules & KYC' },
  { activity: 'Financial ledger posting / TSAS state', capability: 'Not authorised', approval: 'BoldFi control only' },
];

const DATA_EXPORTS = [
  { time: '2026-12-25 14:10 UTC', user: 'R. Adebayo', resource: 'STM-2026-11-v1.csv', cls: 'Confidential', watermarked: 'Yes' },
  { time: '2026-12-24 09:30 UTC', user: 'K. Mensah', resource: 'DRR-88409 Snapshot', cls: 'Restricted', watermarked: 'Yes' },
];

const EVIDENCE_CUSTODY = [
  { id: 'EV-C01', doc: 'Call Recording Sample Pack Q4', version: 'v1.0', hash: 'sha256:aa12…99ef', retention: '7 years', legalHold: false },
  { id: 'EV-C02', doc: 'RC-2026-0124 Demand Service Proof', version: 'v2.0', hash: 'sha256:41f0…2c11', retention: '10 years', legalHold: true },
];

const AUDITS = [
  { id: 'AUD-2026-04', title: 'Periodic Partner Compliance & Conduct Audit', lead: 'BoldFi Internal Audit', period: 'Q4 2026', deadline: '2027-01-12', status: 'Findings Open', findings: 2 },
  { id: 'AUD-2027-01', title: 'Data Protection & Export Access Review', lead: 'External DPO Panel', period: 'Q1 2027', deadline: '2027-02-28', status: 'Scheduled', findings: 0 },
];

const FINDINGS_CHART = [
  { severity: 'Critical', count: 0 }, { severity: 'High', count: 0 }, { severity: 'Medium', count: 1 }, { severity: 'Low', count: 1 },
];

export function ComplianceAuditModule({ activeRole, navigate }: { activeRole?: RoleId; navigate: (path: string) => void }) {
  const [tab, setTab] = useState<TabId>('overview');
  const [obligations, setObligations] = useState(INITIAL_OBLIGATIONS);
  const [oblSheet, setOblSheet] = useState<(typeof INITIAL_OBLIGATIONS)[number] | null>(null);
  const [perSheet, setPerSheet] = useState<(typeof PERSONNEL)[number] | null>(null);
  const [authRequests, setAuthRequests] = useState<Array<{ id: string; desc: string; status: string }>>([]);
  const [amlAlerts, setAmlAlerts] = useState<Array<{ id: string; ref: string; severity: string; status: string; note: string }>>([
    { id: 'AML-01', ref: 'RC-2026-0134', severity: 'Medium', status: 'Restricted Review', note: 'Third-party remitter relationship flagged for compliance review.' },
  ]);
  const [abcLogs, setAbcLogs] = useState<Array<{ id: string; desc: string; status: string }>>([]);
  const [custody, setCustody] = useState(EVIDENCE_CUSTODY);

  const [cois, setCois] = useState([
    { id: 'COI-01', person: 'K. Mensah', ref: 'RC-2026-0134', category: 'Prior professional engagement', status: 'Mitigated', note: 'Disclosed prior logistics advisory (2021); reassigned bidding review.' },
  ]);
  const [incidents, setIncidents] = useState([
    { id: 'INC-C01', category: 'Data handling', severity: 'Low', status: 'Closed', note: 'Redacted export sent internally without watermark — reissued and logged.' },
  ]);
  const [findings, setFindings] = useState([
    { id: 'FND-19', auditId: 'AUD-2026-04', severity: 'Medium', issue: '3 sampled call recordings missing automated retention tag', due: '2027-01-05', status: 'Remediation Underway', capa: 'Backfill retention policy tagging across telephony archive.' },
    { id: 'FND-20', auditId: 'AUD-2026-04', severity: 'Low', issue: 'Field visit checklist template v2.1 referenced on 1 form', due: '2027-01-15', status: 'Evidence Submitted', capa: 'Updated all tablets to template v3.0.' },
  ]);
  const [findingSheet, setFindingSheet] = useState<(typeof findings)[number] | null>(null);
  const [attestations, setAttestations] = useState([
    { id: 'ATT-01', type: 'Code of Conduct & Fair Collections', version: 'v3.0', date: '2026-12-01', nextDue: '2027-06-01', status: 'Current' },
    { id: 'ATT-02', type: 'Anti-Bribery & Corruption Declaration', version: 'v2.4', date: '2026-11-15', nextDue: '2027-11-15', status: 'Current' },
    { id: 'ATT-03', type: 'Data Protection & Confidentiality', version: 'v3.1', date: '2026-10-01', nextDue: '2027-01-10', status: 'Renewal Due Soon' },
  ]);

  // Modals
  const [coiOpen, setCoiOpen] = useState(false); const [coiRef, setCoiRef] = useState(''); const [coiDesc, setCoiDesc] = useState('');
  const [incOpen, setIncOpen] = useState(false); const [incDesc, setIncDesc] = useState('');
  const [amlOpen, setAmlOpen] = useState(false); const [amlRef, setAmlRef] = useState(''); const [amlDesc, setAmlDesc] = useState('');
  const [excOpen, setExcOpen] = useState(false); const [excDesc, setExcDesc] = useState('');
  const [abcOpen, setAbcOpen] = useState(false); const [abcDesc, setAbcDesc] = useState('');

  const canManage = canManageCompliance(activeRole);
  const activeFindingSheet = findingSheet ? findings.find(f => f.id === findingSheet.id) ?? findingSheet : null;

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Compliance, Conduct & Audit"
        description="Maintain obligations, jurisdictional licences, mandate authority requests, personnel verification, restricted AML/CFT escalations, COI, data export logs, anti-bribery declarations, legal holds, audits, CAPA, and attestations."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => setCoiOpen(true)}>Declare COI</Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={!canManage} onClick={() => setIncOpen(true)}>Report Incident</Button>
          </>
        }
        notice={<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><ShieldAlert className="size-4 shrink-0 text-warning" /><span><strong className="text-foreground">Confidentiality & Statutory Boundary:</strong> Restricted AML/CFT alerts are visible strictly on a need-to-know basis. Platform controls do not replace statutory obligations.</span></div>}
      />

      <GovernanceBanner navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="group-g-m28-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={ShieldCheck} label="Compliance Score" value="97.4%" note="Green standing" tone="success" />
                <KpiTile icon={Globe2} label="Jurisdictions" value={JURISDICTIONS.length} note="1 licence expiring" tone="warning" onClick={() => setTab('obligations')} />
                <KpiTile icon={ClipboardCheck} label="Open CAPA" value={findings.length} note="0 critical / high" tone="warning" onClick={() => setTab('audits')} />
                <KpiTile icon={CheckCircle2} label="Staff Attested" value="64/64" note="Conduct v3.0" tone="success" onClick={() => setTab('audits')} />
                <KpiTile icon={Users} label="Verified Personnel" value={PERSONNEL.length} note="Key officers active" tone="info" onClick={() => setTab('mandate')} />
                <KpiTile icon={AlertTriangle} label="COI Declarations" value={cois.length} note="Tracked & reviewed" tone="info" onClick={() => setTab('conduct')} />
                <KpiTile icon={Lock} label="AML/CFT Alerts" value={amlAlerts.length} note="Restricted access" tone="warning" onClick={() => setTab('conduct')} />
                <KpiTile icon={FileCheck2} label="Legal Holds" value={custody.filter(c => c.legalHold).length} note="Evidence protected" tone="info" onClick={() => setTab('data')} />
              </div>
              <PanelCard icon={BarChart3} title="Open Audit Findings by Severity" description="Zero critical or high unresolved deficiencies">
                <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={FINDINGS_CHART} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}><CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} /><XAxis dataKey="severity" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="count" fill="#0052ff" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div>
              </PanelCard>
            </>
          )}

          {tab === 'obligations' && (
            <div className="space-y-4">
              <PanelCard icon={ClipboardCheck} title="Compliance Obligations Register" description="Inspect regulatory source and submit supporting evidence">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>ID / Obligation</TableHead><TableHead>Category</TableHead><TableHead>Jurisdiction</TableHead><TableHead>Due</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {obligations.map(o => (
                        <TableRow key={o.id}>
                          <TableCell className="text-xs"><div className="font-mono font-semibold text-primary">{o.id}</div><div className="font-medium">{o.name}</div></TableCell>
                          <TableCell className="text-xs">{o.category}</TableCell><TableCell className="text-xs">{o.jurisdiction}</TableCell><TableCell className="text-xs">{o.due}</TableCell>
                          <TableCell><StatusPill status={o.status} /></TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button size="xs" variant="ghost" onClick={() => setOblSheet(o)}><Eye className="size-3.5" /></Button>
                              {o.status === 'In Progress' && <Button size="xs" variant="outline" onClick={() => setObligations(prev => prev.map(x => (x.id === o.id ? { ...x, status: 'Evidence Submitted' } : x)))}>Submit Evidence</Button>}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
              <PanelCard icon={Globe2} title="Jurisdictional Compliance Profiles" description="Licensing status, contact windows, and cross-border restrictions">
                <div className="grid gap-3 md:grid-cols-3 text-xs">
                  {JURISDICTIONS.map(j => (
                    <Card key={j.id} className="glass-card rounded-xl border border-border/60 p-4 space-y-1.5">
                      <div className="flex items-center justify-between"><span className="font-semibold text-sm">{j.country}</span><StatusPill status={j.status} /></div>
                      <p className="font-mono text-[11px] text-primary">{j.licence}</p><p className="text-[11px] text-muted-foreground">Expiry: {j.expiry}</p><p className="text-[11px] text-muted-foreground">{j.rules}</p>
                    </Card>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'mandate' && (
            <div className="space-y-4">
              <PanelCard icon={Scale} title="Mandate & Authority Compliance Matrix" description="Submit scoped exception requests for restricted actions" action={<Button size="xs" variant="outline" onClick={() => setExcOpen(true)}>Request Authority Exception</Button>}>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Activity</TableHead><TableHead>Partner Capability</TableHead><TableHead>Approval Requirement</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {MANDATE_MATRIX.map(m => <TableRow key={m.activity}><TableCell className="text-xs font-medium">{m.activity}</TableCell><TableCell className="text-xs">{m.capability}</TableCell><TableCell className="text-xs"><Badge variant="outline" className="text-[10.5px]">{m.approval}</Badge></TableCell></TableRow>)}
                    </TableBody>
                  </Table>
                </div>
                {authRequests.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-border/50 pt-3 text-xs">
                    <p className="text-[10.5px] font-semibold text-muted-foreground uppercase">Submitted Authority Exception Requests</p>
                    {authRequests.map(ar => <div key={ar.id} className="flex justify-between rounded-lg border border-border/50 bg-background/55 px-3 py-2"><span><strong className="font-mono text-primary">{ar.id}</strong> — {ar.desc}</span><StatusPill status={ar.status} /></div>)}
                  </div>
                )}
              </PanelCard>

              <PanelCard icon={Users} title="Authorised Personnel & Representative Register" description="Click Inspect for verification & next review dates">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>ID / Name</TableHead><TableHead>Role</TableHead><TableHead>Jurisdiction</TableHead><TableHead>Licence</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {PERSONNEL.map(p => (
                        <TableRow key={p.id}>
                          <TableCell className="text-xs"><span className="font-mono font-semibold text-primary">{p.id}</span> · {p.name}</TableCell>
                          <TableCell className="text-xs">{p.role}</TableCell><TableCell className="text-xs">{p.jurisdiction}</TableCell>
                          <TableCell className="font-mono text-[11px]">{p.licence}</TableCell><TableCell><StatusPill status={p.access} /></TableCell>
                          <TableCell className="text-right"><Button size="xs" variant="ghost" onClick={() => setPerSheet(p)}><Eye className="size-3.5" /></Button></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'conduct' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-4">
                <PanelCard icon={ShieldAlert} title="Conduct & Compliance Incidents" description="Preserves communications and escalates material issues" action={<Button size="xs" onClick={() => setIncOpen(true)}>Report Incident</Button>}>
                  <div className="space-y-2.5 text-xs">
                    {incidents.map(inc => <div key={inc.id} className="rounded-xl border border-border/60 bg-background/55 p-3"><div className="flex items-center justify-between"><span className="font-mono font-semibold text-primary">{inc.id} · {inc.category}</span><div className="flex gap-1.5"><StatusPill status={inc.severity} /><StatusPill status={inc.status} /></div></div><p className="mt-1 text-muted-foreground">{inc.note}</p></div>)}
                  </div>
                </PanelCard>
                <PanelCard icon={Lock} title="AML/CFT & Sanctions Escalations (Restricted)" description="Need-to-know encrypted escalations" action={<Button size="xs" variant="outline" onClick={() => setAmlOpen(true)}>Escalate Concern</Button>}>
                  <div className="space-y-2 text-xs">
                    {amlAlerts.map(a => <div key={a.id} className="rounded-xl border border-warning/30 bg-warning/5 p-3"><div className="flex justify-between"><span className="font-mono font-semibold text-warning">{a.id} · {a.ref}</span><StatusPill status={a.status} /></div><p className="mt-1 text-muted-foreground">{a.note}</p></div>)}
                  </div>
                </PanelCard>
              </div>
              <PanelCard icon={AlertTriangle} title="Conflict of Interest (COI) Declarations" description="Disclose, assess, and mitigate actual or perceived conflicts" action={<Button size="xs" variant="outline" onClick={() => setCoiOpen(true)}>New COI</Button>}>
                <div className="space-y-2.5 text-xs">
                  {cois.map(c => <div key={c.id} className="rounded-xl border border-border/60 bg-background/55 p-3"><div className="flex items-center justify-between"><span className="font-mono font-semibold text-primary">{c.id} · {c.person}</span><StatusPill status={c.status} /></div><p className="mt-0.5 font-medium">{c.category} ({c.ref})</p><p className="text-[11px] text-muted-foreground">{c.note}</p></div>)}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'data' && (
            <div className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={Lock} title="Data Export & Access Audit Log" description="Monitored exports across classified resources">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>User</TableHead><TableHead>Resource</TableHead><TableHead>Class</TableHead></TableRow></TableHeader>
                      <TableBody>{DATA_EXPORTS.map((d, i) => <TableRow key={i}><TableCell className="text-[11px]">{d.time}</TableCell><TableCell className="text-xs">{d.user}</TableCell><TableCell className="text-xs">{d.resource}</TableCell><TableCell><Badge variant="outline" className="text-[10px]">{d.cls}</Badge></TableCell></TableRow>)}</TableBody>
                    </Table>
                  </div>
                </PanelCard>
                <PanelCard icon={FileCheck2} title="Anti-Bribery & Hospitality Register" description="Gifts, hospitality, and third-party payment declarations" action={<Button size="xs" variant="outline" onClick={() => setAbcOpen(true)}>Declare Event</Button>}>
                  {abcLogs.length === 0 ? <p className="text-xs text-muted-foreground">No hospitality declarations submitted in Q4 2026.</p> : (
                    <div className="space-y-2 text-xs">{abcLogs.map(l => <div key={l.id} className="flex justify-between rounded-lg border border-border/50 bg-background/55 px-3 py-2"><span><strong className="font-mono text-primary">{l.id}</strong> — {l.desc}</span><StatusPill status={l.status} /></div>)}</div>
                  )}
                </PanelCard>
              </div>
              <PanelCard icon={ShieldCheck} title="Evidence Chain of Custody & Legal Hold" description="Original versions retained permanently — toggle legal hold classification">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>ID / Document</TableHead><TableHead>Version / Hash</TableHead><TableHead>Retention</TableHead><TableHead>Legal Hold</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {custody.map(c => (
                        <TableRow key={c.id}>
                          <TableCell className="text-xs"><span className="font-mono font-semibold text-primary">{c.id}</span> · {c.doc}</TableCell>
                          <TableCell className="font-mono text-[11px]">{c.version} · {c.hash}</TableCell>
                          <TableCell className="text-xs">{c.retention}</TableCell>
                          <TableCell><StatusPill status={c.legalHold ? 'Hold Active' : 'Standard'} tone={c.legalHold ? 'warning' : 'neutral'} /></TableCell>
                          <TableCell className="text-right"><Button size="xs" variant="outline" onClick={() => setCustody(prev => prev.map(x => (x.id === c.id ? { ...x, legalHold: !x.legalHold } : x)))}>{c.legalHold ? 'Release' : 'Apply Hold'}</Button></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'audits' && (
            <div className="space-y-4">
              <PanelCard icon={ClipboardCheck} title="Audit Calendar & Programme" description="Scheduled and active audits involving partner operations">
                <div className="grid gap-3 md:grid-cols-2 text-xs">
                  {AUDITS.map(a => (
                    <Card key={a.id} className="glass-card rounded-xl border border-border/60 p-4 space-y-1">
                      <div className="flex justify-between"><span className="font-mono font-semibold text-primary">{a.id}</span><StatusPill status={a.status} /></div>
                      <p className="font-semibold">{a.title}</p>
                      <p className="text-[11px] text-muted-foreground">{a.lead} · {a.period} · Deadline {a.deadline} · {a.findings} findings</p>
                    </Card>
                  ))}
                </div>
              </PanelCard>
              <PanelCard icon={AlertTriangle} title="Audit Findings & CAPA Remediation" description="Click Details to track full CAPA lifecycle">
                <div className="space-y-2.5 text-xs">
                  {findings.map(f => (
                    <div key={f.id} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/55 p-3.5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2"><span className="font-mono font-semibold text-primary">{f.id}</span><StatusPill status={f.severity} /><StatusPill status={f.status} /></div>
                        <p className="mt-1 font-medium">{f.issue}</p>
                        <p className="text-[11px] text-muted-foreground">CAPA: {f.capa} · Due {f.due}</p>
                      </div>
                      <div className="flex gap-1.5">
                        <Button size="xs" variant="ghost" onClick={() => setFindingSheet(f)}><Eye className="size-3.5" /></Button>
                        {f.status !== 'Evidence Submitted' && <Button size="xs" variant="outline" onClick={() => setFindings(prev => prev.map(x => (x.id === f.id ? { ...x, status: 'Evidence Submitted' } : x)))}>Submit Evidence</Button>}
                      </div>
                    </div>
                  ))}
                </div>
              </PanelCard>
              <PanelCard icon={FileCheck2} title="Compliance Attestations & Certifications" description="Periodic policy acknowledgements">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Attestation</TableHead><TableHead>Version</TableHead><TableHead>Submitted</TableHead><TableHead>Next Due</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {attestations.map(a => (
                        <TableRow key={a.id}>
                          <TableCell className="text-xs font-medium">{a.type}</TableCell><TableCell className="font-mono text-xs">{a.version}</TableCell>
                          <TableCell className="text-xs">{a.date}</TableCell><TableCell className="text-xs">{a.nextDue}</TableCell>
                          <TableCell><StatusPill status={a.status} /></TableCell>
                          <TableCell className="text-right"><Button size="xs" variant="outline" onClick={() => setAttestations(prev => prev.map(x => (x.id === a.id ? { ...x, date: '2026-12-26', status: 'Current' } : x)))}>Re-Attest</Button></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* Sheets */}
      <Sheet open={Boolean(oblSheet)} onOpenChange={open => !open && setOblSheet(null)}>
        <SheetContent className="sm:max-w-md"><SheetHeader><SheetTitle>{oblSheet?.id} — Obligation Detail</SheetTitle><SheetDescription>{oblSheet?.name}</SheetDescription></SheetHeader>
          {oblSheet && <div className="mt-5 space-y-2 rounded-xl border border-border/60 bg-muted/25 p-3.5 text-xs"><p><strong>Source:</strong> {oblSheet.source}</p><p><strong>Jurisdiction:</strong> {oblSheet.jurisdiction}</p><p><strong>Evidence Required:</strong> {oblSheet.evidenceReq}</p><p><strong>Owner:</strong> {oblSheet.owner} · <strong>Due:</strong> {oblSheet.due}</p></div>}
        </SheetContent>
      </Sheet>
      <Sheet open={Boolean(perSheet)} onOpenChange={open => !open && setPerSheet(null)}>
        <SheetContent className="sm:max-w-md"><SheetHeader><SheetTitle>{perSheet?.name}</SheetTitle><SheetDescription>{perSheet?.role} · {perSheet?.jurisdiction}</SheetDescription></SheetHeader>
          {perSheet && <div className="mt-5 space-y-2 rounded-xl border border-border/60 bg-muted/25 p-3.5 text-xs"><p><strong>Identity Verification:</strong> {perSheet.idVerified}</p><p><strong>Background Check:</strong> {perSheet.bgCheck}</p><p><strong>Licence:</strong> {perSheet.licence}</p><p><strong>Next Review:</strong> {perSheet.nextReview}</p></div>}
        </SheetContent>
      </Sheet>
      <Sheet open={Boolean(activeFindingSheet)} onOpenChange={open => !open && setFindingSheet(null)}>
        <SheetContent className="sm:max-w-md"><SheetHeader><SheetTitle>{activeFindingSheet?.id} — CAPA Workflow</SheetTitle><SheetDescription>{activeFindingSheet?.issue}</SheetDescription></SheetHeader>
          {activeFindingSheet && <div className="mt-5 space-y-4 text-xs"><LifecycleStepper sequence={CAPA_STEPS} current={activeFindingSheet.status} /><p className="rounded-xl border border-border/60 bg-muted/25 p-3"><strong>Remediation Plan:</strong> {activeFindingSheet.capa}</p></div>}
        </SheetContent>
      </Sheet>

      {/* Modals */}
      <Dialog open={coiOpen} onOpenChange={setCoiOpen}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Submit Conflict of Interest Declaration</DialogTitle></DialogHeader>
          <div className="space-y-3 text-xs"><Input value={coiRef} onChange={e => setCoiRef(e.target.value)} placeholder="Related Case / DRR Ref" className="h-9 text-xs font-mono" /><Textarea rows={3} value={coiDesc} onChange={e => setCoiDesc(e.target.value)} placeholder="Relationship and mitigation..." className="text-xs" /></div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setCoiOpen(false)}>Cancel</Button><Button size="sm" disabled={!coiDesc.trim()} onClick={() => { setCois(prev => [{ id: `COI-0${prev.length + 1}`, person: 'Current User', ref: coiRef || 'General', category: 'Disclosed relationship', status: 'Under Review', note: coiDesc.trim() }, ...prev]); setCoiOpen(false); setCoiDesc(''); }}>Submit</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={incOpen} onOpenChange={setIncOpen}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Report Compliance / Conduct Incident</DialogTitle></DialogHeader>
          <Textarea rows={3} value={incDesc} onChange={e => setIncDesc(e.target.value)} placeholder="Describe issue and immediate containment..." className="text-xs" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setIncOpen(false)}>Cancel</Button><Button size="sm" disabled={!incDesc.trim()} onClick={() => { setIncidents(prev => [{ id: `INC-C0${prev.length + 1}`, category: 'Compliance / Conduct', severity: 'Medium', status: 'Under Investigation', note: incDesc.trim() }, ...prev]); setIncOpen(false); setIncDesc(''); }}>Submit</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={amlOpen} onOpenChange={setAmlOpen}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Escalate AML/CFT or Sanctions Concern</DialogTitle><DialogDescription>Encrypted restricted-access escalation.</DialogDescription></DialogHeader>
          <div className="space-y-3 text-xs"><Input value={amlRef} onChange={e => setAmlRef(e.target.value)} placeholder="Case / DRR Ref" className="h-9 text-xs font-mono" /><Textarea rows={3} value={amlDesc} onChange={e => setAmlDesc(e.target.value)} placeholder="Concern summary..." className="text-xs" /></div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setAmlOpen(false)}>Cancel</Button><Button size="sm" disabled={!amlDesc.trim()} onClick={() => { setAmlAlerts(prev => [{ id: `AML-0${prev.length + 1}`, ref: amlRef || 'General', severity: 'High', status: 'Restricted Review', note: amlDesc.trim() }, ...prev]); setAmlOpen(false); setAmlRef(''); setAmlDesc(''); }}>Escalate</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={excOpen} onOpenChange={setExcOpen}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Request Mandate Authority Exception</DialogTitle></DialogHeader>
          <Textarea rows={3} value={excDesc} onChange={e => setExcDesc(e.target.value)} placeholder="Specify restricted activity, case ref, and validity..." className="text-xs" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setExcOpen(false)}>Cancel</Button><Button size="sm" disabled={!excDesc.trim()} onClick={() => { setAuthRequests(prev => [{ id: `AUTH-0${prev.length + 1}`, desc: excDesc.trim(), status: 'Pending BoldFi' }, ...prev]); setExcOpen(false); setExcDesc(''); }}>Submit Request</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={abcOpen} onOpenChange={setAbcOpen}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Declare Gift / Hospitality Event</DialogTitle></DialogHeader>
          <div className="space-y-2 text-xs"><Label className="text-xs">Description, Value & Counterparty</Label><Textarea rows={3} value={abcDesc} onChange={e => setAbcDesc(e.target.value)} className="text-xs" /></div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setAbcOpen(false)}>Cancel</Button><Button size="sm" disabled={!abcDesc.trim()} onClick={() => { setAbcLogs(prev => [{ id: `ABC-0${prev.length + 1}`, desc: abcDesc.trim(), status: 'Logged' }, ...prev]); setAbcOpen(false); setAbcDesc(''); }}>Log Declaration</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
