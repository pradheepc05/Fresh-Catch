import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, Key, Users, Eye, FileText, CheckCircle2 } from 'lucide-react';
import { SYSTEM_AUDIT_LOGS } from '@fresh-catch/shared/constants/mockData';
import { apiService } from '@fresh-catch/api-client/apiService';

export const SecurityView: React.FC = () => {
  const [logs, setLogs] = useState<any[]>(SYSTEM_AUDIT_LOGS);
  const [matrix, setMatrix] = useState<any[]>([]);

  useEffect(() => {
    apiService
      .getAuditLogs()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) setLogs(res);
      })
      .catch(() => {});
    apiService
      .getRbacMatrix()
      .then((res) => {
        if (Array.isArray(res.permissions)) setMatrix(res.permissions);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Role-Based Access Control (RBAC) & Security Audit Trail
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Enforce Manager and Supervisor permissions & inspect real-time system logs.
        </p>
      </div>

      {/* RBAC Matrix */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#E7180B]" /> Role Permission Matrix
        </h3>

        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/60 font-bold text-slate-500 dark:text-slate-400 uppercase border-b border-slate-100 dark:border-slate-700">
              <tr>
                <th className="p-3">Permission Module</th>
                <th className="p-3 text-center">Admin / Manager</th>
                <th className="p-3 text-center">Supervisor</th>
                <th className="p-3 text-center">Customer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {matrix.length > 0 ? (
                matrix.map((row) => (
                  <tr key={row.module}>
                    <td className="p-3 font-bold text-slate-900 dark:text-white">{row.module}</td>
                    <td className="p-3 text-center text-emerald-600 font-bold">{row.Manager}</td>
                    <td className="p-3 text-center text-amber-500 font-bold">{row.Supervisor}</td>
                    <td className="p-3 text-center text-slate-500 font-semibold">{row.User}</td>
                  </tr>
                ))
              ) : (
                <>
                  <tr>
                    <td className="p-3 font-bold text-slate-900 dark:text-white">Product & Price Editing</td>
                    <td className="p-3 text-center text-emerald-600 font-bold">Full Access</td>
                    <td className="p-3 text-center text-emerald-600 font-bold">View / Update Stock</td>
                    <td className="p-3 text-center text-slate-500 font-semibold">No Access</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-900 dark:text-white">Order Status & Invoice Generation</td>
                    <td className="p-3 text-center text-emerald-600 font-bold">Full Access</td>
                    <td className="p-3 text-center text-emerald-600 font-bold">Full Access</td>
                    <td className="p-3 text-center text-slate-500 font-semibold">Own Orders Only</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Audit Logs */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs overflow-x-auto">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#E7180B]" /> Real-Time Security Audit Logs
          </h3>
          <span className="text-xs text-slate-400 font-mono">JWT Session Encrypted</span>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900/60 font-bold text-slate-500 dark:text-slate-400 uppercase border-b border-slate-100 dark:border-slate-700">
            <tr>
              <th className="p-3">User Admin</th>
              <th className="p-3">Role</th>
              <th className="p-3">Action Executed</th>
              <th className="p-3">IP Address</th>
              <th className="p-3 text-right">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {logs.map(log => (
              <tr key={log.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/30 transition-colors">
                <td className="p-3 font-bold text-slate-900 dark:text-white">{log.user || log.admin || 'System'}</td>
                <td className="p-3 font-semibold text-[#E7180B]">{log.role || log.severity || 'INFO'}</td>
                <td className="p-3 font-medium text-slate-700 dark:text-slate-300">{log.details ? `${log.action} — ${log.details}` : log.action}</td>
                <td className="p-3 font-mono text-slate-400">{log.ipAddress || log.ip || '127.0.0.1'}</td>
                <td className="p-3 text-right font-mono text-slate-400">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
