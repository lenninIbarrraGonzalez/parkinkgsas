'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Parqueadero } from '@/lib/types';
import { getParqueaderoById } from '@/lib/storage';
import { AuthContext } from './AuthContext';

interface TenantContextType {
  parqueadero: Parqueadero | null;
  refreshParqueadero: () => void;
}

export const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const authContext = useContext(AuthContext);
  const [parqueadero, setParqueadero] = useState<Parqueadero | null>(null);

  const refreshParqueadero = () => {
    if (authContext?.currentUser?.parqueaderoId) {
      const p = getParqueaderoById(authContext.currentUser.parqueaderoId);
      setParqueadero(p || null);
    } else {
      setParqueadero(null);
    }
  };

  useEffect(() => {
    refreshParqueadero();
  }, [authContext?.currentUser]);

  return (
    <TenantContext.Provider value={{ parqueadero, refreshParqueadero }}>
      {children}
    </TenantContext.Provider>
  );
}
