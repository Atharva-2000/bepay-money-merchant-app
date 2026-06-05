import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, RefreshCw, X, Link2 } from 'lucide-react';
import { getPaymentLinks } from '../../api/client';
import { PaymentLink, PaymentLinkStatus } from '../../types';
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
  { value: 'active', label: 'Active' },
  { value: 'paid', label: 'Paid' },
  { value: 'expired', label: 'Expired' },
];

const NetworkColors: Record<string, string> = {
  polygon: 'text-purple-400',
  ethereum: 'text-blue-400',
  base: 'text-sky-400',
};

const PaymentLinks: React.FC = () => {
  const navigate = useNavigate();
  const [links, setLinks] = useState<PaymentLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<PaymentLinkStatus | ''>('');
  const [page, setPage] = useState(1);
  const limit = 10;

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getPaymentLinks({ search, status: statusFilter, page, limit });
      setLinks(result.data);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch {
      setError('Failed to load payment links.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    load();
  }, [load]);

  const hasActiveFilters = search || statusFilter;

  const handleClear = () => {
    setSearch('');
    setStatusFilter('');
    setPage(1);
  };

  return (
    <div className="p-4 md:p-10 w-full mx-auto">
        <div className="flex flex-col gap-6 xl:gap-0 xl:flex-row items-center justify-between mb-8">
          <h1 className="text-[22px] font-bold text-[var(--text-primary)]" >
            Payment Links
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
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              leftIcon={<Search className="w-3.5 h-3.5" />}
              className="bg-white"
              rightIcon={
                search ? (
                  <button onClick={() => { setSearch(''); setPage(1); }}>
                    <X className="w-3.5 h-3.5 hover:text-[var(--text-primary)]" />
                  </button>
                ) : undefined
              }
            />
            <div className="sm:w-44">
              <Select
                options={STATUS_OPTIONS}
                value={statusFilter}
                className='py-2.5 bg-white'
                onChange={(e) => { setStatusFilter(e.target.value as PaymentLinkStatus | ''); setPage(1); }}
              />
            </div>
            {hasActiveFilters && (
              <Button variant="ghost" size="md" onClick={handleClear}>
                Clear
              </Button>
            )}
            <Button
              size="md"
              className='py-2.5'
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => navigate('/payment-links/new')}
            >
              Create Payment Link
            </Button>
          </div>
        </div>

      {/* Table */}
      <div className="p-0 overflow-hidden">
        {loading ? (
          <LoadingState message="Loading payment links..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : links.length === 0 ? (
          <EmptyState
            icon={<Link2 className="w-10 h-10" />}
            title="No payment links found"
            description={
              hasActiveFilters
                ? 'Try adjusting your filters.'
                : 'Create your first payment link to get started.'
            }
            action={
              !hasActiveFilters ? (
                <Button size="sm" onClick={() => navigate('/payment-links/new')}>
                  + Create Payment Link
                </Button>
              ) : (
                <Button variant="secondary" size="sm" onClick={handleClear}>
                  Clear Filters
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto border border-[var(--border)] rounded-2xl p-5">
              <table className="w-full">
                <thead className="">
                  <tr>
                    {['Title', 'Amount', 'Network', 'Status', 'Expiry', 'Created'].map((h) => (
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
                  {links.map((link, index) => (
                    <tr
                      key={link.id}
                      className={`hover:bg-[#e6e6e638] ${index % 2 === 0 ? 'bg-transparent' : 'bg-[#E6E6E666]'} cursor-pointer transition-colors`}
                      onClick={() => navigate(`/payment-links/${link.id}`)}
                    >
                      <td className="py-2.5 px-2">
                        <p className="text-sm font-medium text-[var(--text-primary)] whitespace-nowrap">
                          {link.title}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">{link.id}</p>
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {link.amount}
                        </span>
                        <span className="text-xs text-[var(--text-muted)] ml-1">{link.token}</span>
                      </td>
                      <td className="py-2.5 px-2">
                        <span className={`text-sm font-medium capitalize ${NetworkColors[link.network] ?? ''}`}>
                          {link.network}
                        </span>
                      </td>
                      <td className="py-2.5 px-2">
                        <Badge status={link.status} />
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="text-xs text-[var(--text-muted)]">
                          {format(new Date(link.expiresAt), 'MMM d, yyyy')}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="text-xs text-[var(--text-muted)]">
                          {format(new Date(link.createdAt), 'MMM d, yyyy')}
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

export default PaymentLinks;
