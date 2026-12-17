import TeamActivityQueue from './TeamActivityQueue';

export default function TeamMentorshipScreen({ items, onUpdateStatus }) {
  return (
    <TeamActivityQueue
      eyebrow="CAREER MENTORSHIP PROGRAM"
      title="Mentorship batches"
      subtitle="View and approve students registered for Career mentorship program batches."
      iconName="school-outline"
      items={items}
      placeholder="Search student or batch..."
      emptyText="No mentorship registrations match your filter."
      onUpdateStatus={onUpdateStatus}
    />
  );
}
