import React from 'react';
import { Header } from '@admin/layouts/Header';
import { Sidebar } from '@admin/layouts/Sidebar';

export { Header, Sidebar };

export const SupervisorLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex">{children}</div>
);
