import React, { createContext, useContext, useEffect, useState } from 'react';

interface MockUser {
  uid: string;
}

interface AuthContextType {
  user: MockUser | null;
  loading: boolean;
  signIn: () => Promise<void>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signIn: async () => {},
  logOut: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<MockUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Generate or retrieve a consistent device ID
    let deviceId = localStorage.getItem('kakeibo_device_id');
    if (!deviceId) {
      deviceId = crypto.randomUUID();
      localStorage.setItem('kakeibo_device_id', deviceId);
    }
    
    // Simulate auth loading
    setTimeout(() => {
      setUser({ uid: deviceId });
      setLoading(false);
    }, 100);
  }, []);

  const signIn = async () => {};
  const logOut = async () => {};

  return (
    <AuthContext.Provider value={{ user, loading, signIn, logOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
