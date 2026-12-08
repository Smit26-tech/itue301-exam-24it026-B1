import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState('Mumbai Hub');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const numericWeight = parseFloat(weightKg);
  const standardCharge = numericWeight > 0 ? 50 + 20 * numericWeight : 0;
  const estimatedCharge = Math.round(
    serviceType === 'express' ? standardCharge * 1.5 : standardCharge
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setBookedTrackingId('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHub,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
          charge: estimatedCharge,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to book parcel.');
      }

      const data = await response.json();
      const trackingId =
        data.trackingId || data.parcel?.trackingId || data.data?.trackingId || '';

      setBookedTrackingId(trackingId);
    } catch (err) {
      setError(err.message || 'Failed to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <div className="form-card">
        <h2>Book Parcel</h2>

        {error && <p className="error-message">{error}</p>}
        {bookedTrackingId && (
          <p className="success-message">
            Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
          </p>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
            >
              <option value="Mumbai Hub">Mumbai Hub</option>
              <option value="Delhi Hub">Delhi Hub</option>
              <option value="Bengaluru Hub">Bengaluru Hub</option>
              <option value="Ahmedabad Hub">Ahmedabad Hub</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Pune"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              min="0.1"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </div>

          <div className="estimate-box">
            <strong>Estimated Charge:</strong> Rs. {estimatedCharge}
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? 'Booking...' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
}
