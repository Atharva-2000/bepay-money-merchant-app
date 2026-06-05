import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, CheckCircle, Copy, QrCode } from 'lucide-react';
import { createPaymentLink } from '../../api/client';
import { PaymentLink, Token, Network } from '../../types';
import { Button, Input, Select, Textarea, Card } from '../ui';
import { format, addDays } from 'date-fns';
import { QRCodeCanvas as QRCode } from "qrcode.react";

// ---- Validation Schema ----
const schema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(100, 'Title must be 100 characters or less'),
  amount: z
    .string()
    .min(1, 'Amount is required')
    .regex(/^\d+(\.\d{1,6})?$/, 'Enter a valid positive number'),
  token: z.enum(['USDC', 'USDT', 'ETH', 'MATIC'] as const),
  network: z.enum(['polygon', 'ethereum', 'base'] as const),
  description: z.string().max(500, 'Description must be 500 characters or less').optional(),
  expiresAt: z.string().min(1, 'Expiry date is required').refine((val) => {
    const d = new Date(val);
    return d > new Date();
  }, 'Expiry must be in the future'),
  externalReference: z
    .string()
    .max(100, 'Reference must be 100 characters or less')
    .optional(),
});

type FormValues = z.infer<typeof schema>;

// ---- Token + Network options ----
const TOKEN_OPTIONS = [
  { value: 'USDC', label: 'USDC — USD Coin' },
  { value: 'USDT', label: 'USDT — Tether' },
  { value: 'ETH', label: 'ETH — Ethereum' },
  { value: 'MATIC', label: 'MATIC — Polygon' },
];

const NETWORK_OPTIONS = [
  { value: 'polygon', label: 'Polygon' },
  { value: 'ethereum', label: 'Ethereum' },
  { value: 'base', label: 'Base' },
];

// ---- Success Screen ----
const SuccessScreen: React.FC<{ link: PaymentLink; onCreateAnother: () => void }> = ({
  link,
  onCreateAnother,
}) => {
  const navigate = useNavigate();
  const [copiedUrl, setCopiedUrl] = React.useState(false);
  const [showQR, setShowQR] = React.useState(false);

  const handleCopyUrl = async () => {
    await navigator.clipboard.writeText(link.paymentUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto">
      <Card className="text-center">
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-green-500/15 flex items-center justify-center">
            <CheckCircle className="w-7 h-7 text-green-400" />
          </div>
        </div>
        <h2 className="text-lg font-bold text-[var(--text-primary)] mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
          Payment Link Created!
        </h2>
        <p className="text-sm text-[var(--text-muted)] mb-6">
          Share this link with your customer to receive payment.
        </p>

        {/* Link URL box */}
        <div className="bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg p-3 mb-4 flex items-center gap-2">
          <p className="text-xs text-[var(--text-secondary)] font-mono flex-1 text-left truncate">
            {link.paymentUrl}
          </p>
          <button
            onClick={handleCopyUrl}
            className="flex-shrink-0 flex items-center gap-1.5 px-2 py-1 rounded bg-[var(--accent-dim)] text-[var(--accent)] text-xs hover:bg-[var(--accent)] hover:text-white transition-colors"
          >
            {copiedUrl ? (
              <><CheckCircle className="w-3 h-3" /> Copied</>
            ) : (
              <><Copy className="w-3 h-3" /> Copy</>
            )}
          </button>
        </div>

        {/* Details */}
        <div className="text-left space-y-2 mb-5">
          {[
            { label: 'Title', value: link.title },
            { label: 'Amount', value: `${link.amount} ${link.token}` },
            { label: 'Network', value: link.network },
            { label: 'Expires', value: format(new Date(link.expiresAt), 'MMM d, yyyy HH:mm') },
            { label: 'Status', value: link.status },
            ...(link.externalReference ? [{ label: 'Reference', value: link.externalReference }] : []),
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between text-sm">
              <span className="text-[var(--text-muted)]">{label}</span>
              <span className="text-[var(--text-primary)] capitalize">{value}</span>
            </div>
          ))}
        </div>

        {/* QR Code */}
        <button
          onClick={() => setShowQR(!showQR)}
          className="flex items-center gap-2 text-xs text-[var(--accent)] hover:underline mb-4 mx-auto"
        >
          <QrCode className="w-3.5 h-3.5" />
          {showQR ? 'Hide' : 'Show'} QR Code
        </button>

        {showQR && (
          <div className="flex justify-center p-4 bg-white rounded-xl mb-4">
            <QRCode value={link.paymentUrl} size={160} />
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => navigate(`/payment-links/${link.id}`)}
          >
            View Details
          </Button>
          <Button className="flex-1" onClick={onCreateAnother}>
            Create Another
          </Button>
        </div>
      </Card>
    </div>
  );
};

// ---- Main Form ----
const CreatePaymentLink: React.FC = () => {
  const navigate = useNavigate();
  const [createdLink, setCreatedLink] = useState<PaymentLink | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const defaultExpiry = format(addDays(new Date(), 7), "yyyy-MM-dd'T'HH:mm");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      token: 'USDC',
      network: 'polygon',
      expiresAt: defaultExpiry,
    },
  });

  const watchedToken = watch('token');
  const watchedNetwork = watch('network');
  const watchedAmount = watch('amount');

  const onSubmit = async (values: FormValues) => {
    try {
      setServerError(null);
      const link = await createPaymentLink({
        title: values.title,
        amount: values.amount,
        token: values.token as Token,
        network: values.network as Network,
        description: values.description || undefined,
        expiresAt: new Date(values.expiresAt).toISOString(),
        externalReference: values.externalReference || undefined,
      });
      setCreatedLink(link);
    } catch {
      setServerError('Failed to create payment link. Please try again.');
    }
  };

  if (createdLink) {
    return (
      <SuccessScreen
        link={createdLink}
        onCreateAnother={() => {
          setCreatedLink(null);
          reset();
        }}
      />
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      {/* Header */}
      <button
        onClick={() => navigate('/payment-links')}
        className="flex items-center gap-2 text-sm font-medium cursor-pointer text-[var(--text-muted)] mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Payment Links
      </button>

      <h1 className="text-xl font-bold text-[var(--text-primary)] mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
        Create Payment Link
      </h1>
      <p className="text-sm text-[var(--text-muted)] mb-6">
        Generate a shareable payment link for your customers.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="space-y-4">
          {/* Basic Info */}
          <Card>
            <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
              Basic Information
            </h2>
            <div className="space-y-4">
              <Input
                label="Payment Title *"
                placeholder="e.g. Order #1024, Monthly Subscription"
                error={errors.title?.message}
                {...register('title')}
              />
              <Textarea
                label="Description (optional)"
                placeholder="Add a note for your customer..."
                rows={3}
                error={errors.description?.message}
                {...register('description')}
              />
              <Input
                label="External Order / Reference ID (optional)"
                placeholder="e.g. ORD-1024, INV-2026-001"
                error={errors.externalReference?.message}
                hint="Your internal reference for this payment"
                {...register('externalReference')}
              />
            </div>
          </Card>

          {/* Payment Details */}
          <Card>
            <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
              Payment Details
            </h2>
            <div className="space-y-4">
              <Input
                label="Amount *"
                type="text"
                placeholder="0.00"
                error={errors.amount?.message}
                {...register('amount')}
              />
              <div className="grid grid-cols-2 gap-3">
                <Select
                  label="Token / Currency *"
                  options={TOKEN_OPTIONS}
                  error={errors.token?.message}
                  {...register('token')}
                />
                <Select
                  label="Network *"
                  options={NETWORK_OPTIONS}
                  error={errors.network?.message}
                  {...register('network')}
                />
              </div>

              {/* Preview */}
              {watchedAmount && (
                <div className="p-3 bg-[var(--bg-primary)] rounded-lg border border-[var(--border-subtle)]">
                  <p className="text-xs text-[var(--text-muted)] mb-1">Payment preview</p>
                  <p className="text-base font-bold text-[var(--text-primary)]">
                    {watchedAmount} {watchedToken}
                    <span className="text-xs font-normal text-[var(--text-muted)] ml-2 capitalize">
                      on {watchedNetwork}
                    </span>
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Expiry */}
          <Card>
            <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
              Expiry Settings
            </h2>
            <Input
              label="Expiry Date & Time *"
              type="datetime-local"
              error={errors.expiresAt?.message}
              hint="Payment link will be invalid after this time"
              {...register('expiresAt')}
            />
          </Card>

          {/* Server error */}
          {serverError && (
            <div className="p-3 bg-red-500/10 border border-red-500/25 rounded-lg">
              <p className="text-sm text-red-400">{serverError}</p>
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => navigate('/payment-links')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              loading={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Create Payment Link'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreatePaymentLink;
