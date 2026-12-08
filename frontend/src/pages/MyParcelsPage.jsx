import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

const DEMO_PARCELS = [
  {
    trackingId: 'SP-1001',
    destinationCity: 'Pune',
    weightKg: 2.5,
    serviceType: 'standard',
    status: 'booked',
    charge: 100,
  },
  {
    trackingId: 'SP-1002',
    destinationCity: 'Bengaluru',
    weightKg: 4,
    serviceType: 'express',
    status: 'in-transit',
    charge: 195,
  },
  {
    trackingId: 'SP-1003',
    destinationCity: 'Jaipur',
    weightKg: 1.5,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: 120,
  },
  {
    trackingId: 'SP-1004',
    destinationCity: 'Chennai',
    weightKg: 3,
    serviceType: 'standard',
    status: 'delivered',
    charge: 110,
  },
  {
    trackingId: 'SP-1005',
    destinationCity: 'Surat',
    weightKg: 1,
    serviceType: 'standard',
    status: 'cancelled',
    charge: 70,
  },
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(DEMO_PARCELS);

  function handleCancel(trackingId) {
    setParcels((prevParcels) =>
      prevParcels.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: 'cancelled' }
          : parcel
      )
    );
  }

  return (
    <div className="page-container">
      <h2>My Parcels</h2>
      <div className="parcel-list">
        {parcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
