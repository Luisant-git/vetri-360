/**
 * Displays explicit availability status so "Not Available" and
 * "Not Applicable" are never conflated or rendered as zero.
 */
export default function AvailabilityBadge({ status = 'Not Available', value = '' }) {
  if (status === 'Available' && value) {
    return (
      <span className="font-bold text-brand-900">
        {value}
      </span>
    );
  }
  if (status === 'Not Applicable') {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
        Not Applicable (N/A)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
      Not Available
    </span>
  );
}

export function formatDistance(distanceKm, isApproximate) {
  if (distanceKm === '' || distanceKm === null || distanceKm === undefined) {
    return 'Not Available';
  }
  const num = String(distanceKm).trim();
  if (!num) return 'Not Available';
  return `${isApproximate ? '~' : ''}${num} km`;
}
