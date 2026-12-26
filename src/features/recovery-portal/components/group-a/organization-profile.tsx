import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Building2,
  CheckCircle2,
  FileText,
  Landmark,
  MapPin,
  Plus,
  Settings2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { KpiTile, ModuleHero, ModuleScopeStrip, ModuleTabBar, OVERVIEW_UI } from '../kit';

type OrgTabId =
  | 'entity-identity'
  | 'ownership-governance'
  | 'locations-structure'
  | 'tax-banking'
  | 'documents-config';

const ORG_TABS: { id: OrgTabId; label: string; icon: typeof Building2 }[] = [
  { id: 'entity-identity', label: 'Entity & Identity', icon: Building2 },
  { id: 'ownership-governance', label: 'Ownership & Governance', icon: Users },
  { id: 'locations-structure', label: 'Branches & Structure', icon: MapPin },
  { id: 'tax-banking', label: 'Activities, Tax & Bank', icon: Landmark },
  { id: 'documents-config', label: 'Docs, Licences & Config', icon: FileText },
];

const SHAREHOLDERS = [
  { name: 'Apex Holdings Africa Ltd', type: 'Corporate', shares: '62.0%', voting: '62.0%', country: 'Kenya', ubo: 'See UBOs', status: 'Verified' },
  { name: 'David Ochieng', type: 'Individual', shares: '22.0%', voting: '22.0%', country: 'Kenya', ubo: 'Yes (UBO)', status: 'Verified' },
  { name: 'Amina Adeyemi', type: 'Individual', shares: '16.0%', voting: '16.0%', country: 'Nigeria', ubo: 'Yes (UBO)', status: 'Verified' },
];

const UBOS = [
  { name: 'David Ochieng', ownership: '34.4%', role: 'Managing Director', nationality: 'Kenyan', pep: 'Clear', kyc: 'Approved' },
  { name: 'Grace Mwangi', ownership: '28.0%', role: 'Indirect Shareholder', nationality: 'Kenyan', pep: 'Clear', kyc: 'Approved' },
  { name: 'Amina Adeyemi', ownership: '16.0%', role: 'Executive Director', nationality: 'Nigerian', pep: 'Clear', kyc: 'Approved' },
  { name: 'Kwame Mensah', ownership: '11.2%', role: 'Regional Partner', nationality: 'Ghanaian', pep: 'Clear', kyc: 'Approved' },
];

const DIRECTORS = [
  { name: 'David Ochieng', title: 'Managing Director', role: 'Authorised Signatory (Class A)', appointed: '2019-03-14', status: 'Active' },
  { name: 'Amina Adeyemi', title: 'Executive Director, West Africa', role: 'Authorised Signatory (Class A)', appointed: '2021-06-01', status: 'Active' },
  { name: 'Fatima Njoroge', title: 'Finance Director', role: 'Authorised Representative (Finance)', appointed: '2022-01-10', status: 'Active' },
  { name: 'Samuel Kiprop', title: 'Non-Executive Director', role: 'Board Oversight', appointed: '2020-09-01', status: 'Active' },
];

const BRANCHES = [
  { code: 'BR-KE-01', city: 'Nairobi (HQ)', country: 'Kenya', head: 'David Ochieng', staff: 24, type: 'Head Office & Legal Hub', status: 'Active' },
  { code: 'BR-KE-02', city: 'Mombasa', country: 'Kenya', head: 'Samuel Wanjiku', staff: 8, type: 'Field Operations', status: 'Active' },
  { code: 'BR-NG-01', city: 'Lagos', country: 'Nigeria', head: 'Amina Adeyemi', staff: 14, type: 'Regional Hub', status: 'Active' },
  { code: 'BR-GH-01', city: 'Accra', country: 'Ghana', head: 'Kwame Mensah', staff: 10, type: 'Regional Hub', status: 'Active' },
  { code: 'BR-ZM-01', city: 'Lusaka', country: 'Zambia', head: 'Mutale Phiri', staff: 5, type: 'Field Operations', status: 'Active' },
  { code: 'BR-NG-02', city: 'Abuja', country: 'Nigeria', head: 'Tunde Balogun', staff: 3, type: 'Liaison Office', status: 'Active' },
];

const DOCUMENTS = [
  { name: 'Certificate of Incorporation', category: 'Corporate Document', issued: '2019-02-18', expiry: 'Perpetual', status: 'Verified' },
  { name: 'Memorandum & Articles of Association', category: 'Corporate Document', issued: '2023-05-10', expiry: 'Perpetual', status: 'Verified' },
  { name: 'Debt Collection Agency Licence (KE)', category: 'Licence', issued: '2025-01-12', expiry: '2027-01-11', status: 'Active' },
  { name: 'Commercial Recovery Licence (NG)', category: 'Licence', issued: '2025-04-01', expiry: '2027-03-31', status: 'Active' },
  { name: 'Accra Collections Permit (GH)', category: 'Licence', issued: '2025-02-10', expiry: '2027-02-09', status: 'Expiring (45d)' },
  { name: 'ISO 27001 Information Security Cert', category: 'Certification', issued: '2025-07-01', expiry: '2028-06-30', status: 'Verified' },
  { name: 'Professional Indemnity Insurance', category: 'Certification', issued: '2026-01-01', expiry: '2027-12-31', status: 'Verified' },
];

export function OrganizationProfileModule({
  sectionId,
  navigate,
}: {
  sectionId?: string;
  navigate: (path: string) => void;
}) {
  const reduced = useReducedMotion();
  const activeTab: OrgTabId = ORG_TABS.some(t => t.id === sectionId)
    ? (sectionId as OrgTabId)
    : 'entity-identity';

  const [config, setConfig] = useState({
    dualControlMandates: true,
    requireGeoFieldProof: true,
    autoEscalateBreaches: true,
    strictConductTemplates: true,
    apiWebhookSigning: true,
  });

  const setTab = (id: OrgTabId) => navigate(`/organization-profile/${id}`);

  const InfoTile = ({ label, value, mono }: { label: string; value: string; mono?: boolean }) => (
    <div className="rounded-xl border border-border/65 bg-background/60 p-3">
      <p className="text-[10.5px] font-medium text-muted-foreground">{label}</p>
      <p className={cn('mt-1 text-xs font-semibold text-foreground', mono && 'font-mono')}>
        {value}
      </p>
    </div>
  );

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Organization Profile, Governance & Licences"
        description="Legal entity records, shareholding, ultimate beneficial ownership, authorized representatives, branches, tax registrations, banking rails, and organization-level controls."
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile icon={Building2} label="Legal Entity Status" value="Active · Tier 1" note="PVT-2019-88412" tone="success" />
          <KpiTile icon={Users} label="UBOs & Directors" value="4 UBOs / 4 Dirs" note="100% screened" tone="info" />
          <KpiTile icon={MapPin} label="Branches & Offices" value="6 Locations" note="4 jurisdictions" tone="info" />
          <KpiTile icon={ShieldCheck} label="Licences & Certs" value="9 Active" note="1 expiring in 45 days" tone="warning" />
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar
          tabs={ORG_TABS}
          activeId={activeTab}
          onChange={setTab}
          layoutId="org-tab-pill"
        />

      <motion.div
        key={activeTab}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={OVERVIEW_UI.tabBody}
      >
        {/* 1. Entity & Identity */}
        {activeTab === 'entity-identity' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Legal Entity &amp; Company Registration</h3>
                <Badge className="rounded-full bg-success/12 text-[10px] text-success">Verified</Badge>
              </div>
              <div className="grid gap-2.5 p-4 sm:grid-cols-2">
                <InfoTile label="Legal Entity Name" value="Apex Recovery Partners Ltd" />
                <InfoTile label="Trading / Business Identity" value="Apex Recovery Africa" />
                <InfoTile label="Partner ID" value="RCP-BLF-001" mono />
                <InfoTile label="Company Registration No." value="PVT-2019-88412" mono />
                <InfoTile label="Entity Type" value="Private Company Limited by Shares" />
                <InfoTile label="Incorporation Date" value="18 February 2019" />
                <InfoTile label="Country of Incorporation" value="Republic of Kenya" />
                <InfoTile label="Regulatory Tier" value="Tier 1 Licensed Recovery Firm" />
              </div>
            </Card>

            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Registered Office &amp; Principal Place of Business</h3>
                <Button size="xs" variant="outline" onClick={() => toast.info('Profile amendment request submitted')}>
                  Request Update
                </Button>
              </div>
              <div className="grid gap-3 p-4">
                <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                  <p className="text-[10.5px] font-bold text-primary uppercase tracking-wider">Registered Office</p>
                  <p className="mt-1 text-xs font-semibold">14th Floor, Delta Corner Annex, Westlands</p>
                  <p className="text-xs text-muted-foreground">P.O. Box 41209-00100, Nairobi, Kenya</p>
                </div>
                <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                  <p className="text-[10.5px] font-bold text-primary uppercase tracking-wider">Principal Place of Business</p>
                  <p className="mt-1 text-xs font-semibold">Same as Registered Office (Operational HQ)</p>
                  <p className="text-xs text-muted-foreground">Primary contact: compliance@apexrecovery.co.ke · +254 20 884 1200</p>
                </div>
                <div className="rounded-xl border border-border/70 bg-muted/40 p-3 text-[11px] text-muted-foreground">
                  Changes to legal entity identity, registered address or registration numbers require BoldFi Compliance review and re-verification.
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* 2. Ownership & Governance */}
        {activeTab === 'ownership-governance' && (
          <div className="flex flex-col gap-4">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Ownership Structure &amp; Shareholding</h3>
                <p className="text-xs text-muted-foreground">100.0% issued ordinary share capital declared and reconciled</p>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Shareholder</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Shares</TableHead>
                      <TableHead className="text-right">Voting</TableHead>
                      <TableHead>Jurisdiction</TableHead>
                      <TableHead>UBO Flag</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {SHAREHOLDERS.map(s => (
                      <TableRow key={s.name}>
                        <TableCell className="text-xs font-semibold">{s.name}</TableCell>
                        <TableCell className="text-xs">{s.type}</TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">{s.shares}</TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">{s.voting}</TableCell>
                        <TableCell className="text-xs">{s.country}</TableCell>
                        <TableCell className="text-xs">{s.ubo}</TableCell>
                        <TableCell><Badge className="rounded-full bg-success/10 text-[10px] text-success">{s.status}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
                <div className="border-b border-border/60 px-5 py-3.5">
                  <h3 className="text-sm font-semibold">Ultimate Beneficial Ownership (UBO)</h3>
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>UBO</TableHead>
                        <TableHead className="text-right">%</TableHead>
                        <TableHead>PEP</TableHead>
                        <TableHead>KYC</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {UBOS.map(u => (
                        <TableRow key={u.name}>
                          <TableCell>
                            <p className="text-xs font-semibold">{u.name}</p>
                            <p className="text-[10.5px] text-muted-foreground">{u.role} · {u.nationality}</p>
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs tabular-nums">{u.ownership}</TableCell>
                          <TableCell><Badge variant="outline" className="text-[10px]">{u.pep}</Badge></TableCell>
                          <TableCell><Badge className="rounded-full bg-success/10 text-[10px] text-success">{u.kyc}</Badge></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Card>

              <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
                <div className="border-b border-border/60 px-5 py-3.5">
                  <h3 className="text-sm font-semibold">Directors, Management &amp; Authorized Representatives</h3>
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Authority</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {DIRECTORS.map(d => (
                        <TableRow key={d.name}>
                          <TableCell>
                            <p className="text-xs font-semibold">{d.name}</p>
                            <p className="text-[10.5px] text-muted-foreground">{d.title} · {d.appointed}</p>
                          </TableCell>
                          <TableCell className="text-xs">{d.role}</TableCell>
                          <TableCell><Badge className="rounded-full bg-success/10 text-[10px] text-success">{d.status}</Badge></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* 3. Branches & Organizational Structure */}
        {activeTab === 'locations-structure' && (
          <div className="flex flex-col gap-4">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
                <div>
                  <h3 className="text-sm font-semibold">Branches &amp; Operating Offices</h3>
                  <p className="text-xs text-muted-foreground">6 registered offices across East &amp; West Africa</p>
                </div>
                <Button size="xs" onClick={() => toast.info('Branch registration form ready')} className="gap-1">
                  <Plus className="size-3" /> Add Branch
                </Button>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>City / Country</TableHead>
                      <TableHead>Branch Head</TableHead>
                      <TableHead>Function</TableHead>
                      <TableHead className="text-right">Staff</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {BRANCHES.map(b => (
                      <TableRow key={b.code}>
                        <TableCell className="font-mono text-xs font-semibold text-primary">{b.code}</TableCell>
                        <TableCell className="text-xs font-medium">{b.city}, {b.country}</TableCell>
                        <TableCell className="text-xs">{b.head}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{b.type}</TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">{b.staff}</TableCell>
                        <TableCell><Badge className="rounded-full bg-success/10 text-[10px] text-success">{b.status}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 p-4">
              <h3 className="mb-3 text-sm font-semibold">Organizational Structure</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { dept: 'Executive & Governance', lead: 'David Ochieng', headcount: 4 },
                  { dept: 'Collections & Field Ops', lead: 'Tunde Balogun', headcount: 34 },
                  { dept: 'Legal & Enforcement', lead: 'S. Wanjiku (LL.B)', headcount: 10 },
                  { dept: 'Liquidation, Finance & Compliance', lead: 'Fatima Njoroge', headcount: 16 },
                ].map(org => (
                  <div key={org.dept} className="rounded-xl border border-border/70 bg-background/60 p-3">
                    <p className="text-xs font-semibold text-foreground">{org.dept}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">Lead: {org.lead}</p>
                    <p className="mt-2 font-mono text-[10.5px] font-semibold text-primary">{org.headcount} personnel</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* 4. Business Activities, Tax & Banking */}
        {activeTab === 'tax-banking' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Business Activities &amp; Industry Classification</h3>
              </div>
              <div className="grid gap-2.5 p-4 sm:grid-cols-2">
                <InfoTile label="Primary ISIC Code" value="8291 — Collection Agencies & Credit Bureaus" />
                <InfoTile label="Secondary Activity" value="6499 — Distressed Receivables & Factoring" />
                <InfoTile label="Core Services" value="Commercial Recovery, Field Visits, Legal Enforcement" />
                <InfoTile label="Target Sectors" value="Agribusiness, Logistics, Manufacturing, FMCG" />
              </div>
            </Card>

            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Tax Registration</h3>
              </div>
              <div className="grid gap-2.5 p-4 sm:grid-cols-2">
                <InfoTile label="Tax Identification No. (KE)" value="P051882419M" mono />
                <InfoTile label="VAT Registration" value="KE-VAT-099124" mono />
                <InfoTile label="Tax Compliance Cert" value="Valid until 2027-06-30" />
                <InfoTile label="Withholding Tax Status" value="Standard Resident Rate (5%)" />
              </div>
            </Card>

            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0 lg:col-span-2">
              <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Verified Banking Information (Commission &amp; Settlement Rails)</h3>
                <Badge className="rounded-full bg-success/12 text-[10px] text-success">Penny-drop verified</Badge>
              </div>
              <div className="grid gap-3 p-4 md:grid-cols-2">
                <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                  <p className="text-xs font-semibold">Primary Settlement Account (USD)</p>
                  <p className="mt-1 text-xs text-muted-foreground">Standard Chartered Bank Kenya · SWIFT: SCBLKENX</p>
                  <p className="mt-1 font-mono text-xs font-semibold">•••• •••• 4821 (Commission Payouts)</p>
                </div>
                <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                  <p className="text-xs font-semibold">Dedicated Proceeds Escrow (Ring-Fenced)</p>
                  <p className="mt-1 text-xs text-muted-foreground">Stanbic Bank Kenya · SWIFT: SBICKENX</p>
                  <p className="mt-1 font-mono text-xs font-semibold">•••• •••• 9034 (Debtor Collections Only)</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* 5. Documents, Licences & Configuration */}
        {activeTab === 'documents-config' && (
          <div className="flex flex-col gap-4">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Corporate Documents, Licences &amp; Certifications</h3>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Document</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Issued</TableHead>
                      <TableHead>Expiry</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {DOCUMENTS.map(doc => (
                      <TableRow key={doc.name}>
                        <TableCell className="text-xs font-semibold">{doc.name}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{doc.category}</TableCell>
                        <TableCell className="font-mono text-xs tabular-nums">{doc.issued}</TableCell>
                        <TableCell className="font-mono text-xs tabular-nums">{doc.expiry}</TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={cn(
                              'rounded-full text-[10px]',
                              doc.status.includes('Expiring')
                                ? 'bg-warning/10 text-warning'
                                : 'bg-success/10 text-success',
                            )}
                          >
                            {doc.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="flex items-center gap-2 border-b border-border/60 px-5 py-3.5">
                <Settings2 className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">Organization-Level Configuration</h3>
              </div>
              <div className="divide-y divide-border/50">
                {[
                  { key: 'dualControlMandates' as const, label: 'Dual-control mandate acceptance', desc: 'Require Ops Manager + Authorized Signatory approval before accepting new mandates.' },
                  { key: 'requireGeoFieldProof' as const, label: 'Enforce geo-tagged field evidence', desc: 'Block field visit closure without timestamped GPS check-in and signed photo proof.' },
                  { key: 'autoEscalateBreaches' as const, label: 'Automated SLA breach escalation', desc: 'Immediately escalate breached SLAs to L2 Operations Manager.' },
                  { key: 'strictConductTemplates' as const, label: 'Strict collection conduct templates', desc: 'Restrict debtor notices to BoldFi Compliance-approved message templates.' },
                  { key: 'apiWebhookSigning' as const, label: 'HMAC webhook signature enforcement', desc: 'Validate cryptographic signatures on outbound & inbound event webhooks.' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between gap-4 px-5 py-3.5">
                    <div>
                      <p className="text-xs font-semibold text-foreground">{item.label}</p>
                      <p className="text-[11px] text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch
                      checked={config[item.key]}
                      onCheckedChange={checked => {
                        setConfig(prev => ({ ...prev, [item.key]: checked }));
                        toast.success(`Updated: ${item.label}`);
                      }}
                    />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </motion.div>

      <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/35 px-4 py-2.5 text-[11px] text-muted-foreground">
        <ShieldCheck className="size-3.5 shrink-0 text-success" />
        Organization profile updates are logged in your audit trail and verified before taking effect.
      </div>
      </div>
    </div>
  );
}
