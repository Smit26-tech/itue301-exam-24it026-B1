import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isActive = true;

    async function fetchParcels() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to load parcels');
        }

        const data = await response.json();
        const parcelList = Array.isArray(data) ? data : data.parcels || data.data || [];

        if (isActive) {
          setParcels(parcelList);
        }
      } catch {
        if (isActive) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    fetchParcels();

    return () => {
      isActive = false;
    };
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    const targetParcel = parcels.find((parcel) => parcel.trackingId === trackingId);
    const parcelId = targetParcel?._id || targetParcel?.id || trackingId;

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/parcels/${parcelId}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to cancel parcel');
      }

      const data = await response.json();
      const updatedParcel = data.parcel || data.data || data;

      setParcels((prevParcels) =>
        prevParcels.map((parcel) => {
          const matches =
            (parcel._id && updatedParcel._id && parcel._id === updatedParcel._id) ||
            (parcel.id && updatedParcel.id && parcel.id === updatedParcel.id) ||
            parcel.trackingId === trackingId;

          return matches
            ? {
                ...parcel,
                ...updatedParcel,
                status: updatedParcel.status || 'cancelled',
              }
            : parcel;
        })
      );
    } catch {
      setError('Unable to cancel parcel. Please try again.');
    }
  }

  const filteredParcels =
    statusFilter === 'all'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>My Parcels</h2>
        <div className="filter-bar">
          <label htmlFor="statusFilter">Filter by Status:</label>
          <select
            id="statusFilter"
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="booked">Booked</option>
            <option value="in-transit">In Transit</option>
            <option value="out-for-delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading && <p className="loading-text">Loading your parcels...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && filteredParcels.length === 0 && (
        <p className="empty-text">No parcels found.</p>
      )}

      {!loading && filteredParcels.length > 0 && (
        <div className="parcel-list">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity || parcel.destinationHub?.city || ''}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType || parcel.parcelType || 'standard'}
              status={parcel.status}
              charge={parcel.charge ?? parcel.price ?? 0}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
