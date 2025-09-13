"use client";

import { SWRConfig } from 'swr';
import { ReactNode } from 'react';

interface SWRProviderProps {
  children: ReactNode;
}

export function SWRProvider({ children }: SWRProviderProps) {
  return (
    <SWRConfig
      value={{
        refreshInterval: 30000, // Refresh data every 30 seconds
        revalidateOnFocus: true,
        revalidateOnReconnect: true,
        errorRetryCount: 3,
        errorRetryInterval: 5000,
        dedupingInterval: 2000,
        onError: (error) => {
          console.error('SWR Error:', error);
          // You can add toast notifications here
        },
      }}
    >
      {children}
    </SWRConfig>
  );
}