import { useState } from 'react';

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState('Mumbai Hub');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [submittedMessage, setSubmittedMessage] = useState('');

  const numericWeight = parseFloat(weightKg);
  const standardCharge = numericWeight > 0 ? 50 + 20 * numericWeight : 0;
  const estimatedCharge = Math.round(
    serviceType === 'express' ? standardCharge * 1.5 : standardCharge
  );

  function handleSubmit(event) {
    event.preventDefault();
    setSubmittedMessage(
      `Demo parcel booked from ${originHub} to ${destinationCity} (${weightKg} kg, ${serviceType}) - Estimated Charge: Rs. ${estimatedCharge}`
    );
  }

  return (
    <div className="page-container">
      <div className="form-card">
        <h2>Book Parcel</h2>

        {submittedMessage && <p className="success-message">{submittedMessage}</p>}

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

          <button type="submit" className="btn btn-primary">
            Book Parcel
          </button>
        </form>
      </div>
    </div>
  );
}
