import { useState } from 'react';
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  Plus,
  Search,
  Users,
  Video,
} from 'lucide-react';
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
import { downloadCsv } from '../group-h/group-h-data';

type TabId = 'schedule' | 'calendar' | 'minutes' | 'templates';
type MeetingType =
  | 'Capital Provider Sync'
  | 'Mandate Review'
  | 'Case Escalation'
  | 'Settlement Call'
  | 'Internal Standup';

interface ActionItem {
  id: string;
  text: string;
  owner: string;
  done: boolean;
}

interface MeetingRow {
  id: string;
  title: string;
  type: MeetingType;
  date: string;
  dayOfWeek: string;
  time: string;
  timezone: string;
  linkedRef: string;
  counterparty: string;
  attendees: { name: string; rsvp: 'Confirmed' | 'Pending' | 'Declined' }[];
  joinUrl: string;
  agenda: string;
  notes?: string;
  status: 'Confirmed' | 'Pending RSVP' | 'Completed' | 'Cancelled';
  actions: ActionItem[];
}

const TABS = [
  { id: 'schedule', label: 'Upcoming Schedule', icon: Calendar },
  { id: 'calendar', label: 'Week Calendar', icon: CalendarDays },
  { id: 'minutes', label: 'Past & Minutes', icon: FileText },
  { id: 'templates', label: 'Templates', icon: Clock },
] as const;

const WEEK_DAYS = [
  { key: 'Mon', label: 'Mon 28 Dec' },
  { key: 'Tue', label: 'Tue 29 Dec' },
  { key: 'Wed', label: 'Wed 30 Dec' },
  { key: 'Thu', label: 'Thu 31 Dec' },
  { key: 'Fri', label: 'Fri 01 Jan' },
] as const;

const INITIAL_MEETINGS: MeetingRow[] = [
  {
    id: 'MTG-201',
    title: 'Horizon Credit Fund — Weekly Recovery & Remittance Sync',
    type: 'Capital Provider Sync',
    date: '28 Dec 2026',
    dayOfWeek: 'Mon',
    time: '10:00 – 10:45',
    timezone: 'EAT (UTC+03:00)',
    linkedRef: 'MND-KE-041',
    counterparty: 'Horizon Credit Fund',
    attendees: [
      { name: 'S. Wanjiku', rsvp: 'Confirmed' },
      { name: 'R. Adebayo', rsvp: 'Confirmed' },
      { name: 'J. Osei (Horizon)', rsvp: 'Confirmed' },
    ],
    joinUrl: 'https://meet.boldfi.example/room/hcf-sync-201',
    agenda: '1. December verified proceeds summary\n2. Pending FX-locked remittance batch\n3. Escalated East Africa cases update',
    status: 'Confirmed',
    actions: [
      { id: 'A-1', text: 'Share final December proceeds export prior to call', owner: 'R. Adebayo', done: false },
    ],
  },
  {
    id: 'MTG-202',
    title: 'Meridian Trade Capital — Buyback Buffer Review',
    type: 'Settlement Call',
    date: '29 Dec 2026',
    dayOfWeek: 'Tue',
    time: '14:00 – 15:00',
    timezone: 'EAT (UTC+03:00)',
    linkedRef: 'FAC-882',
    counterparty: 'Meridian Trade Capital',
    attendees: [
      { name: 'T. Balogun', rsvp: 'Confirmed' },
      { name: 'A. Kamara', rsvp: 'Pending' },
      { name: 'N. Diallo (Meridian)', rsvp: 'Confirmed' },
    ],
    joinUrl: 'https://meet.boldfi.example/room/meridian-202',
    agenda: '1. Eligible buyback buffer claims\n2. Reconciliation of pending variance ($18,500)\n3. Q1 liquidity cadence',
    status: 'Pending RSVP',
    actions: [
      { id: 'A-2', text: 'Attach bank settlement trace for PAY-703', owner: 'R. Adebayo', done: false },
    ],
  },
  {
    id: 'MTG-203',
    title: 'Rift Valley Agro Legal Escalation Huddle',
    type: 'Case Escalation',
    date: '30 Dec 2026',
    dayOfWeek: 'Wed',
    time: '11:30 – 12:15',
    timezone: 'EAT (UTC+03:00)',
    linkedRef: 'RC-2026-0124',
    counterparty: 'Internal + External Counsel',
    attendees: [
      { name: 'L. Njoroge', rsvp: 'Confirmed' },
      { name: 'K. Mensah', rsvp: 'Confirmed' },
      { name: 'A. Kamara', rsvp: 'Confirmed' },
    ],
    joinUrl: 'https://meet.boldfi.example/room/legal-203',
    agenda: '1. SLA breach remediation\n2. Demand notice dispatch confirmation\n3. Fallback liquidation eligibility check',
    status: 'Confirmed',
    actions: [],
  },
  {
    id: 'MTG-204',
    title: 'Savannah Liquidity Pool — Mandate Expansion Review',
    type: 'Mandate Review',
    date: '31 Dec 2026',
    dayOfWeek: 'Thu',
    time: '15:00 – 15:45',
    timezone: 'EAT (UTC+03:00)',
    linkedRef: 'MND-TZ-015',
    counterparty: 'Savannah Liquidity Pool',
    attendees: [
      { name: 'S. Wanjiku', rsvp: 'Confirmed' },
      { name: 'D. Ochieng', rsvp: 'Pending' },
      { name: 'E. Banda (Savannah)', rsvp: 'Confirmed' },
    ],
    joinUrl: 'https://meet.boldfi.example/room/savannah-204',
    agenda: '1. Tanzania field coverage capacity\n2. Commission tier confirmation\n3. Q1 target KPI alignment',
    status: 'Pending RSVP',
    actions: [],
  },
  {
    id: 'MTG-196',
    title: 'Q4 Capital Provider Portfolio Steering Committee',
    type: 'Capital Provider Sync',
    date: '18 Dec 2026',
    dayOfWeek: 'Fri',
    time: '09:30 – 10:30',
    timezone: 'EAT (UTC+03:00)',
    linkedRef: 'MND-NG-019',
    counterparty: 'Horizon & Meridian Desks',
    attendees: [
      { name: 'S. Wanjiku', rsvp: 'Confirmed' },
      { name: 'T. Balogun', rsvp: 'Confirmed' },
      { name: 'J. Osei (Horizon)', rsvp: 'Confirmed' },
    ],
    joinUrl: 'https://meet.boldfi.example/room/q4-steer-196',
    agenda: 'Reviewed Q4 recovery rate attainment (28.2%), legal notice SLA trends, and settlement timelines.',
    notes: 'Capital providers approved Q1 focus on stalled >120 DPD cases via marketplace liquidation referrals. Next review scheduled 28 Dec.',
    status: 'Completed',
    actions: [
      { id: 'A-9', text: 'Send updated Nigeria licence renewal proof', owner: 'A. Kamara', done: true },
      { id: 'A-10', text: 'Confirm Stanbic USD payout bank verification status', owner: 'R. Adebayo', done: false },
    ],
  },
];

const TEMPLATES = [
  {
    title: 'Weekly Capital Provider Sync',
    type: 'Capital Provider Sync' as MeetingType,
    duration: '45 min',
    agenda: '1. Verified proceeds & collection trend\n2. Pending remittances & FX locks\n3. Escalated mandates & exceptions\n4. Next-week priorities',
  },
  {
    title: 'Mandate Allocation & Terms Review',
    type: 'Mandate Review' as MeetingType,
    duration: '45 min',
    agenda: '1. Jurisdiction & licensing readiness\n2. Commission & fee schedule confirmation\n3. SLA target alignment & reporting cadence',
  },
  {
    title: 'SLA Breach / Legal Escalation Huddle',
    type: 'Case Escalation' as MeetingType,
    duration: '30 min',
    agenda: '1. Case timeline & breach root cause\n2. Immediate remediation action & owner\n3. Decision on legal notice or liquidation referral',
  },
  {
    title: 'Settlement Variance Reconciliation Call',
    type: 'Settlement Call' as MeetingType,
    duration: '45 min',
    agenda: '1. Statement variance walkthrough\n2. Bank confirmation & receipt trace\n3. Sign-off timeline & adjustment documentation',
  },
];

export function MeetingScheduleView({
  navigate,
}: {
  navigate: (path: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('schedule');
  const [meetings, setMeetings] = useState(INITIAL_MEETINGS);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selected, setSelected] = useState<MeetingRow | null>(null);
  const [newActionText, setNewActionText] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  // Schedule modal
  const [modalOpen, setModalOpen] = useState(false);
  const [mTitle, setMTitle] = useState('');
  const [mType, setMType] = useState<MeetingType>('Capital Provider Sync');
  const [mCounterparty, setMCounterparty] = useState('Horizon Credit Fund');
  const [mRef, setMRef] = useState('MND-KE-041');
  const [mDay, setMDay] = useState('Mon');
  const [mDate, setMDate] = useState('28 Dec 2026');
  const [mTime, setMTime] = useState('16:00 – 16:45');
  const [mAgenda, setMAgenda] = useState('');

  // Reschedule state
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rDate, setRDate] = useState('');
  const [rTime, setRTime] = useState('');

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  const upcoming = meetings.filter(m => m.status !== 'Completed' && m.status !== 'Cancelled');
  const completed = meetings.filter(m => m.status === 'Completed');
  const openActions = meetings.flatMap(m => m.actions).filter(a => !a.done).length;

  const filteredUpcoming = upcoming.filter(m => {
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.counterparty.toLowerCase().includes(q) ||
      m.linkedRef.toLowerCase().includes(q);
    const matchT = typeFilter === 'All' || m.type === typeFilter;
    return matchQ && matchT;
  });

  const handleSchedule = () => {
    if (!mTitle.trim()) return;
    const id = `MTG-${205 + meetings.length}`;
    const created: MeetingRow = {
      id,
      title: mTitle.trim(),
      type: mType,
      date: mDate,
      dayOfWeek: mDay,
      time: mTime,
      timezone: 'EAT (UTC+03:00)',
      linkedRef: mRef.trim() || 'Tenant Wide',
      counterparty: mCounterparty.trim() || 'Capital Provider',
      attendees: [
        { name: 'S. Wanjiku', rsvp: 'Confirmed' },
        { name: mCounterparty.trim() || 'Participant', rsvp: 'Pending' },
      ],
      joinUrl: `https://meet.boldfi.example/room/${id.toLowerCase()}`,
      agenda: mAgenda.trim() || 'Operational coordination and action review.',
      status: 'Pending RSVP',
      actions: [],
    };
    setMeetings(prev => [created, ...prev]);
    setModalOpen(false);
    setMTitle('');
    setMAgenda('');
    flash(`Scheduled "${created.title}" (${created.date}, ${created.time}). Invitations sent.`);
  };

  const handleAddAction = () => {
    if (!selected || !newActionText.trim()) return;
    const item: ActionItem = {
      id: `A-${Date.now()}`,
      text: newActionText.trim(),
      owner: 'S. Wanjiku',
      done: false,
    };
    const updated = { ...selected, actions: [...selected.actions, item] };
    setMeetings(prev => prev.map(m => (m.id === updated.id ? updated : m)));
    setSelected(updated);
    setNewActionText('');
  };

  const handleToggleAction = (meetingId: string, actionId: string) => {
    setMeetings(prev =>
      prev.map(m =>
        m.id === meetingId
          ? { ...m, actions: m.actions.map(a => (a.id === actionId ? { ...a, done: !a.done } : a)) }
          : m,
      ),
    );
    if (selected?.id === meetingId) {
      setSelected({
        ...selected,
        actions: selected.actions.map(a => (a.id === actionId ? { ...a, done: !a.done } : a)),
      });
    }
  };

  const handleCancelMeeting = (id: string) => {
    setMeetings(prev => prev.map(m => (m.id === id ? { ...m, status: 'Cancelled' } : m)));
    setSelected(null);
    flash(`Meeting ${id} cancelled and participants notified.`);
  };

  const handleReschedule = () => {
    if (!selected || !rDate.trim() || !rTime.trim()) return;
    const updated: MeetingRow = { ...selected, date: rDate.trim(), time: rTime.trim() };
    setMeetings(prev => prev.map(m => (m.id === updated.id ? updated : m)));
    setSelected(updated);
    setRescheduleOpen(false);
    flash(`Meeting ${updated.id} rescheduled to ${updated.date} · ${updated.time}.`);
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Meeting Schedule"
        description="Coordinate capital provider syncs, mandate reviews, settlement reconciliation calls, and legal escalation huddles directly from your Recovery Partner dashboard."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 bg-background/70 text-xs"
              onClick={() => navigate('/dashboard/capital-provider-communication')}
            >
              Capital Provider Comms
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => setModalOpen(true)}>
              <Plus className="size-3.5" /> Schedule Meeting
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
                Dashboard workspace shortcut — meetings remain linked to active mandates, facilities, and recovery cases.
              </span>
              <StatusPill status="All Times EAT (UTC+03:00)" tone="info" />
            </div>
          )
        }
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <KpiTile icon={Calendar} label="Upcoming Meetings" value={upcoming.length} note="Next: Mon 28 Dec · 10:00" tone="info" />
          <KpiTile icon={Users} label="Capital Provider Syncs" value={upcoming.filter(m => m.type === 'Capital Provider Sync').length} note="Horizon · Meridian · Savannah" tone="success" />
          <KpiTile icon={Clock} label="Pending RSVPs" value={upcoming.filter(m => m.status === 'Pending RSVP').length} note="Awaiting participant reply" tone="warning" />
          <KpiTile icon={FileText} label="Open Action Items" value={openActions} note="Tracked from minutes" tone={openActions > 0 ? 'warning' : 'success'} />
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="dashboard-meetings-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'schedule' && (
            <PanelCard
              icon={Calendar}
              title="Upcoming Meetings"
              description="Click any meeting to inspect agenda, RSVPs, join link, minutes, and action items"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                    <Input className="h-8 w-44 pl-8 text-xs" placeholder="Search meetings..." value={search} onChange={e => setSearch(e.target.value)} />
                  </div>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="h-8 w-44 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Types</SelectItem>
                      <SelectItem value="Capital Provider Sync">Capital Provider Sync</SelectItem>
                      <SelectItem value="Mandate Review">Mandate Review</SelectItem>
                      <SelectItem value="Settlement Call">Settlement Call</SelectItem>
                      <SelectItem value="Case Escalation">Case Escalation</SelectItem>
                      <SelectItem value="Internal Standup">Internal Standup</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 text-xs"
                    onClick={() =>
                      downloadCsv(
                        'recovery-meeting-schedule.csv',
                        ['ID', 'Title', 'Type', 'Date', 'Time', 'Counterparty', 'Ref', 'Status'],
                        meetings.map(m => [m.id, m.title, m.type, m.date, m.time, m.counterparty, m.linkedRef, m.status]),
                      )
                    }
                  >
                    <Download className="size-3.5" /> CSV
                  </Button>
                </div>
              }
            >
              <div className="space-y-2.5">
                {filteredUpcoming.length === 0 ? (
                  <p className="rounded-xl border border-border/60 bg-background/60 p-6 text-center text-xs text-muted-foreground">
                    No upcoming meetings match your filters.
                  </p>
                ) : (
                  filteredUpcoming.map(m => (
                    <div
                      key={m.id}
                      onClick={() => setSelected(m)}
                      className="flex cursor-pointer flex-wrap items-start justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-4 text-xs transition-colors hover:border-primary/40"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-foreground">{m.title}</p>
                          <StatusPill status={m.type} tone="info" />
                          <StatusPill status={m.status} />
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {m.date} · {m.time} {m.timezone} · Counterparty: {m.counterparty}
                        </p>
                        <p className="font-mono text-[10.5px] text-primary">Ref: {m.linkedRef}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          size="xs"
                          variant="outline"
                          className="gap-1"
                          onClick={e => {
                            e.stopPropagation();
                            navigator.clipboard?.writeText(m.joinUrl);
                            flash(`Join link copied for ${m.id}.`);
                          }}
                        >
                          <Video className="size-3" /> Copy Link
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </PanelCard>
          )}

          {tab === 'calendar' && (
            <PanelCard icon={CalendarDays} title="This Week (28 Dec 2026 – 01 Jan 2027)" description="Weekly coordination grid across capital providers and recovery operations">
              <div className="grid gap-3 md:grid-cols-5">
                {WEEK_DAYS.map(day => {
                  const dayItems = upcoming.filter(m => m.dayOfWeek === day.key);
                  return (
                    <div key={day.key} className="rounded-xl border border-border/60 bg-background/55 p-3">
                      <p className="mb-2 border-b border-border/50 pb-1.5 text-xs font-semibold">{day.label}</p>
                      <div className="space-y-2">
                        {dayItems.length === 0 ? (
                          <p className="py-4 text-center text-[10.5px] text-muted-foreground">No calls</p>
                        ) : (
                          dayItems.map(item => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setSelected(item)}
                              className="w-full rounded-lg border border-primary/25 bg-primary/[0.06] p-2.5 text-left text-[11px] transition-colors hover:border-primary/50"
                            >
                              <p className="font-semibold text-foreground">{item.time}</p>
                              <p className="mt-0.5 line-clamp-2 text-muted-foreground">{item.title}</p>
                              <p className="mt-1 font-mono text-[10px] text-primary">{item.linkedRef}</p>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </PanelCard>
          )}

          {tab === 'minutes' && (
            <PanelCard icon={FileText} title="Past Meetings & Minutes" description="Recorded outcomes, decisions, and open follow-up actions">
              <div className="space-y-3">
                {completed.map(m => (
                  <Card key={m.id} className="glass-card rounded-xl border border-border/70 p-4 text-xs">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{m.title}</p>
                        <p className="text-[11px] text-muted-foreground">{m.date} · {m.time} · Ref {m.linkedRef}</p>
                      </div>
                      <StatusPill status="Completed" tone="success" />
                    </div>
                    {m.notes && <p className="mt-2.5 rounded-lg border border-border/50 bg-muted/40 p-3 text-[11px] leading-relaxed">{m.notes}</p>}
                    <div className="mt-3 space-y-1.5">
                      {m.actions.map(a => (
                        <label key={a.id} className="flex cursor-pointer items-center gap-2 text-[11px]">
                          <Checkbox checked={a.done} onCheckedChange={() => handleToggleAction(m.id, a.id)} />
                          <span className={a.done ? 'line-through text-muted-foreground' : ''}>{a.text}</span>
                          <span className="ml-auto text-muted-foreground">{a.owner}</span>
                        </label>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            </PanelCard>
          )}

          {tab === 'templates' && (
            <div className="grid gap-4 md:grid-cols-2">
              {TEMPLATES.map(t => (
                <Card key={t.title} className="glass-card flex flex-col gap-3 rounded-2xl border border-border/70 p-5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold">{t.title}</h3>
                    <StatusPill status={t.duration} tone="info" />
                  </div>
                  <pre className="whitespace-pre-wrap rounded-xl border border-border/60 bg-muted/40 p-3 font-sans text-[11px] leading-relaxed text-muted-foreground">
                    {t.agenda}
                  </pre>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-auto w-fit text-xs"
                    onClick={() => {
                      setMTitle(t.title);
                      setMType(t.type);
                      setMAgenda(t.agenda);
                      setModalOpen(true);
                    }}
                  >
                    Use Template
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Meeting Detail Sheet */}
      <Sheet open={!!selected} onOpenChange={open => !open && setSelected(null)}>
        <SheetContent className="w-full sm:max-w-lg">
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle className="text-base">{selected.title}</SheetTitle>
                <SheetDescription>{selected.date} · {selected.time} {selected.timezone}</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-4 text-xs">
                <div className="flex flex-wrap gap-2">
                  <StatusPill status={selected.status} />
                  <StatusPill status={selected.type} tone="info" />
                  <StatusPill status={`Ref: ${selected.linkedRef}`} tone="neutral" />
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-background/60 p-3">
                  <Video className="size-4 shrink-0 text-primary" />
                  <span className="truncate font-mono text-[11px]">{selected.joinUrl}</span>
                  <Button
                    size="xs"
                    variant="outline"
                    className="ml-auto shrink-0 gap-1"
                    onClick={() => {
                      navigator.clipboard?.writeText(selected.joinUrl);
                      flash('Meeting link copied.');
                    }}
                  >
                    <Copy className="size-3" /> Copy
                  </Button>
                </div>

                <div>
                  <p className="mb-1 font-semibold">Agenda</p>
                  <pre className="whitespace-pre-wrap rounded-xl border border-border/60 bg-muted/40 p-3 font-sans text-[11px] leading-relaxed">{selected.agenda}</pre>
                </div>

                <div>
                  <p className="mb-1.5 font-semibold">Attendees & RSVPs</p>
                  <div className="space-y-1.5">
                    {selected.attendees.map(a => (
                      <div key={a.name} className="flex items-center justify-between rounded-lg border border-border/60 bg-background/60 px-3 py-2">
                        <span>{a.name}</span>
                        <StatusPill status={a.rsvp} tone={a.rsvp === 'Confirmed' ? 'success' : 'warning'} />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 font-semibold">Follow-up Action Items</p>
                  <div className="space-y-1.5">
                    {selected.actions.map(a => (
                      <label key={a.id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-[11px]">
                        <Checkbox checked={a.done} onCheckedChange={() => handleToggleAction(selected.id, a.id)} />
                        <span className={a.done ? 'line-through text-muted-foreground' : ''}>{a.text}</span>
                      </label>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <Input className="h-8 text-xs" placeholder="Add follow-up item..." value={newActionText} onChange={e => setNewActionText(e.target.value)} />
                    <Button size="sm" variant="outline" className="h-8" onClick={handleAddAction}>Add</Button>
                  </div>
                </div>

                {selected.status !== 'Completed' && selected.status !== 'Cancelled' && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setRDate(selected.date);
                        setRTime(selected.time);
                        setRescheduleOpen(true);
                      }}
                    >
                      Reschedule
                    </Button>
                    <Button size="sm" variant="outline" className="text-destructive" onClick={() => handleCancelMeeting(selected.id)}>
                      Cancel Meeting
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Schedule Meeting Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Schedule Meeting</DialogTitle>
            <DialogDescription className="text-xs">Send calendar invites linked to an active mandate, facility, or recovery case.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Meeting Title</Label><Input className="h-9 text-xs" value={mTitle} onChange={e => setMTitle(e.target.value)} placeholder="e.g. Horizon Q1 Allocation Call" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Type</Label>
                <Select value={mType} onValueChange={v => setMType(v as MeetingType)}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Capital Provider Sync">Capital Provider Sync</SelectItem>
                    <SelectItem value="Mandate Review">Mandate Review</SelectItem>
                    <SelectItem value="Settlement Call">Settlement Call</SelectItem>
                    <SelectItem value="Case Escalation">Case Escalation</SelectItem>
                    <SelectItem value="Internal Standup">Internal Standup</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Linked Ref</Label><Input className="h-9 text-xs" value={mRef} onChange={e => setMRef(e.target.value)} /></div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Counterparty / Participants</Label><Input className="h-9 text-xs" value={mCounterparty} onChange={e => setMCounterparty(e.target.value)} /></div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Day</Label>
                <Select value={mDay} onValueChange={setMDay}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {WEEK_DAYS.map(d => <SelectItem key={d.key} value={d.key}>{d.key}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Date</Label><Input className="h-9 text-xs" value={mDate} onChange={e => setMDate(e.target.value)} /></div>
              <div className="space-y-1.5"><Label className="text-xs">Time</Label><Input className="h-9 text-xs" value={mTime} onChange={e => setMTime(e.target.value)} /></div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Agenda</Label><Textarea rows={3} className="text-xs" value={mAgenda} onChange={e => setMAgenda(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSchedule}>Send Invites</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reschedule Dialog */}
      <Dialog open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-base">Reschedule Meeting</DialogTitle>
            <DialogDescription className="text-xs">Participants receive an updated time automatically.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">New Date</Label><Input className="h-9 text-xs" value={rDate} onChange={e => setRDate(e.target.value)} /></div>
            <div className="space-y-1.5"><Label className="text-xs">New Time</Label><Input className="h-9 text-xs" value={rTime} onChange={e => setRTime(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setRescheduleOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleReschedule}>Update Time</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
