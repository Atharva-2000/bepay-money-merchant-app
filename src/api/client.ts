import {
  Transaction,
  PaymentLink,
  DashboardSummary,
  PaginatedResponse,
  CreatePaymentLinkPayload,
  TransactionStatus,
  PaymentLinkStatus,
} from '../types';
import { MOCK_TRANSACTIONS, MOCK_PAYMENT_LINKS, MOCK_DASHBOARD } from './mockData';
import { formatISO } from 'date-fns';

// Simulate network latency
const delay = (ms = 600) => new Promise((res) => setTimeout(res, ms));

// In-memory store (mutable)
let transactions = [...MOCK_TRANSACTIONS];
let paymentLinks = [...MOCK_PAYMENT_LINKS];

// --- Dashboard ---

export async function getDashboardSummary(): Promise<DashboardSummary> {
  await delay();
  const confirmed = transactions.filter((t) => t.status === 'Confirmed');
  const totalReceived = confirmed
    .reduce((sum, t) => sum + parseFloat(t.amount), 0)
    .toFixed(2);

  return {
    ...MOCK_DASHBOARD,
    totalReceived,
    successfulPayments: confirmed.length,
    pendingPayments: transactions.filter((t) => t.status === 'Pending').length,
    failedOrExpiredPayments: transactions.filter(
      (t) => t.status === 'Failed' || t.status === 'Expired'
    ).length,
    recentTransactions: transactions.slice(0, 6),
  };
}

// --- Transactions ---

export interface GetTransactionsParams {
  status?: TransactionStatus | '';
  search?: string;
  page?: number;
  limit?: number;
}

export async function getTransactions(
  params: GetTransactionsParams = {}
): Promise<PaginatedResponse<Transaction>> {
  await delay();
  const { status = '', search = '', page = 1, limit = 10 } = params;

  let filtered = [...transactions];

  if (status) {
    filtered = filtered.filter((t) => t.status === status);
  }

  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (t) =>
        t.id.toLowerCase().includes(q) ||
        t.paymentLinkTitle.toLowerCase().includes(q) ||
        (t.customerRef && t.customerRef.toLowerCase().includes(q)) ||
        (t.externalReference && t.externalReference.toLowerCase().includes(q))
    );
  }

  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit);

  return { data, total, page, limit, totalPages };
}

export async function getTransactionById(id: string): Promise<Transaction | null> {
  await delay(400);
  return transactions.find((t) => t.id === id) ?? null;
}

// --- Payment Links ---

export interface GetPaymentLinksParams {
  status?: PaymentLinkStatus | '';
  search?: string;
  page?: number;
  limit?: number;
}

export async function getPaymentLinks(
  params: GetPaymentLinksParams = {}
): Promise<PaginatedResponse<PaymentLink>> {
  await delay();
  const { status = '', search = '', page = 1, limit = 10 } = params;

  let filtered = [...paymentLinks];

  if (status) {
    filtered = filtered.filter((pl) => pl.status === status);
  }

  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (pl) =>
        pl.id.toLowerCase().includes(q) ||
        pl.title.toLowerCase().includes(q) ||
        (pl.externalReference && pl.externalReference.toLowerCase().includes(q))
    );
  }

  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit);

  return { data, total, page, limit, totalPages };
}

export async function getPaymentLinkById(id: string): Promise<PaymentLink | null> {
  await delay(400);
  return paymentLinks.find((pl) => pl.id === id) ?? null;
}

export async function createPaymentLink(
  payload: CreatePaymentLinkPayload
): Promise<PaymentLink> {
  await delay(800);

  // Simulate occasional server error for demo
  // (not triggered in normal flow)

  const id = `pl_${Date.now()}`;
  const newLink: PaymentLink = {
    id,
    title: payload.title,
    amount: payload.amount,
    token: payload.token,
    network: payload.network,
    status: 'active',
    paymentUrl: `https://pay.bepay.io/${id}`,
    externalReference: payload.externalReference,
    description: payload.description,
    expiresAt: payload.expiresAt,
    createdAt: formatISO(new Date()),
  };

  paymentLinks = [newLink, ...paymentLinks];
  return newLink;
}

// CSV Export
export async function exportTransactionsCSV(
  params: GetTransactionsParams = {}
): Promise<string> {
  await delay(400);
  const result = await getTransactions({ ...params, limit: 9999 });

  const headers = [
    'ID',
    'Payment Link',
    'Amount',
    'Token',
    'Network',
    'Status',
    'Customer Ref',
    'External Ref',
    'Created At',
    'Paid At',
    'Tx Hash',
  ];

  const rows = result.data.map((t) => [
    t.id,
    t.paymentLinkTitle,
    t.amount,
    t.token,
    t.network,
    t.status,
    t.customerRef ?? '',
    t.externalReference ?? '',
    t.createdAt,
    t.paidAt ?? '',
    t.txHash ?? '',
  ]);

  return [headers, ...rows].map((r) => r.join(',')).join('\n');
}
