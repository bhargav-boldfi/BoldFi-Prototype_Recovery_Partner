import { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Landmark,
  MessagesSquare,
  Paperclip,
  Plus,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import {
  KpiTile,
  ModuleHero,
  ModuleScopeStrip,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';

type TabId = 'threads' | 'remittances' | 'escalations' | 'providers';
type MsgTag = 'General' | 'Settlement Update' | 'Mandate Query' | 'Escalation' | 'Audit Request';

interface ThreadMessage {
  id: string;
  sender: string;
  org: 'Partner' | 'Capital Provider';
  at: string;
  tag: MsgTag;
  body: string;
  attachment?: string;
}

interface CommThread {
  id: string;
  provider: string;
  contact: string;
  subject: string;
  linkedRef: string;
  priority: 'High' | 'Normal';
  unread: number;
  status: 'Active' | 'Awaiting Reply' | 'Resolved';
  messages: ThreadMessage[];
}

const TABS = [
  { id: 'threads', label: 'Direct Threads', icon: MessagesSquare },
  { id: 'remittances', label: 'Remittance Notices', icon: Landmark },
  { id: 'escalations', label: 'Escalations & Approvals', icon: AlertTriangle },
  { id: 'providers', label: 'Provider Directory', icon: Building2 },
] as const;

const PROVIDERS = [
  { name: 'Horizon Credit Fund', contact: 'J. Osei', email: 'j.osei@horizoncredit.example', tz: 'GMT (UTC+00:00)', sla: '≤ 4h reply', mandates: 'MND-KE-041, MND-NG-019', activeExposure: '$2.14M' },
  { name: 'Meridian Trade Capital', contact: 'N. Diallo', email: 'n.diallo@meridiantrade.example', tz: 'WAT (UTC+01:00)', sla: '≤ 4h reply', mandates: 'FAC-882', activeExposure: '$1.32M' },
  { name: 'Savannah Liquidity Pool', contact: 'E. Banda', email: 'e.banda@savannahpool.example', tz: 'EAT (UTC+03:00)', sla: '≤ 6h reply', mandates: 'MND-TZ-015', activeExposure: '$0.84M' },
  { name: 'Vanguard Structured Credit', contact: 'P. Meyer', email: 'p.meyer@vanguardcredit.example', tz: 'CAT (UTC+02:00)', sla: '≤ 8h reply', mandates: 'MND-GH-012', activeExposure: '$0.52M' },
];

const INITIAL_THREADS: CommThread[] = [
  {
    id: 'THR-101',
    provider: 'Horizon Credit Fund',
    contact: 'J. Osei',
    subject: 'December remittance cutoff & FX lock confirmation',
    linkedRef: 'MND-KE-041',
    priority: 'High',
    unread: 2,
    status: 'Active',
    messages: [
      { id: 'M-1', sender: 'J. Osei', org: 'Capital Provider', at: '26 Dec · 09:10', tag: 'Settlement Update', body: 'Please confirm whether the $112K Kenya verified proceeds batch will lock FX before 15:00 EAT today.' },
      { id: 'M-2', sender: 'R. Adebayo', org: 'Partner', at: '26 Dec · 09:34', tag: 'Settlement Update', body: 'Treasury confirmed bank acceptance on Standard Chartered USD •••• 1842. Sharing the remittance summary sheet.', attachment: 'ke-remittance-dec26.pdf' },
      { id: 'M-3', sender: 'J. Osei', org: 'Capital Provider', at: '26 Dec · 10:02', tag: 'Audit Request', body: 'Received, thank you. Kindly attach the reconciled fee deduction breakdown prior to Monday’s weekly sync.' },
    ],
  },
  {
    id: 'THR-102',
    provider: 'Meridian Trade Capital',
    contact: 'N. Diallo',
    subject: 'Buyback buffer allocation variance ($18,500)',
    linkedRef: 'FAC-882',
    priority: 'High',
    unread: 1,
    status: 'Awaiting Reply',
    messages: [
      { id: 'M-4', sender: 'N. Diallo', org: 'Capital Provider', at: '25 Dec · 16:20', tag: 'Escalation', body: 'Our reconciliation flagged an $18,500 timing gap on PAY-703. Can we review together during Tuesday’s call?' },
    ],
  },
  {
    id: 'THR-103',
    provider: 'Savannah Liquidity Pool',
    contact: 'E. Banda',
    subject: 'Tanzania Q1 expansion readiness & SLA confirmation',
    linkedRef: 'MND-TZ-015',
    priority: 'Normal',
    unread: 0,
    status: 'Active',
    messages: [
      { id: 'M-5', sender: 'S. Wanjiku', org: 'Partner', at: '24 Dec · 11:15', tag: 'Mandate Query', body: 'Dar es Salaam field hub is fully staffed for Q1 case intake. Updated licence proof uploaded in Organisation Settings.' },
      { id: 'M-6', sender: 'E. Banda', org: 'Capital Provider', at: '24 Dec · 14:40', tag: 'General', body: 'Great — we will finalize allocation targets during Thursday’s Mandate Review meeting.' },
    ],
  },
];

const INITIAL_REMITTANCES = [
  { id: 'RMN-88', provider: 'Horizon Credit Fund', batch: 'KE-DEC-W4', amount: '$112,400', ref: 'MND-KE-041', status: 'Awaiting Acknowledgement' },
  { id: 'RMN-87', provider: 'Meridian Trade Capital', batch: 'NG-DEC-W3', amount: '$86,200', ref: 'FAC-882', status: 'Settled' },
  { id: 'RMN-86', provider: 'Savannah Liquidity Pool', batch: 'TZ-DEC-W3', amount: '$38,900', ref: 'MND-TZ-015', status: 'Settled' },
];

export function CapitalProviderCommsView({
  navigate,
}: {
  navigate: (path: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('threads');
  const [threads, setThreads] = useState(INITIAL_THREADS);
  const [activeId, setActiveId] = useState(INITIAL_THREADS[0].id);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [draftTag, setDraftTag] = useState<MsgTag>('General');
  const [draftAttachment, setDraftAttachment] = useState('');
  const [remittances, setRemittances] = useState(INITIAL_REMITTANCES);
  const [notice, setNotice] = useState<string | null>(null);

  // New thread modal
  const [newOpen, setNewOpen] = useState(false);
  const [ntProvider, setNtProvider] = useState(PROVIDERS[0].name);
  const [ntSubject, setNtSubject] = useState('');
  const [ntRef, setNtRef] = useState('MND-KE-041');
  const [ntPriority, setNtPriority] = useState<'High' | 'Normal'>('Normal');
  const [ntBody, setNtBody] = useState('');

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  const activeThread = threads.find(t => t.id === activeId) ?? threads[0];
  const totalUnread = threads.reduce((acc, t) => acc + t.unread, 0);

  const visibleThreads = threads.filter(t => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      t.provider.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.linkedRef.toLowerCase().includes(q)
    );
  });

  const selectThread = (t: CommThread) => {
    setActiveId(t.id);
    if (t.unread > 0) {
      setThreads(prev => prev.map(x => (x.id === t.id ? { ...x, unread: 0 } : x)));
    }
  };

  const handleSend = () => {
    if (!draft.trim() || !activeThread) return;
    const msg: ThreadMessage = {
      id: `M-${Date.now()}`,
      sender: 'S. Wanjiku',
      org: 'Partner',
      at: 'Just now',
      tag: draftTag,
      body: draft.trim(),
      attachment: draftAttachment.trim() || undefined,
    };
    setThreads(prev =>
      prev.map(t =>
        t.id === activeThread.id
          ? { ...t, unread: 0, status: 'Active', messages: [...t.messages, msg] }
          : t,
      ),
    );
    setDraft('');
    setDraftAttachment('');
    flash(`Encrypted message sent to ${activeThread.provider}.`);
  };

  const handleCreateThread = () => {
    if (!ntSubject.trim() || !ntBody.trim()) return;
    const prov = PROVIDERS.find(p => p.name === ntProvider) ?? PROVIDERS[0];
    const id = `THR-${104 + threads.length}`;
    const created: CommThread = {
      id,
      provider: prov.name,
      contact: prov.contact,
      subject: ntSubject.trim(),
      linkedRef: ntRef.trim() || 'Tenant Wide',
      priority: ntPriority,
      unread: 0,
      status: 'Active',
      messages: [
        { id: `M-${Date.now()}`, sender: 'S. Wanjiku', org: 'Partner', at: 'Just now', tag: 'General', body: ntBody.trim() },
      ],
    };
    setThreads(prev => [created, ...prev]);
    setActiveId(id);
    setNewOpen(false);
    setNtSubject('');
    setNtBody('');
    flash(`Conversation started with ${prov.name}.`);
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Integrated Capital Provider Communication"
        description="Direct, audit-logged messaging channel with funding desks across active mandates, remittance batches, buyback buffer variances, and escalation approvals."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 bg-background/70 text-xs"
              onClick={() => navigate('/dashboard/meeting-schedule')}
            >
              <Calendar className="size-3.5" /> Schedule Meeting
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => setNewOpen(true)}>
              <Plus className="size-3.5" /> New Thread
            </Button>
          </div>
        }
        notice={
          notice ? (
            <div className="flex w-full items-center gap-2 text-xs text-primary">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{notice}</span>
            </div>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">
                Messages are tenant-scoped and immutably logged — communications never modify authoritative DRR or settlement ledger records.
              </span>
              <StatusPill status="Verified Funding Channels" tone="success" />
            </div>
          )
        }
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <KpiTile icon={MessagesSquare} label="Unread Messages" value={totalUnread} note={`${threads.length} active threads`} tone={totalUnread > 0 ? 'warning' : 'success'} />
          <KpiTile icon={Building2} label="Connected Providers" value={PROVIDERS.length} note="Horizon · Meridian · Savannah · Vanguard" tone="info" />
          <KpiTile icon={Landmark} label="Pending Remittances" value={remittances.filter(r => r.status !== 'Settled').length} note="Awaiting acknowledgement" tone="warning" onClick={() => setTab('remittances')} />
          <KpiTile icon={ShieldCheck} label="Avg Response SLA" value="2.1h" note="Target ≤ 4h" tone="success" />
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="dashboard-cp-comms-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'threads' && (
            <div className="grid gap-4 lg:grid-cols-12">
              {/* Left thread list */}
              <Card className="glass-card flex flex-col gap-3 rounded-2xl border border-border/70 p-3.5 lg:col-span-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                  <Input className="h-8 pl-8 text-xs" placeholder="Search provider, ref, subject..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div className="space-y-2">
                  {visibleThreads.map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => selectThread(t)}
                      className={`w-full rounded-xl border p-3 text-left text-xs transition-colors ${
                        activeThread.id === t.id ? 'border-primary bg-primary/[0.06]' : 'border-border/60 bg-background/60 hover:border-primary/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-foreground">{t.provider}</p>
                        {t.unread > 0 && (
                          <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                            {t.unread}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-1 font-medium text-foreground/90">{t.subject}</p>
                      <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-muted-foreground">
                        <span className="font-mono text-primary">{t.linkedRef}</span>
                        <StatusPill status={t.priority} tone={t.priority === 'High' ? 'warning' : 'neutral'} />
                      </div>
                    </button>
                  ))}
                </div>
              </Card>

              {/* Right message pane */}
              <Card className="glass-card flex flex-col gap-3 rounded-2xl border border-border/70 p-4 lg:col-span-8">
                {activeThread && (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border/60 pb-3">
                      <div>
                        <p className="text-sm font-semibold">{activeThread.subject}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {activeThread.provider} · Primary Contact: {activeThread.contact} · Ref <span className="font-mono text-primary">{activeThread.linkedRef}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusPill status={activeThread.status} />
                        <Button size="xs" variant="outline" className="gap-1" onClick={() => navigate('/dashboard/meeting-schedule')}>
                          <Calendar className="size-3" /> Call
                        </Button>
                      </div>
                    </div>

                    <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
                      {activeThread.messages.map(m => (
                        <div
                          key={m.id}
                          className={`rounded-xl border p-3 text-xs ${
                            m.org === 'Partner'
                              ? 'ml-8 border-primary/25 bg-primary/[0.06]'
                              : 'mr-8 border-border/60 bg-background/70'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-muted-foreground">
                            <span className="font-semibold text-foreground">{m.sender} ({m.org})</span>
                            <div className="flex items-center gap-1.5">
                              <StatusPill status={m.tag} tone="info" />
                              <span>{m.at}</span>
                            </div>
                          </div>
                          <p className="mt-1.5 leading-relaxed">{m.body}</p>
                          {m.attachment && (
                            <p className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-border/60 bg-background/70 px-2 py-0.5 font-mono text-[10.5px] text-primary">
                              <Paperclip className="size-3" /> {m.attachment}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 border-t border-border/60 pt-3">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Select value={draftTag} onValueChange={v => setDraftTag(v as MsgTag)}>
                          <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="General">General</SelectItem>
                            <SelectItem value="Settlement Update">Settlement Update</SelectItem>
                            <SelectItem value="Mandate Query">Mandate Query</SelectItem>
                            <SelectItem value="Escalation">Escalation</SelectItem>
                            <SelectItem value="Audit Request">Audit Request</SelectItem>
                          </SelectContent>
                        </Select>
                        <Input className="h-8 text-xs" placeholder="Attachment ref (optional, e.g. receipt.pdf)" value={draftAttachment} onChange={e => setDraftAttachment(e.target.value)} />
                      </div>
                      <div className="flex gap-2">
                        <Textarea rows={2} className="text-xs" placeholder={`Reply to ${activeThread.provider}...`} value={draft} onChange={e => setDraft(e.target.value)} />
                        <Button size="sm" className="h-auto gap-1.5 px-4" onClick={handleSend}>
                          <Send className="size-3.5" /> Send
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </Card>
            </div>
          )}

          {tab === 'remittances' && (
            <PanelCard
              icon={Landmark}
              title="Capital Provider Remittance Notices"
              description="Cross-linked notices from Financial Operations remittance batches"
              action={
                <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs" onClick={() => navigate('/accounts-settlements')}>
                  Open Remittance Desk <ExternalLink className="size-3.5" />
                </Button>
              }
            >
              <div className="space-y-2.5">
                {remittances.map(r => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                    <div>
                      <p className="font-semibold">{r.id} · {r.provider} ({r.batch})</p>
                      <p className="text-[11px] text-muted-foreground">Amount: {r.amount} · Ref {r.ref}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusPill status={r.status} />
                      {r.status !== 'Settled' && (
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => {
                            setRemittances(prev => prev.map(x => (x.id === r.id ? { ...x, status: 'Settled' } : x)));
                            flash(`Remittance notice ${r.id} acknowledged.`);
                          }}
                        >
                          Acknowledge
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </PanelCard>
          )}

          {tab === 'escalations' && (
            <PanelCard icon={AlertTriangle} title="Escalations & Clarification Requests" description="High-priority items awaiting partner or funding-desk sign-off">
              <div className="space-y-2.5 text-xs">
                {[
                  { id: 'CLR-44', title: 'Buyback buffer reconciliation variance ($18,500)', provider: 'Meridian Trade Capital', ref: 'FAC-882', status: 'Pending Response' },
                  { id: 'CLR-41', title: 'Q1 mandate commission tier addendum', provider: 'Savannah Liquidity Pool', ref: 'MND-TZ-015', status: 'In Review' },
                ].map(item => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5">
                    <div>
                      <p className="font-semibold">{item.id} — {item.title}</p>
                      <p className="text-[11px] text-muted-foreground">{item.provider} · Ref {item.ref}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusPill status={item.status} tone="warning" />
                      <Button size="xs" variant="outline" onClick={() => setTab('threads')}>Reply in Thread</Button>
                      <Button size="xs" variant="outline" onClick={() => navigate('/dashboard/meeting-schedule')}>Schedule Call</Button>
                    </div>
                  </div>
                ))}
              </div>
            </PanelCard>
          )}

          {tab === 'providers' && (
            <div className="grid gap-4 md:grid-cols-2">
              {PROVIDERS.map(p => (
                <Card key={p.name} className="glass-card flex flex-col gap-3 rounded-2xl border border-border/70 p-5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">{p.name}</h3>
                      <p className="text-[11px] text-muted-foreground">{p.contact} · {p.email}</p>
                    </div>
                    <StatusPill status={p.sla} tone="success" />
                  </div>
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/60 bg-background/60 p-3">
                    <div>
                      <p className="text-[10px] text-muted-foreground">Active Exposure</p>
                      <p className="font-semibold tabular-nums">{p.activeExposure}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">Time Zone</p>
                      <p className="font-semibold">{p.tz}</p>
                    </div>
                  </div>
                  <p className="font-mono text-[10.5px] text-primary">Mandates / Facilities: {p.mandates}</p>
                  <div className="mt-auto flex gap-2">
                    <Button size="xs" variant="outline" onClick={() => { setNtProvider(p.name); setNewOpen(true); }}>Message</Button>
                    <Button size="xs" variant="outline" onClick={() => navigate('/dashboard/meeting-schedule')}>Schedule Meeting</Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* New Thread Dialog */}
      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">New Capital Provider Thread</DialogTitle>
            <DialogDescription className="text-xs">All communications are encrypted and linked to an auditable reference.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5">
              <Label className="text-xs">Capital Provider</Label>
              <Select value={ntProvider} onValueChange={setNtProvider}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PROVIDERS.map(p => <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label className="text-xs">Linked Mandate / Ref</Label><Input className="h-9 text-xs" value={ntRef} onChange={e => setNtRef(e.target.value)} /></div>
              <div className="space-y-1.5">
                <Label className="text-xs">Priority</Label>
                <Select value={ntPriority} onValueChange={v => setNtPriority(v as 'High' | 'Normal')}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Normal">Normal</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Subject</Label><Input className="h-9 text-xs" value={ntSubject} onChange={e => setNtSubject(e.target.value)} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Opening Message</Label><Textarea rows={3} className="text-xs" value={ntBody} onChange={e => setNtBody(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setNewOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleCreateThread}>Start Thread</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
