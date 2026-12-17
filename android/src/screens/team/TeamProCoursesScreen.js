import TeamActivityQueue from './TeamActivityQueue';

export default function TeamProCoursesScreen({ items, onUpdateStatus }) {
  return (
    <TeamActivityQueue
      eyebrow="LEARN"
      title="Pro courses"
      subtitle="Review and approve student pro skill course enrolments."
      iconName="code-slash-outline"
      items={items}
      placeholder="Search student or course..."
      emptyText="No pro course enrolments match your filter."
      onUpdateStatus={onUpdateStatus}
    />
  );
}
