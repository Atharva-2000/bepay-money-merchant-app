import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  ArrowRight,
  BarChart3,
} from 'lucide-react';
import { getDashboardSummary } from '../../api/client';
import { DashboardSummary, Transaction } from '../../types';
import { Card, Badge, LoadingState, ErrorState, Button } from '../ui';
import { formatDistanceToNow } from 'date-fns';

const NetworkColors: Record<string, string> = {
  polygon: 'text-purple-400',
  ethereum: 'text-blue-400',
  base: 'text-sky-400',
};
// Mini Bar Chart
const MiniBarChart: React.FC<{ data: { month: string; amount: number }[] }> = ({ data }) => {
  const max = Math.max(...data.map((d) => d.amount));
  return (
    <div className="flex items-end gap-1.5 h-20">
      {data.map((d) => {
        const height = max > 0 ? (d.amount / max) * 100 : 0;
        return (
          <div key={d.month} className="flex flex-col items-center gap-1 flex-1">
            <div
              className="w-full rounded-sm bg-[var(--accent)] opacity-70 hover:opacity-100 transition-opacity"
              style={{ height: `${height}%`, minHeight: d.amount > 0 ? '4px' : '0' }}
              title={`${d.month}: $${d.amount.toLocaleString()}`}
            />
            <span className="text-xs text-[var(--text-muted)]">{d.month}</span>
          </div>
        );
      })}
    </div>
  );
};

// Metric Card
interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon, color, subtitle }) => (
  <Card>
    <div className="flex items-start justify-between mb-3">
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center"
        style={{ background: color }}
      >
        {icon}
      </div>
    </div>
    <p className="text-sm text-[var(--text-primary)] font-semibold mb-1.5 uppercase tracking-wider">{title}</p>
    <p className="text-2xl font-bold text-[var(--text-primary)]">
      {value}
    </p>
    {subtitle && <p className="text-xs font-medium text-[var(--text-primary)] mt-2">{subtitle}</p>}
  </Card>
);

// Transaction Row
const TxRow: React.FC<{ tx: Transaction; index: number; onClick: () => void }> = ({ tx, index, onClick }) => (
  <tr
    className={`hover:bg-[#e6e6e638] ${index % 2 === 0 ? 'bg-transparent' : 'bg-[#E6E6E666]'} cursor-pointer transition-colors`}
    onClick={onClick}
  >
    <td className="py-2.5 px-2">
      <p className="text-sm font-medium text-[var(--text-primary)]">{tx.paymentLinkTitle}</p>
      <p className="text-xs text-[var(--text-muted)]">{tx.id}</p>
    </td>
    <td className="py-2.5 px-2">
      <span className="text-sm font-medium text-[var(--text-primary)]">
        {tx.amount} {tx.token}
      </span>
    </td>
    <td className="py-2.5 px-2">
      <span className={`text-sm font-medium capitalize ${NetworkColors[tx.network] ?? ''}`}>
        {tx.network}
      </span>
    </td>
    <td className="py-2.5 px-2">
      <Badge status={tx.status} />
    </td>
    <td className="py-2.5 px-2">
      <span className="text-sm font-medium text-[var(--text-primary)]">
        {formatDistanceToNow(new Date(tx.createdAt), { addSuffix: true })}
      </span>
    </td>
  </tr>
);


const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  const load = async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      const d = await getDashboardSummary();
      setData(d);
    } catch {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingState message="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={() => load()} />;
  if (!data) return null;

  return (
    <div className="p-4 md:p-6 max-w-[1650px] mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-5 md:gap-3 md:flex-row items-center justify-between mb-6">
        <div>
          <p className="text-[22px] text-black font-semibold">Welcome back, Arshi</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => load()}
            loading={refreshing}
            icon={<RefreshCw className="w-4 h-4" />}
          >
            <span className="text-sm">
              Refresh
            </span>
          </Button>
          <Button
            size="sm"
            className="py-2"
            onClick={() => navigate('/payment-links/new')}
            
          >
            <span className="text-sm">
              + Create Payment Link
            </span>
          </Button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <MetricCard
          title="Total Received"
          value={`$${parseFloat(data.totalReceived).toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          icon={<TrendingUp className="w-4 h-4 text-white" />}
          color="#333232"
          subtitle="All confirmed payments"
        />
        <MetricCard
          title="Successful"
          value={data.successfulPayments}
          icon={<CheckCircle className="w-4 h-4 text-white" />}
          color="#22c55e"
          subtitle="Confirmed transactions"
        />
        <MetricCard
          title="Pending"
          value={data.pendingPayments}
          icon={<Clock className="w-4 h-4 text-white" />}
          color="#f59e0b"
          subtitle="Awaiting payment"
        />
        <MetricCard
          title="Failed / Expired"
          value={data.failedOrExpiredPayments}
          icon={<XCircle className="w-4 h-4 text-white" />}
          color="#ef4444"
          subtitle="Unsuccessful transactions"
        />
      </div>

      {/* Main content grid */}
      <div className="w-full">
        {/* Recent Transactions */}
        
          <div className="flex items-center justify-between px-4 py-3  mb-3">
            <p className="text-base font-semibold text-[var(--text-primary)]">
              Recent Transactions
            </p>
            <button
              className="text-sm text-[var(--text-primary)] font-medium hover:underline flex items-center gap-1 cursor-pointer"
              onClick={() => navigate('/payments')}
            >
              See all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {data.recentTransactions.length === 0 ? (
            <div className="p-8 text-center text-[var(--text-muted)] text-sm">
              No transactions yet
            </div>
          ) : (
            <div className="overflow-x-auto border border-[var(--border)] rounded-2xl p-5">
              <table className="w-full">
                <thead className="">
                  <tr>
                    <th className="text-left px-2 pb-5 text-sm text-[#A9A9A9] font-medium capitalize border-b border-[#E3E3E3]">
                      Description
                    </th>
                    <th className="text-left px-2 pb-5 text-sm text-[#A9A9A9] font-medium capitalize border-b border-[#E3E3E3]">
                      Amount
                    </th>
                    <th className="text-left px-2 pb-5 text-sm text-[#A9A9A9] font-medium capitalize border-b border-[#E3E3E3]">
                      Network
                    </th>
                    <th className="text-left px-2 pb-5 text-sm text-[#A9A9A9] font-medium capitalize border-b border-[#E3E3E3]">
                      Status
                    </th>
                    <th className="text-left px-2 pb-5 text-sm text-[#A9A9A9] font-medium capitalize border-b border-[#E3E3E3]">
                      Time
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentTransactions.map((tx, index) => (
                    <TxRow
                      key={tx.id}
                      tx={tx}
                      index={index}
                      onClick={() => navigate(`/payments/${tx.id}`)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </div>
  );
};

// import History here to avoid issues
function History(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 3v5h5" />
      <path d="M3.05 13A9 9 0 1 0 6 5.3L3 8" />
      <path d="M12 7v5l4 2" />
    </svg>
  );
}

export default Dashboard;
