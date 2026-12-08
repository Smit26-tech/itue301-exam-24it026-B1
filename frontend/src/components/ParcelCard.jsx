const STATUS_LABELS = {
  booked: 'Booked',
  'in-transit': 'In Transit',
  'out-for-delivery': 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const isExpress = serviceType.toLowerCase() === 'express';

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <div className="parcel-title-group">
          <span className="parcel-tracking-id">{trackingId}</span>
          {isExpress && <span className="express-tag">EXPRESS</span>}
        </div>
        <span className={`status-badge status-${status}`}>
          {STATUS_LABELS[status] || status}
        </span>
      </div>

      <div className="parcel-card-body">
        <p>
          <strong>Destination City:</strong> {destinationCity}
        </p>
        <p>
          <strong>Weight:</strong> {weightKg} kg
        </p>
        <p>
          <strong>Service Type:</strong> {serviceType}
        </p>
        <p>
          <strong>Charge:</strong> Rs. {charge}
        </p>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-footer">
          <button
            type="button"
            className="btn btn-cancel"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
