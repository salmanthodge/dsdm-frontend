import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, FileText, ShieldCheck, Activity } from 'lucide-react';
import { api } from '../lib/api';
import { formatDate, statusLabels, statusStyles } from '../lib/utils';

type Tab = 'overview' | 'users' | 'documents' | 'audit';

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>('overview');

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Admin</h1>
      <p className="text-sm text-slate-500">Operational visibility into the platform.</p>

      <div className="mt-5 flex gap-2 border-b border-slate-200">
        {(['overview', 'users', 'documents', 'audit'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium capitalize ${
              tab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'overview' && <Overview />}
        {tab === 'users' && <UsersTab />}
        {tab === 'documents' && <DocumentsTab />}
        {tab === 'audit' && <AuditTab />}
      </div>
    </div>
  );
}

function Overview() {
  const { data } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => (await api.get('/admin/stats')).data.stats,
  });
  const cards = [
    { label: 'Users', value: data?.users, icon: Users },
    { label: 'Documents', value: data?.documents, icon: FileText },
    { label: 'Signed', value: data?.signed, icon: ShieldCheck },
    { label: 'Audit events', value: data?.auditEvents, icon: Activity },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="card p-5">
          <c.icon className="text-brand-600" />
          <p className="mt-2 text-3xl font-bold text-slate-900">{c.value ?? '—'}</p>
          <p className="text-sm text-slate-500">{c.label}</p>
        </div>
      ))}
    </div>
  );
}

function UsersTab() {
  const { data } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => (await api.get('/admin/users')).data,
  });
  return (
    <Table head={['Name', 'Email', 'Role', 'Documents', 'Joined']}>
      {data?.items?.map((u: any) => (
        <tr key={u.id} className="border-t border-slate-100">
          <Td>{u.name}</Td>
          <Td>{u.email}</Td>
          <Td>
            <span className={`badge ${u.role === 'ADMIN' ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-600'}`}>{u.role}</span>
          </Td>
          <Td>{u._count?.documents ?? 0}</Td>
          <Td>{formatDate(u.createdAt)}</Td>
        </tr>
      ))}
    </Table>
  );
}

function DocumentsTab() {
  const { data } = useQuery({
    queryKey: ['admin-documents'],
    queryFn: async () => (await api.get('/admin/documents')).data.documents,
  });
  return (
    <Table head={['Title', 'Owner', 'Status', 'Verification', 'Created']}>
      {data?.map((d: any) => (
        <tr key={d.id} className="border-t border-slate-100">
          <Td>{d.title}</Td>
          <Td>{d.owner?.email}</Td>
          <Td>
            <span className={`badge ${statusStyles[d.status]}`}>{statusLabels[d.status]}</span>
          </Td>
          <Td className="font-mono text-xs">{d.verification?.verificationId || '—'}</Td>
          <Td>{formatDate(d.createdAt)}</Td>
        </tr>
      ))}
    </Table>
  );
}

function AuditTab() {
  const { data } = useQuery({
    queryKey: ['admin-audit'],
    queryFn: async () => (await api.get('/admin/audit')).data,
  });
  return (
    <Table head={['Action', 'User', 'Entity', 'IP', 'When']}>
      {data?.items?.map((a: any) => (
        <tr key={a.id} className="border-t border-slate-100">
          <Td><span className="font-mono text-xs">{a.action}</span></Td>
          <Td>{a.user?.email || '—'}</Td>
          <Td className="text-xs">{a.entityType ? `${a.entityType}` : '—'}</Td>
          <Td className="text-xs">{a.ipAddress || '—'}</Td>
          <Td>{formatDate(a.createdAt)}</Td>
        </tr>
      ))}
    </Table>
  );
}

function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
          <tr>{head.map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function Td({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 text-slate-700 ${className}`}>{children}</td>;
}
