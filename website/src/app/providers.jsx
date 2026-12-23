import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/app/auth';
import { AppProvider } from '@/app/AppContext';

// TanStack Query will cache server data once each feature is connected to the API.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, refetchOnWindowFocus: false, retry: 1 },
  },
});

export const Providers = ({ children }) => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <AppProvider>{children}</AppProvider>
    </AuthProvider>
  </QueryClientProvider>
);
