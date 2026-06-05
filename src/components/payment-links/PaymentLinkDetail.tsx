import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, QrCode, ExternalLink, CheckCircle, Clock, XCircle } from 'lucide-react';
import { getPaymentLinkById } from '../../api/client';
import { PaymentLink } from '../../types';
import { Badge, Button, LoadingState, ErrorState, Card, CopyButton } from '../ui';
import { format, isPast } from 'date-fns';
import { QRCodeCanvas as QRCode } from "qrcode.react";

const DetailRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex items-start justify-between gap-4 py-3 border-b border-[var(--border-subtle)] last:border-b-0">
    <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider flex-shrink-0 pt-0.5">
      {label}
    </span>
    <div className="text-sm font-medium text-[var(--text-primary)] text-right">{value}</div>
  </div>
);

const StatusBanner: React.FC<{ status: PaymentLink['status']; expiresAt: string }> = ({
  status,
  expiresAt,
}) => {
  if (status === 'paid') {
    return (
      <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/25 rounded-xl mb-4">
        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold text-green-500">Payment Received</p>
          <p className="text-xs font-medium text-green-500/70">This payment link has been paid successfully.</p>
        </div>
      </div>
    );
  }
  if (status === 'expired') {
    return (
      <div className="flex items-center gap-3 p-4 bg-gray-500/10 border border-gray-500/25 rounded-xl mb-4">
        <XCircle className="w-5 h-5 text-gray-500 flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold text-gray-500">Payment Link Expired</p>
          <p className="text-xs font-medium text-gray-500/70">
            Expired on {format(new Date(expiresAt), 'MMM d, yyyy HH:mm')}.
          </p>
        </div>
      </div>
    );
  }
  // active
  if (isPast(new Date(expiresAt))) {
    return (
      <div className="flex items-center gap-3 p-4 bg-yellow-500/10 border border-yellow-500/25 rounded-xl mb-4">
        <Clock className="w-5 h-5 text-yellow-400 flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold text-yellow-400">Awaiting Payment</p>
          <p className="text-xs font-medium text-yellow-400/70">This link is active and waiting for payment.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3 p-4 bg-blue-500/10 border border-blue-500/25 rounded-xl mb-4">
      <Clock className="w-5 h-5 text-blue-400 flex-shrink-0" />
      <div>
        <p className="text-sm font-semibold text-blue-400">Active — Awaiting Payment</p>
        <p className="text-xs font-medium text-blue-400/70">
          Expires {format(new Date(expiresAt), 'MMM d, yyyy HH:mm')}.
        </p>
      </div>
    </div>
  );
};

const PaymentLinkDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [link, setLink] = useState<PaymentLink | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await getPaymentLinkById(id);
        if (!data) setError('Payment link not found.');
        else setLink(data);
      } catch {
        setError('Failed to load payment link.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <LoadingState message="Loading payment link..." />;
  if (error || !link) return <ErrorState message={error ?? 'Not found.'} />;

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/payment-links')}
        className="flex items-center gap-2 text-sm font-medium cursor-pointer text-[var(--text-muted)] mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Payment Links
      </button>

      {/* Status banner */}
      <StatusBanner status={link.status} expiresAt={link.expiresAt} />

      {/* Header card */}
      <Card className="mb-4">
        <div className="flex items-start justify-between mb-4 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Syne, sans-serif' }}>
              {link.title}
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{link.id}</p>
          </div>
          <Badge status={link.status} />
        </div>

        {/* Amount */}
        <div className="text-center py-4 mb-4 bg-neutral-300 rounded-xl">
          <p className="text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Syne, sans-serif' }}>
            {link.amount}{' '}
            <span className="text-[var(--text-secondary)] text-2xl">{link.token}</span>
          </p>
          <p className="text-sm font-medium text-[var(--text-muted)] capitalize mt-1">on {link.network}</p>
        </div>

        {/* Payment URL */}
        <div className="bg-slate-200 border border-[var(--border)] rounded-lg p-3 flex items-center gap-2 mb-3">
          <p className="text-xs font-mono text-neutral-800 flex-1 truncate">
            {link.paymentUrl}
          </p>
          <CopyButton text={link.paymentUrl} label="Copy URL" />
        </div>

        {/* QR Toggle */}
        <button
          onClick={() => setShowQR(!showQR)}
          className="flex font-medium items-center gap-2 text-xs text-[var(--accent)] hover:underline"
        >
          <QrCode className="w-3.5 h-3.5" />
          {showQR ? 'Hide' : 'Show'} QR Code
        </button>

        {showQR && (
          <div className="flex justify-center mt-4 p-4 bg-white rounded-xl">
            <QRCode value={link.paymentUrl} size={180} />
          </div>
        )}
      </Card>

      {/* Details */}
      <Card className="mb-4">
        <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-2">Link Details</h2>
        <DetailRow label="Title" value={link.title} />
        {link.description && <DetailRow label="Description" value={link.description} />}
        <DetailRow label="Amount" value={`${link.amount} ${link.token}`} />
        <DetailRow label="Network" value={<span className="capitalize">{link.network}</span>} />
        <DetailRow label="Status" value={<Badge status={link.status} />} />
        <DetailRow label="Created" value={format(new Date(link.createdAt), 'MMM d, yyyy HH:mm')} />
        <DetailRow label="Expires" value={format(new Date(link.expiresAt), 'MMM d, yyyy HH:mm')} />
        {link.externalReference && (
          <DetailRow label="External Ref" value={link.externalReference} />
        )}
      </Card>

      {/* Associated transaction */}
      {link.transaction && (
        <Card>
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
            Associated Transaction
          </h2>
          <div
            className="flex items-center justify-between p-3 bg-[var(--bg-primary)] rounded-lg border border-[var(--border-subtle)] cursor-pointer hover:border-[var(--accent)]/40 transition-colors"
            onClick={() => navigate(`/payments/${link.transaction!.id}`)}
          >
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {link.transaction.id}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {link.transaction.paidAt
                  ? format(new Date(link.transaction.paidAt), 'MMM d, yyyy HH:mm')
                  : '—'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {link.transaction.amount} {link.transaction.token}
              </span>
              <Badge status={link.transaction.status} />
            </div>
          </div>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-4">
        {link.status === 'active' && (
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/payment-links/new')}
          >
            Create Similar
          </Button>
        )}
        <Button
          variant="ghost"
          size="md"
          className="underline"
          onClick={() => navigate('/payment-links')}
        >
          Back to Links
        </Button>
      </div>
    </div>
  );
};

export default PaymentLinkDetail;
