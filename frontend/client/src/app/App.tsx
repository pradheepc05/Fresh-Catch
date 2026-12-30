import React from 'react';
import { AuthProvider } from '@client/hooks/AuthContext';
import { NotificationProvider } from '@client/hooks/NotificationContext';
import { CustomerProvider } from '@client/hooks/CustomerContext';
import { CustomerStorefrontLayout } from '@client/layouts/CustomerStorefrontLayout';

export const ClientApp: React.FC = () => {
  return (
    <AuthProvider scope="client" allowedRoles={['CUSTOMER']}>
      <NotificationProvider>
        <CustomerProvider>
          <CustomerStorefrontLayout />
        </CustomerProvider>
      </NotificationProvider>
    </AuthProvider>
  );
};

export default ClientApp;
