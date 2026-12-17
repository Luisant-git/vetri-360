import TeamActivityQueue from './TeamActivityQueue';

export default function TeamJobsScreen({ items, onUpdateStatus }) {
  return (
    <TeamActivityQueue
      eyebrow="INTERNSHIPS & JOBS"
      title="Job applications"
      subtitle="Review and approve student job and internship applications."
      iconName="briefcase-outline"
      items={items}
      placeholder="Search student or job role..."
      emptyText="No job applications match your filter."
      onUpdateStatus={onUpdateStatus}
    />
  );
}
