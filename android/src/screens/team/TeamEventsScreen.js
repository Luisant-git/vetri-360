import TeamActivityQueue from './TeamActivityQueue';

export default function TeamEventsScreen({ items, onUpdateStatus }) {
  return (
    <TeamActivityQueue
      eyebrow="EVENTS & INTERNSHIPS"
      title="Events & workshops"
      subtitle="Review and approve student event and hackathon registrations."
      iconName="pulse-outline"
      items={items}
      placeholder="Search student or event..."
      emptyText="No event registrations match your filter."
      onUpdateStatus={onUpdateStatus}
    />
  );
}
