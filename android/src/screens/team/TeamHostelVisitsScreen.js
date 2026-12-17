import TeamActivityQueue from './TeamActivityQueue';

export default function TeamHostelVisitsScreen({ items, onUpdateStatus }) {
  return (
    <TeamActivityQueue
      eyebrow="CAMPUS LIFE"
      title="Hostel visits"
      subtitle="Review and approve student hostel & PG visit requests."
      iconName="business-outline"
      items={items}
      placeholder="Search student or hostel..."
      emptyText="No hostel visit requests match your filter."
      onUpdateStatus={onUpdateStatus}
    />
  );
}
