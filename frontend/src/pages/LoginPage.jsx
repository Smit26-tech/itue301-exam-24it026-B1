import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const result = login(email, password);
    if (!result.success) {
      setError(result.message);
      return;
    }

    if (result.role === 'agent') {
      navigate('/agent');
    } else {
      navigate('/my-parcels');
    }
  }

  return (
    <div className="page-container">
      <div className="form-card">
        <h2>Login to SwiftParcel</h2>

        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Login
          </button>
        </form>

        <div className="demo-info">
          <p>
            <strong>Demo Customer:</strong> customer@swiftparcel.com / password123
          </p>
          <p>
            <strong>Demo Agent:</strong> agent@swiftparcel.com / password123
          </p>
        </div>
      </div>
    </div>
  );
}
