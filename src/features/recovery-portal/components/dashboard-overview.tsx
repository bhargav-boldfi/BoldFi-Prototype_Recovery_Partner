import type { RoleId } from '../governance';
import { CapitalProviderCommsView } from './dashboard-tools/capital-provider-comms';
import { MeetingScheduleView } from './dashboard-tools/meeting-schedule';
import { DovWorkspace } from './dov/dov-workspace';

export function DashboardOverview({
  sectionId,
  navigate,
  activeRole,
}: {
  sectionId?: string;
  navigate: (path: string) => void;
  activeRole: RoleId;
}) {
  if (sectionId === 'meeting-schedule') {
    return <MeetingScheduleView navigate={navigate} />;
  }
  if (sectionId === 'capital-provider-communication') {
    return <CapitalProviderCommsView navigate={navigate} />;
  }
  return (
    <DovWorkspace
      sectionId={sectionId}
      navigate={navigate}
      activeRole={activeRole}
    />
  );
}
