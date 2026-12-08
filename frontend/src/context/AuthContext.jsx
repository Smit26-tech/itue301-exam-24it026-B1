import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const DEMO_USERS = [
  {
    email: 'customer@swiftparcel.com',
    password: 'password123',
    name: 'Aarav Sharma',
    role: 'customer',
    token: 'demo-customer-token',
  },
  {
    email: 'agent@swiftparcel.com',
    password: 'password123',
    name: 'Riya Patel',
    role: 'agent',
    token: 'demo-agent-token',
  },
];

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  function login(email, password) {
    const matchedUser = DEMO_USERS.find(
      (user) =>
        user.email.toLowerCase() === email.trim().toLowerCase() &&
        user.password === password
    );

    if (!matchedUser) {
      return { success: false, message: 'Invalid email or password.' };
    }

    setCustomer({
      name: matchedUser.name,
      email: matchedUser.email,
    });
    setToken(matchedUser.token);
    setRole(matchedUser.role);

    return { success: true, role: matchedUser.role };
  }

  function logout() {
    setCustomer(null);
    setToken(null);
    setRole(null);
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
