import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Activity,
  BadgeDollarSign,
  Compass,
  FileCheck2,
  Plus,
  Search,
  ShieldAlert,
  Workflow,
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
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

type CapTabId = 'catalogue' | 'pricing' | 'capacity' | 'methods-slas' | 'licences-history';

const CAP_TABS: { id: CapTabId; label: string; icon: typeof Compass }[] = [
  { id: 'catalogue', label: 'Service Catalogue', icon: Compass },
  { id: 'pricing', label: 'Pricing & Terms', icon: BadgeDollarSign },
  { id: 'capacity', label: 'Operational Capacity', icon: Activity },
  { id: 'methods-slas', label: 'Methods & SLAs', icon: Workflow },
  { id: 'licences-history', label: 'Licences & History', icon: FileCheck2 },
];

type ServiceStatus =
  | 'Active'
  | 'Approved'
  | 'Under Review'
  | 'Clarification Required'
  | 'Temporarily Unavailable'
  | 'Draft';

interface ServiceItem {
  name: string;
  category: string;
  scope: string;
  pricingSummary: string;
  maxCases: number;
  licenceRequired: boolean;
  status: ServiceStatus;
  available: boolean;
}

const SERVICE_CATEGORIES = [
  'Debt & Receivable Recovery',
  'Collections',
  'Legal Recovery',
  'Field Recovery',
  'Investigation & Tracing',
  'Asset & Collateral Recovery',
  'Negotiation & Settlement',
  'Factoring & Acquisition',
];

const INITIAL_SERVICES: ServiceItem[] = [
  { name: 'Commercial Invoice Recovery', category: 'Debt & Receivable Recovery', scope: 'Domestic & cross-border B2B', pricingSummary: '8.0% success fee', maxCases: 120, licenceRequired: true, status: 'Active', available: true },
  { name: 'Early-Stage & Structured Collections', category: 'Collections', scope: 'Pre-due, 30–90 DPD, PTP tracking', pricingSummary: '6.5% success fee', maxCases: 150, licenceRequired: true, status: 'Active', available: true },
  { name: 'Pre-Legal Demand & Litigation Support', category: 'Legal Recovery', scope: 'Statutory notices & counsel coordination', pricingSummary: 'Hybrid ($1,200 + 5%)', maxCases: 45, licenceRequired: true, status: 'Active', available: true },
  { name: 'Physical Debtor Visit & Inspection', category: 'Field Recovery', scope: 'Geo-verified site & premises checks', pricingSummary: '$180 / visit + expenses', maxCases: 80, licenceRequired: true, status: 'Active', available: true },
  { name: 'Debtor Tracing & Asset Intelligence', category: 'Investigation & Tracing', scope: 'Registry, related-party & asset tracing', pricingSummary: 'Fixed $950 / dossier', maxCases: 60, licenceRequired: false, status: 'Active', available: true },
  { name: 'Secured Collateral Recovery Support', category: 'Asset & Collateral Recovery', scope: 'Inspection & lawful repossession support', pricingSummary: 'Tiered 5%–9%', maxCases: 25, licenceRequired: true, status: 'Under Review', available: false },
  { name: 'Restructuring & Negotiated Settlement', category: 'Negotiation & Settlement', scope: 'Lump-sum & instalment restructuring', pricingSummary: '7.5% success fee', maxCases: 70, licenceRequired: false, status: 'Active', available: true },
  { name: 'Distressed Receivable Factoring Desk', category: 'Factoring & Acquisition', scope: 'Portfolio & liquidation buyouts', pricingSummary: 'Custom quote', maxCases: 15, licenceRequired: true, status: 'Clarification Required', available: false },
];

const PRICING_PROPOSALS = [
  { service: 'Commercial Invoice Recovery', model: 'Success Fee', rate: '8.0% of realised proceeds', base: 'Net verified collections', jurisdiction: 'Kenya, Nigeria', range: '$25K – $2M', status: 'Approved' },
  { service: 'Pre-Legal Demand & Litigation Support', model: 'Hybrid Model', rate: '$1,200 fixed + 5.0%', base: 'Per matter + realised amount', jurisdiction: 'Kenya, Nigeria', range: '$50K – $5M', status: 'Approved' },
  { service: 'Cross-Border Trade Collection', model: 'Tiered Commission', rate: '12% / 10% / 8% bands', base: 'Gross recovered balance', jurisdiction: 'Regional corridors', range: '$100K+', status: 'Pending Review' },
  { service: 'Debtor Tracing & Asset Intelligence', model: 'Fixed Fee', rate: '$950 per report', base: 'Milestone completion', jurisdiction: 'All approved', range: 'Any', status: 'Approved' },
  { service: 'Secured Collateral Recovery Support', model: 'Expense Reimbursement', rate: 'Approved travel & filing', base: 'Evidenced invoice cost', jurisdiction: 'Kenya, Ghana', range: '$50K+', status: 'Pending Review' },
];

const CAPACITY_ROWS = [
  { dimension: 'Case Capacity', current: 248, max: 350, unit: 'cases', note: '102 available slots' },
  { dimension: 'Monetary Exposure', current: 4.82, max: 8.5, unit: '$M', note: '$3.68M headroom' },
  { dimension: 'Workforce Capacity', current: 46, max: 64, unit: 'staff', note: 'Officers, managers & analysts' },
  { dimension: 'Field Visit Capacity', current: 146, max: 220, unit: 'visits/mo', note: '18 active field agents' },
  { dimension: 'Legal Matter Capacity', current: 27, max: 40, unit: 'matters', note: 'Panel counsel linked' },
  { dimension: 'Investigation Volume', current: 31, max: 50, unit: 'dossiers/mo', note: '19 open slots' },
];

const SLA_COMMITMENTS = [
  { metric: 'Initial Mandate Response', target: '24 business hours', method: 'All service tracks', status: 'Active' },
  { metric: 'Initial Debtor Contact', target: '48 business hours', method: 'Collections & soft recovery', status: 'Active' },
  { metric: 'Investigation Dossier', target: '5 business days', method: 'Tracing & asset intelligence', status: 'Active' },
  { metric: 'Field Visit Execution', target: '72 business hours', method: 'Primary urban hubs', status: 'Active' },
  { metric: 'Legal Escalation Referral', target: '3 business days', method: 'Post-authorisation trigger', status: 'Active' },
  { metric: 'Proceeds & Status Reporting', target: 'Weekly / event-based', method: 'Mandate-scoped feed', status: 'Active' },
];

const CREDENTIALS = [
  { name: 'Debt Collection Agency Licence (Kenya)', service: 'Collections & Commercial Recovery', validity: '2025-01-12 to 2027-01-11', status: 'Verified' },
  { name: 'Commercial Recovery Licence (Nigeria)', service: 'Commercial Invoice Recovery', validity: '2025-04-01 to 2027-03-31', status: 'Verified' },
  { name: 'Accra Collections Permit (Ghana)', service: 'Field & Commercial Recovery', validity: '2025-02-10 to 2027-02-09', status: 'Expiring Soon' },
  { name: 'Professional Indemnity Insurance ($5M)', service: 'All Recovery Services', validity: '2026-01-01 to 2027-12-31', status: 'Verified' },
  { name: 'ISO 27001 Security Certification', service: 'Investigation & Data Handling', validity: '2025-07-01 to 2028-06-30', status: 'Verified' },
];

const STATUS_BADGE: Record<ServiceStatus, string> = {
  Active: 'bg-success/10 text-success',
  Approved: 'bg-primary/10 text-primary',
  'Under Review': 'bg-warning/10 text-warning',
  'Clarification Required': 'bg-destructive/10 text-destructive',
  'Temporarily Unavailable': 'bg-muted text-muted-foreground',
  Draft: 'bg-muted text-muted-foreground',
};

export function RecoveryCapabilitiesModule() {
  const reduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<CapTabId>('catalogue');
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  // Add service form state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState(SERVICE_CATEGORIES[0]);
  const [newScope, setNewScope] = useState('');
  const [newPricing, setNewPricing] = useState('');
  const [newMaxCases, setNewMaxCases] = useState('30');

  const filtered = services.filter(s => {
    if (categoryFilter !== 'All' && s.category !== categoryFilter) return false;
    if (
      search.trim() &&
      !`${s.name} ${s.category} ${s.scope}`.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleToggleAvailability = (name: string) => {
    setServices(prev =>
      prev.map(s =>
        s.name === name
          ? {
              ...s,
              available: !s.available,
              status: !s.available ? 'Active' : 'Temporarily Unavailable',
            }
          : s,
      ),
    );
    toast.success(`Availability updated for ${name}`);
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setServices(prev => [
      {
        name: newName.trim(),
        category: newCategory,
        scope: newScope.trim() || 'Commercial trade receivables',
        pricingSummary: newPricing.trim() || 'Proposal pending',
        maxCases: Number(newMaxCases) || 20,
        licenceRequired: true,
        status: 'Under Review',
        available: false,
      },
      ...prev,
    ]);
    toast.success(`${newName.trim()} submitted for review`, {
      description: 'Added to your catalogue pending BoldFi capability verification.',
    });
    setNewName('');
    setNewScope('');
    setNewPricing('');
    setAddOpen(false);
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Recovery Capabilities & Service Catalogue"
        description="Register, maintain, and substantiate the recovery services, pricing proposals, SLA commitments, and workforce capacity available to BoldFi."
        actions={
          <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => setAddOpen(true)}>
            <Plus className="size-3.5" aria-hidden /> Add Service
          </Button>
        }
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile icon={Compass} label="Total Registered" value={services.length} note="Across 8 service categories" tone="info" />
          <KpiTile icon={Activity} label="Active & Available" value={services.filter(s => s.status === 'Active').length} note="Eligible for mandate matching" tone="success" />
          <KpiTile icon={ShieldAlert} label="Pending Review" value={services.filter(s => s.status === 'Under Review' || s.status === 'Clarification Required').length} note="Awaiting verification" tone="warning" />
          <KpiTile icon={FileCheck2} label="Open Case Capacity" value="102" note="248 of 350 slots assigned" tone="info" />
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar
          tabs={CAP_TABS}
          activeId={activeTab}
          onChange={setActiveTab}
          layoutId="rpc-tab-pill"
        />

      <motion.div
        key={activeTab}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={OVERVIEW_UI.tabBody}
      >
        {activeTab === 'catalogue' && (
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold">Service Catalogue</h3>
                <p className="text-xs text-muted-foreground">
                  Only approved and available services are matched to new recovery mandates.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-48">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Filter services…"
                    className="h-8 pl-8 text-xs"
                  />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="h-8 w-44 text-xs"><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All" className="text-xs">All categories</SelectItem>
                    {SERVICE_CATEGORIES.map(c => (
                      <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button size="xs" onClick={() => setAddOpen(true)} className="h-8 gap-1.5 rounded-lg px-3">
                  <Plus className="size-3.5" /> Add Service
                </Button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead>Scope</TableHead>
                    <TableHead>Pricing Model</TableHead>
                    <TableHead className="text-right">Max Cases</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Available</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map(svc => {
                    const canToggle = svc.status === 'Active' || svc.status === 'Temporarily Unavailable';
                    return (
                      <TableRow key={svc.name}>
                        <TableCell>
                          <p className="text-xs font-semibold text-foreground">{svc.name}</p>
                          <p className="text-[11px] text-muted-foreground">{svc.category}</p>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{svc.scope}</TableCell>
                        <TableCell className="text-xs">{svc.pricingSummary}</TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">{svc.maxCases}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={cn('rounded-full text-[10.5px]', STATUS_BADGE[svc.status])}>
                            {svc.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Switch
                            checked={svc.available}
                            disabled={!canToggle}
                            onCheckedChange={() => canToggle && handleToggleAvailability(svc.name)}
                            aria-label={`Toggle availability for ${svc.name}`}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {activeTab === 'pricing' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/[0.05] px-4 py-3 text-xs text-muted-foreground">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
              <p>
                Pricing entries remain proposals until approved by BoldFi. Updating catalogue pricing does not modify commercial terms on already accepted mandates.
              </p>
            </div>
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Commercial Terms &amp; Fee Proposals</h3>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Service</TableHead>
                      <TableHead>Model</TableHead>
                      <TableHead>Proposed Rate</TableHead>
                      <TableHead>Calculation Base</TableHead>
                      <TableHead>Jurisdiction / Range</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {PRICING_PROPOSALS.map(p => (
                      <TableRow key={p.service}>
                        <TableCell className="text-xs font-semibold">{p.service}</TableCell>
                        <TableCell className="text-xs">{p.model}</TableCell>
                        <TableCell className="text-xs font-medium">{p.rate}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{p.base}</TableCell>
                        <TableCell className="text-xs">
                          <p>{p.jurisdiction}</p>
                          <p className="text-[10.5px] text-muted-foreground">{p.range}</p>
                        </TableCell>
                        <TableCell>
                          <Badge className={cn('rounded-full text-[10px]', p.status === 'Approved' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>
                            {p.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'capacity' && (
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {CAPACITY_ROWS.map(row => {
                const pct = Math.round((row.current / row.max) * 100);
                return (
                  <Card key={row.dimension} className="gap-3 rounded-2xl border border-border/70 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-foreground">{row.dimension}</p>
                      <Badge variant="outline" className="text-[10.5px] tabular-nums">{pct}%</Badge>
                    </div>
                    <p className="text-xl font-semibold text-foreground tabular-nums">
                      {row.current} / {row.max}{' '}
                      <span className="text-xs font-normal text-muted-foreground">{row.unit}</span>
                    </p>
                    <Progress value={pct} className="h-2" />
                    <p className="text-[11px] text-muted-foreground">{row.note}</p>
                  </Card>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground px-1">
              Declared capacity is indicative and supports allocation matching; it does not guarantee mandate volume.
            </p>
          </div>
        )}

        {activeTab === 'methods-slas' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">Recovery Methodologies &amp; Escalation Triggers</h3>
              <ul className="mt-3 space-y-2.5 text-xs">
                {[
                  { title: 'Amicable & Structured Follow-up', desc: 'Approved email, phone, and notice cadence with PTP monitoring.' },
                  { title: 'Field Visit Escalation', desc: 'Triggered after 3 unanswered outreach attempts or broken commitment.' },
                  { title: 'Legal Recovery Referral', desc: 'Requires verified evidence dossier and explicit mandate legal authority.' },
                  { title: 'Liquidation Recommendation', desc: 'Submitted when soft and legal recovery yields fall below reserve threshold.' },
                ].map(m => (
                  <li key={m.title} className="rounded-xl border border-border/60 bg-background/60 p-3">
                    <p className="font-semibold text-foreground">{m.title}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{m.desc}</p>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Standard SLA Commitments</h3>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Commitment</TableHead>
                      <TableHead>Target</TableHead>
                      <TableHead>Scope</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {SLA_COMMITMENTS.map(sla => (
                      <TableRow key={sla.metric}>
                        <TableCell className="text-xs font-medium">{sla.metric}</TableCell>
                        <TableCell className="font-mono text-xs font-semibold text-primary">{sla.target}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{sla.method}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'licences-history' && (
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="border-b border-border/60 px-5 py-3.5">
              <h3 className="text-sm font-semibold">Service Credentials &amp; Certifications</h3>
              <p className="text-xs text-muted-foreground">Licence-dependent services remain inactive until credentials are verified.</p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Credential</TableHead>
                    <TableHead>Linked Service</TableHead>
                    <TableHead>Validity</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {CREDENTIALS.map(c => (
                    <TableRow key={c.name}>
                      <TableCell className="text-xs font-semibold">{c.name}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{c.service}</TableCell>
                      <TableCell className="font-mono text-xs tabular-nums">{c.validity}</TableCell>
                      <TableCell>
                        <Badge className={cn('rounded-full text-[10px]', c.status === 'Verified' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>
                          {c.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}
      </motion.div>

      {/* Add New Service Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base">Register New Service</DialogTitle>
            <DialogDescription className="text-xs">
              Submitted services are reviewed by BoldFi before becoming eligible for mandate matching.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-3 py-2" onSubmit={handleAddService}>
            <div className="space-y-1">
              <Label className="text-xs">Service Name</Label>
              <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Trade Credit Mediation" className="h-9 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Category</Label>
              <Select value={newCategory} onValueChange={setNewCategory}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SERVICE_CATEGORIES.map(c => (
                    <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Scope &amp; Methodology</Label>
              <Textarea value={newScope} onChange={e => setNewScope(e.target.value)} placeholder="Describe recovery stages, receivable types, and channels…" rows={2} className="text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Proposed Pricing</Label>
                <Input value={newPricing} onChange={e => setNewPricing(e.target.value)} placeholder="7.5% success fee" className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Max Case Capacity</Label>
                <Input type="number" value={newMaxCases} onChange={e => setNewMaxCases(e.target.value)} className="h-9 text-xs font-mono" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Submit for Review</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
