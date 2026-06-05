import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Copy } from 'lucide-react';
import { getTransactionById } from '../../api/client';
import { Transaction } from '../../types';
import { Badge, Button, LoadingState, ErrorState, Card, CopyButton } from '../ui';
import { format } from 'date-fns';

const DetailRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex items-start justify-between gap-4 py-3 border-b border-[var(--border-subtle)] last:border-b-0">
    <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider flex-shrink-0 pt-0.5">
      {label}
    </span>
    <span className="text-sm font-medium text-[var(--text-primary)] text-right">{value}</span>
  </div>
);

const TransactionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tx, setTx] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await getTransactionById(id);
        if (!data) {
          setError('Transaction not found.');
        } else {
          setTx(data);
        }
      } catch {
        setError('Failed to load transaction.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <LoadingState message="Loading transaction..." />;
  if (error || !tx) return <ErrorState message={error ?? 'Transaction not found.'} />;

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      {/* Back */}
      <button
        onClick={() => navigate('/payments')}
        className="flex items-center gap-2 text-sm font-medium cursor-pointer text-[var(--text-muted)] mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Payments
      </button>

      <Card>
        {/* Top summary */}
        <div className="flex items-start justify-between mb-5 pb-5 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)] mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
              {tx.paymentLinkTitle}
            </h1>
            <p className="text-xs font-medium text-[var(--text-muted)]">{tx.id}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Syne, sans-serif' }}>
              {tx.amount} <span className="text-[var(--text-secondary)]">{tx.token}</span>
            </p>
            <p className="text-xs font-medium text-[var(--text-muted)] capitalize mt-1">{tx.network}</p>
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center gap-3 mb-5 pb-5 border-b border-[var(--border-subtle)]">
          <Badge status={tx.status} />
          <span className="text-xs font-medium text-[var(--text-muted)]">
            {tx.status === 'Confirmed' && tx.paidAt
              ? `Confirmed on ${format(new Date(tx.paidAt), 'MMM d, yyyy HH:mm')}`
              : tx.status === 'Pending'
              ? 'Waiting for payment confirmation'
              : tx.status === 'Failed'
              ? 'Payment attempt failed'
              : 'Payment link expired'}
          </span>
        </div>

        {/* Detail rows */}
        <DetailRow label="Transaction ID" value={
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs">{tx.id}</span>
            <CopyButton text={tx.id} label="Copy" />
          </div>
        } />
        <DetailRow label="Payment Link" value={tx.paymentLinkTitle} />
        <DetailRow label="Network" value={<span className="capitalize">{tx.network}</span>} />
        <DetailRow label="Token" value={tx.token} />
        <DetailRow label="Amount" value={`${tx.amount} ${tx.token}`} />
        <DetailRow label="Created" value={format(new Date(tx.createdAt), 'MMM d, yyyy HH:mm:ss')} />
        {tx.paidAt && (
          <DetailRow label="Paid At" value={format(new Date(tx.paidAt), 'MMM d, yyyy HH:mm:ss')} />
        )}
        {tx.customerRef && <DetailRow label="Customer Ref" value={tx.customerRef} />}
        {tx.externalReference && (
          <DetailRow label="External Ref" value={tx.externalReference} />
        )}
        {tx.fromAddress && (
          <DetailRow
            label="From Address"
            value={
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs break-all">{tx.fromAddress}</span>
                <CopyButton text={tx.fromAddress} label="Copy" />
              </div>
            }
          />
        )}
        {tx.txHash && (
          <DetailRow
            label="Tx Hash"
            value={
              <div className="flex items-center gap-2 font-medium">
                <span className="font-mono text-xs truncate max-w-40">{tx.txHash}</span>
                <CopyButton text={tx.txHash} label="Copy" />
                <button
                  className="text-[var(--accent)] hover:underline text-xs flex items-center gap-1"
                  onClick={() =>
                    window.open(`https://polygonscan.com/tx/${tx.txHash}`, '_blank')
                  }
                >
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            }
          />
        )}
      </Card>

      {/* Actions */}
      <div className="flex gap-2 mt-4">
        <Button
          variant="primary"
          size="md"
          onClick={() => navigate(`/payment-links/${tx.paymentLinkId}`)}
        >
          View Payment Link
        </Button>
      </div>
    </div>
  );
};

export default TransactionDetail;
