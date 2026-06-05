import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Download, RefreshCw, X } from 'lucide-react';
import {
  getTransactions,
  exportTransactionsCSV,
  GetTransactionsParams,
} from '../../api/client';
import { Transaction, TransactionStatus } from '../../types';
import {
  Badge,
  Button,
  Input,
  Select,
  LoadingState,
  ErrorState,
  EmptyState,
  Pagination,
  Card,
} from '../ui';
import { format } from 'date-fns';

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'Failed', label: 'Failed' },
  { value: 'Expired', label: 'Expired' },
];

const NetworkBadge: React.FC<{ network: string }> = ({ network }) => {
  const colors: Record<string, string> = {
    polygon: 'text-purple-400',
    ethereum: 'text-blue-400',
    base: 'text-sky-400',
  };
  return (
    <span className={`text-sm font-medium capitalize ${colors[network] ?? 'text-gray-400'}`}>
      {network}
    </span>
  );
};

const PaymentHistory: React.FC = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [exporting, setExporting] = useState(false);

  // Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | ''>('');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const limit = 10;

  const load = useCallback(
    async (params?: Partial<GetTransactionsParams>) => {
      try {
        setLoading(true);
        setError(null);
        const result = await getTransactions({
          search,
          status: statusFilter,
          page,
          limit,
          ...params,
        });
        setTransactions(result.data);
        setTotal(result.total);
        setTotalPages(result.totalPages);
      } catch {
        setError('Failed to load transactions.');
      } finally {
        setLoading(false);
      }
    },
    [search, statusFilter, page]
  );

  useEffect(() => {
    load();
  }, [load]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value as TransactionStatus | '');
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setPage(1);
  };

  const hasActiveFilters = search || statusFilter;

  const handleExport = async () => {
    try {
      setExporting(true);
      const csv = await exportTransactionsCSV({ search, status: statusFilter });
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bepay-transactions-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Export failed.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="p-4 md:p-10 mx-auto">
      <div className="flex flex-col gap-6 xl:gap-0 xl:flex-row items-center justify-between mb-8">
        <h1 className="text-[22px] font-bold text-[var(--text-primary)]" >
          Payments
        </h1>
        <div className="flex flex-col md:flex-row items-center gap-5 md:gap-2">
          <div className="hidden xl:inline-block">
            <Button
              variant="ghost"
              size="sm"
              icon={<RefreshCw className="size-4" />}
              onClick={() => load()}
            >
              <span className="hidden sm:inline text-sm">Refresh</span>
            </Button>
          </div>
          <Input
            placeholder="Search"
            value={search}
            onChange={handleSearch}
            className="bg-white"
            leftIcon={<Search className="w-3.5 h-3.5" />}
            rightIcon={
              search ? (
                <button onClick={() => { setSearch(''); setPage(1); }}>
                  <X className="w-3.5 h-3.5 hover:text-[var(--text-primary)]" />
                </button>
              ) : undefined
            }
          />
          <Button
            variant={"secondary"}
            size="md"
            icon={<div>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 8H12M2 4H14M6 12H10" stroke="#3A3A3A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>}
            onClick={() => setShowFilters(!showFilters)}
            className="sm:w-auto w-full py-2.5 bg-white text-[#3A4F5F]"
          >
            Filters
          </Button>
          {hasActiveFilters && (
            <Button variant="ghost" size="md" className='py-2.5' onClick={handleClearFilters}>
              Clear
            </Button>
          )}
          <Button
            variant="primary"
            size="md"
            loading={exporting}
            onClick={handleExport}
            className='py-2.5'
          >
            Export
          </Button>
        </div>
      </div>
      {/* Expanded filter panel */}
      {showFilters && (
        <div className="mt-3 mb-8 pt-3 ">
          <p className="text-xs text-[var(--text-muted)] mb-2">Active filters:</p>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.filter((s) => s.value).map((s) => (
              <button
                key={s.value}
                onClick={() => { setStatusFilter(s.value as TransactionStatus); setPage(1); }}
                className={`px-3 cursor-pointer py-1 rounded-full text-xs border transition-all ${
                  statusFilter === s.value
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--accent)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="p-0 overflow-hidden">
        {loading ? (
          <LoadingState message="Loading transactions..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => load()} />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={<Search className="w-10 h-10" />}
            title="No transactions found"
            description={
              hasActiveFilters
                ? 'Try adjusting your search or filter criteria.'
                : 'You have no transactions yet.'
            }
            action={
              hasActiveFilters ? (
                <Button variant="secondary" size="sm" onClick={handleClearFilters}>
                  Clear Filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto border border-[var(--border)] rounded-2xl p-5">
              <table className="w-full">
                <thead className="">
                  <tr>
                    {['Description', 'Amount', 'Network', 'Status', 'Reference', 'Date'].map((h) => (
                      <th
                        key={h}
                        className="text-left px-2 pb-5 text-sm text-[#A9A9A9] font-medium capitalize border-b border-[#E3E3E3]"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx, index) => (
                    <tr
                      key={tx.id}
                      className={`hover:bg-[#e6e6e638] ${index % 2 === 0 ? 'bg-transparent' : 'bg-[#E6E6E666]'} cursor-pointer transition-colors`}
                      onClick={() => navigate(`/payments/${tx.id}`)}
                    >
                      <td className="py-2.5 px-2">
                        <p className="text-sm font-medium text-[var(--text-primary)] whitespace-nowrap">
                          {tx.paymentLinkTitle}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">{tx.id}</p>
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {tx.amount}
                        </span>
                        <span className="text-xs text-[var(--text-muted)] ml-1">{tx.token}</span>
                      </td>
                      <td className="py-2.5 px-2">
                        <NetworkBadge network={tx.network} />
                      </td>
                      <td className="py-2.5 px-2">
                        <Badge status={tx.status} />
                      </td>
                      <td className="py-2.5 px-2">
                        <span className="text-xs text-[var(--text-muted)]">
                          {tx.externalReference ?? '—'}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="text-xs text-[var(--text-muted)]">
                          {format(new Date(tx.createdAt), 'MMM d, yyyy')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
                total={total}
                limit={limit}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentHistory;
