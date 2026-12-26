import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowRight,
  Globe2,
  Languages,
  MapPin,
  Network,
  Plus,
  Scale,
  ShieldAlert,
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

type GeoTabId = 'coverage' | 'regions' | 'jurisdictions' | 'corridors' | 'languages-restrictions';

const GEO_TABS: { id: GeoTabId; label: string; icon: typeof Globe2 }[] = [
  { id: 'coverage', label: 'Coverage & Territories', icon: Globe2 },
  { id: 'regions', label: 'Regions & Branches', icon: MapPin },
  { id: 'jurisdictions', label: 'Jurisdictions & Licences', icon: Scale },
  { id: 'corridors', label: 'Corridors & Network', icon: Network },
  { id: 'languages-restrictions', label: 'Languages & Restrictions', icon: Languages },
];

interface CountryRecord {
  country: string;
  code: string;
  regions: number;
  services: number;
  model: 'Direct' | 'Hybrid' | 'Local Partner' | 'Remote';
  licenceStatus: 'Verified' | 'Expiring Soon' | 'Pending';
  availability: 'Active' | 'Restricted' | 'Temporarily Unavailable';
  approval: 'Approved' | 'Under Review';
  jurisdiction: string;
  office: string;
  languages: string[];
  currencies: string[];
  restrictions: string;
}

const INITIAL_COUNTRIES: CountryRecord[] = [
  { country: 'Kenya', code: 'KE', regions: 6, services: 14, model: 'Direct', licenceStatus: 'Verified', availability: 'Active', approval: 'Approved', jurisdiction: 'High Court Commercial Division', office: 'Nairobi HQ & Mombasa', languages: ['English', 'Swahili'], currencies: ['KES', 'USD'], restrictions: 'None on commercial debt' },
  { country: 'Nigeria', code: 'NG', regions: 5, services: 11, model: 'Hybrid', licenceStatus: 'Verified', availability: 'Active', approval: 'Approved', jurisdiction: 'Federal High Court', office: 'Lagos & Abuja', languages: ['English', 'Hausa', 'Yoruba'], currencies: ['NGN', 'USD'], restrictions: 'Court repossession requires local counsel' },
  { country: 'Ghana', code: 'GH', regions: 4, services: 9, model: 'Direct', licenceStatus: 'Expiring Soon', availability: 'Restricted', approval: 'Approved', jurisdiction: 'Commercial Court Accra', office: 'Accra Hub', languages: ['English', 'Twi'], currencies: ['GHS', 'USD'], restrictions: 'Permit renewal due within 45 days' },
  { country: 'Zambia', code: 'ZM', regions: 3, services: 7, model: 'Local Partner', licenceStatus: 'Verified', availability: 'Active', approval: 'Approved', jurisdiction: 'Lusaka Commercial Registry', office: 'Lusaka Field Office', languages: ['English', 'Bemba'], currencies: ['ZMW', 'USD'], restrictions: 'No direct asset seizure' },
  { country: 'Tanzania', code: 'TZ', regions: 2, services: 4, model: 'Local Partner', licenceStatus: 'Pending', availability: 'Temporarily Unavailable', approval: 'Under Review', jurisdiction: 'Commercial Division High Court', office: 'Partner Desk (Dar es Salaam)', languages: ['English', 'Swahili'], currencies: ['USD'], restrictions: 'Awaiting local permit approval' },
];

const REGIONS = [
  { country: 'Kenya', province: 'Nairobi County', cities: 'Nairobi, Westlands, Industrial Area', zone: 'Full Zone', office: 'Nairobi HQ', team: '24 staff', status: 'Active' },
  { country: 'Kenya', province: 'Mombasa County', cities: 'Mombasa Port, Nyali', zone: 'Selected Cities', office: 'Mombasa Field Hub', team: '8 staff', status: 'Active' },
  { country: 'Nigeria', province: 'Lagos State', cities: 'Victoria Island, Apapa, Ikeja', zone: 'Full State', office: 'Lagos Hub', team: '14 staff', status: 'Active' },
  { country: 'Ghana', province: 'Greater Accra', cities: 'Accra, Tema Port', zone: 'Selected Cities', office: 'Accra Hub', team: '10 staff', status: 'Restricted' },
  { country: 'Zambia', province: 'Lusaka & Copperbelt', cities: 'Lusaka, Kitwe, Ndola', zone: 'Regional', office: 'Lusaka Office', team: '5 staff', status: 'Active' },
];

const JURISDICTIONS = [
  { country: 'Kenya', category: 'Commercial Collection & Litigation Support', court: 'High Court Commercial Division', licence: 'KE-DCA-2025-881', partner: 'Wanjiku & Associates LLP', validity: '2027-01-11', status: 'Verified' },
  { country: 'Nigeria', category: 'Pre-Legal & Enforcement Coordination', court: 'Federal High Court (Lagos)', licence: 'NG-REC-2025-419', partner: 'Balogun Legal Chambers', validity: '2027-03-31', status: 'Verified' },
  { country: 'Ghana', category: 'Commercial Debt Collection', court: 'Accra Commercial Court', licence: 'GH-COL-2025-112', partner: 'Mensah & Co. Advocates', validity: '2027-02-09', status: 'Expiring Soon' },
  { country: 'Zambia', category: 'Investigation & Administrative Support', court: 'Lusaka Commercial Registry', licence: 'Partner-Held', partner: 'Copperbelt Recovery Agents', validity: '2027-08-15', status: 'Verified' },
];

const CORRIDORS = [
  { name: 'Kenya → Uganda Cross-Border', origin: 'Kenya', debtor: 'Uganda', jurisdiction: 'Kampala Commercial Court', partner: 'EastLink Legal Partners', currencies: 'USD, KES', status: 'Approved' },
  { name: 'Nigeria → Ghana Trade Corridor', origin: 'Nigeria', debtor: 'Ghana', jurisdiction: 'Accra Commercial Court', partner: 'Accra Hub (Direct)', currencies: 'USD, GHS, NGN', status: 'Approved' },
  { name: 'South Africa → Zambia Supply Chain', origin: 'South Africa', debtor: 'Zambia', jurisdiction: 'Lusaka Commercial Registry', partner: 'Copperbelt Recovery Agents', currencies: 'USD, ZMW', status: 'Approved' },
];

const LOCAL_NETWORK = [
  { name: 'Wanjiku & Associates LLP', type: 'Legal Firm', country: 'Kenya', services: 'Demand notices, litigation', status: 'Verified' },
  { name: 'Balogun Legal Chambers', type: 'Legal Firm', country: 'Nigeria', services: 'Enforcement & insolvency', status: 'Verified' },
  { name: 'Copperbelt Recovery Agents', type: 'Field Recovery Agency', country: 'Zambia', services: 'Field visits, tracing', status: 'Verified' },
  { name: 'EastLink Legal Partners', type: 'Correspondent Agency', country: 'Uganda', services: 'Cross-border pre-legal', status: 'Verified' },
];

export function GeographicCoverageModule() {
  const reduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<GeoTabId>('coverage');
  const [countries, setCountries] = useState<CountryRecord[]>(INITIAL_COUNTRIES);
  const [selectedCode, setSelectedCode] = useState<string>('KE');
  const [addOpen, setAddOpen] = useState(false);
  const [newCountry, setNewCountry] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newJurisdiction, setNewJurisdiction] = useState('');

  const selected =
    countries.find(c => c.code === selectedCode) ?? countries[0];

  const handleRequestExpansion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCountry.trim()) return;
    setCountries(prev => [
      ...prev,
      {
        country: newCountry.trim(),
        code: (newCode.trim() || newCountry.slice(0, 2)).toUpperCase(),
        regions: 1,
        services: 0,
        model: 'Local Partner',
        licenceStatus: 'Pending',
        availability: 'Temporarily Unavailable',
        approval: 'Under Review',
        jurisdiction: newJurisdiction.trim() || 'Pending verification',
        office: 'Expansion pending',
        languages: ['English'],
        currencies: ['USD'],
        restrictions: 'Pending BoldFi compliance review',
      },
    ]);
    toast.success(`Expansion request submitted for ${newCountry.trim()}`);
    setNewCountry('');
    setNewCode('');
    setNewJurisdiction('');
    setAddOpen(false);
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Geographic Coverage & Operating Jurisdictions"
        description="Licensed countries, regional hubs, cross-border recovery corridors, local partner networks, languages, and jurisdiction-specific restrictions."
        actions={
          <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => setAddOpen(true)}>
            <Plus className="size-3.5" aria-hidden /> Request Expansion
          </Button>
        }
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile icon={Globe2} label="Active Countries" value={countries.filter(c => c.availability === 'Active').length} note={`${countries.length} total declared`} tone="success" />
          <KpiTile icon={MapPin} label="Active Regions" value="18" note="6 direct branch hubs" tone="info" />
          <KpiTile icon={Network} label="Cross-Border Corridors" value={CORRIDORS.length} note="Approved for matching" tone="info" />
          <KpiTile icon={ShieldAlert} label="Expiring Licences" value="1" note="Accra permit due in 45 days" tone="warning" />
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar
          tabs={GEO_TABS}
          activeId={activeTab}
          onChange={setActiveTab}
          layoutId="gcj-tab-pill"
        />

      <motion.div
        key={activeTab}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex flex-col gap-4"
      >
        {activeTab === 'coverage' && (
          <div className="flex flex-col gap-4">
            {/* Territory selector cards + detail pane */}
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">Operating Territories</h3>
                    <p className="text-xs text-muted-foreground">Select a country to inspect legal and operational details.</p>
                  </div>
                  <Button size="xs" onClick={() => setAddOpen(true)} className="gap-1">
                    <Plus className="size-3.5" /> Request Expansion
                  </Button>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {countries.map(c => {
                    const active = c.code === selected.code;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => setSelectedCode(c.code)}
                        className={cn(
                          'flex flex-col gap-1.5 rounded-xl border p-3.5 text-left transition-all',
                          active
                            ? 'border-primary/40 bg-primary/[0.06] ring-1 ring-primary/25'
                            : 'border-border/70 bg-background/60 hover:border-primary/25',
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-primary">{c.code}</span>
                          <Badge
                            variant="secondary"
                            className={cn(
                              'rounded-full text-[9.5px]',
                              c.availability === 'Active' && 'bg-success/10 text-success',
                              c.availability === 'Restricted' && 'bg-warning/10 text-warning',
                              c.availability === 'Temporarily Unavailable' && 'bg-muted text-muted-foreground',
                            )}
                          >
                            {c.availability}
                          </Badge>
                        </div>
                        <p className="text-sm font-semibold text-foreground">{c.country}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {c.model} · {c.regions} regions
                        </p>
                      </button>
                    );
                  })}
                </div>
              </Card>

              {/* Selected Country Inspector */}
              <Card className="gap-3 rounded-2xl border border-border/70 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10.5px] font-semibold tracking-wider text-primary uppercase">
                      Territory Profile
                    </p>
                    <h3 className="text-lg font-semibold text-foreground">
                      {selected.country} ({selected.code})
                    </h3>
                  </div>
                  <Badge variant="outline" className="text-[10.5px]">{selected.approval}</Badge>
                </div>
                <div className="space-y-2 text-xs">
                  {[
                    { label: 'Operating Model', value: selected.model },
                    { label: 'Legal Jurisdiction', value: selected.jurisdiction },
                    { label: 'Local Office', value: selected.office },
                    { label: 'Licence Status', value: selected.licenceStatus },
                    { label: 'Languages', value: selected.languages.join(', ') },
                    { label: 'Currencies', value: selected.currencies.join(', ') },
                  ].map(row => (
                    <div key={row.label} className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 px-3 py-2">
                      <span className="text-muted-foreground">{row.label}</span>
                      <span className="text-right font-medium text-foreground">{row.value}</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-warning/25 bg-warning/[0.06] p-3 text-[11px] text-warning">
                  <strong>Restrictions:</strong> {selected.restrictions}
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'regions' && (
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="border-b border-border/60 px-5 py-3.5">
              <h3 className="text-sm font-semibold">Regional Hierarchy &amp; Branch Mapping</h3>
              <p className="text-xs text-muted-foreground">Country → Province → District / City → Service Zone → Branch</p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Country</TableHead>
                    <TableHead>State / Province</TableHead>
                    <TableHead>Covered Cities</TableHead>
                    <TableHead>Zone Type</TableHead>
                    <TableHead>Branch / Hub</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {REGIONS.map(r => (
                    <TableRow key={r.province}>
                      <TableCell className="text-xs font-semibold">{r.country}</TableCell>
                      <TableCell className="text-xs">{r.province}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{r.cities}</TableCell>
                      <TableCell className="text-xs">{r.zone}</TableCell>
                      <TableCell className="text-xs">
                        <p>{r.office}</p>
                        <p className="text-[10.5px] text-muted-foreground">{r.team}</p>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('rounded-full text-[10px]', r.status === 'Active' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>
                          {r.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {activeTab === 'jurisdictions' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/[0.05] px-4 py-3 text-xs text-muted-foreground">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
              <p>
                Geographic presence does not establish legal authority. Investigation support is tracked separately from regulated collection and enforcement permissions.
              </p>
            </div>
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Country</TableHead>
                      <TableHead>Authorised Activity</TableHead>
                      <TableHead>Court System</TableHead>
                      <TableHead>Licence Ref</TableHead>
                      <TableHead>Local Legal Partner</TableHead>
                      <TableHead>Valid Until</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {JURISDICTIONS.map(j => (
                      <TableRow key={j.country}>
                        <TableCell className="text-xs font-semibold">{j.country}</TableCell>
                        <TableCell className="text-xs">{j.category}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{j.court}</TableCell>
                        <TableCell className="font-mono text-xs">{j.licence}</TableCell>
                        <TableCell className="text-xs">{j.partner}</TableCell>
                        <TableCell className="font-mono text-xs tabular-nums">{j.validity}</TableCell>
                        <TableCell>
                          <Badge className={cn('rounded-full text-[10px]', j.status === 'Verified' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>
                            {j.status}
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

        {activeTab === 'corridors' && (
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 lg:grid-cols-3">
              {CORRIDORS.map(cor => (
                <Card key={cor.name} className="gap-3 rounded-2xl border border-border/70 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-foreground">{cor.name}</p>
                    <Badge className="rounded-full bg-success/10 text-[10px] text-success">{cor.status}</Badge>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-muted/45 px-3 py-2 text-xs font-medium">
                    <span>{cor.origin}</span>
                    <ArrowRight className="size-3.5 text-primary" />
                    <span>{cor.debtor}</span>
                  </div>
                  <div className="space-y-1 text-[11px] text-muted-foreground">
                    <p><strong className="text-foreground">Jurisdiction:</strong> {cor.jurisdiction}</p>
                    <p><strong className="text-foreground">Partner:</strong> {cor.partner}</p>
                    <p><strong className="text-foreground">Currencies:</strong> {cor.currencies}</p>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Local Recovery &amp; Legal Partner Network</h3>
                <p className="text-xs text-muted-foreground">Declared third-party firms subject to delegation and data-protection controls.</p>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Partner Entity</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Country</TableHead>
                      <TableHead>Services</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {LOCAL_NETWORK.map(p => (
                      <TableRow key={p.name}>
                        <TableCell className="text-xs font-semibold">{p.name}</TableCell>
                        <TableCell className="text-xs">{p.type}</TableCell>
                        <TableCell className="text-xs">{p.country}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{p.services}</TableCell>
                        <TableCell><Badge className="rounded-full bg-success/10 text-[10px] text-success">{p.status}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'languages-restrictions' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">Language &amp; Currency Capabilities</h3>
              <div className="space-y-3">
                <div>
                  <p className="mb-1.5 text-[11px] font-medium text-muted-foreground">Supported Communication &amp; Legal Languages</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['English', 'Swahili', 'Hausa', 'Yoruba', 'Twi', 'Bemba', 'French (corridor)'].map(l => (
                      <Badge key={l} variant="outline" className="rounded-full text-xs font-normal">{l}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-1.5 text-[11px] font-medium text-muted-foreground">Collection &amp; Settlement Currencies</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['USD (Settlement)', 'EUR', 'KES', 'NGN', 'GHS', 'ZMW'].map(c => (
                      <Badge key={c} variant="secondary" className="rounded-full text-xs">{c}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">Active Geographic Restrictions</h3>
              <ul className="space-y-2.5 text-xs">
                {[
                  { place: 'Ghana — Legal Enforcement', rule: 'Temporarily restricted pending permit renewal (due 2027-02-09).' },
                  { place: 'Zambia — Asset Repossession', rule: 'Direct asset seizure excluded; administrative & field tracing permitted.' },
                  { place: 'Cross-Border Subcontracting', rule: 'Prior BoldFi compliance approval required for undeclared local agents.' },
                ].map(item => (
                  <li key={item.place} className="rounded-xl border border-warning/25 bg-warning/[0.06] p-3">
                    <p className="font-semibold text-foreground">{item.place}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{item.rule}</p>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}
      </motion.div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base">Request Territory Expansion</DialogTitle>
            <DialogDescription className="text-xs">
              New operating territories require compliance review and licence verification before activation.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-3 py-2" onSubmit={handleRequestExpansion}>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-1">
                <Label className="text-xs">Country</Label>
                <Input value={newCountry} onChange={e => setNewCountry(e.target.value)} placeholder="Uganda" className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">ISO Code</Label>
                <Input value={newCode} onChange={e => setNewCode(e.target.value)} placeholder="UG" className="h-9 text-xs font-mono uppercase" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Legal Jurisdiction</Label>
              <Input value={newJurisdiction} onChange={e => setNewJurisdiction(e.target.value)} placeholder="Commercial Division High Court" className="h-9 text-xs" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Submit Request</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
