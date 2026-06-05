export type TransactionStatus = 'Pending' | 'Confirmed' | 'Failed' | 'Expired';
export type PaymentLinkStatus = 'active' | 'paid' | 'expired';
export type Network = 'polygon' | 'ethereum' | 'base';
export type Token = 'USDC' | 'USDT' | 'ETH' | 'MATIC';

export interface Transaction {
  id: string;
  paymentLinkId: string;
  paymentLinkTitle: string;
  amount: string;
  token: Token;
  network: Network;
  status: TransactionStatus;
  txHash?: string;
  fromAddress?: string;
  customerRef?: string;
  createdAt: string;
  paidAt?: string;
  externalReference?: string;
}

export interface PaymentLink {
  id: string;
  title: string;
  amount: string;
  token: Token;
  network: Network;
  status: PaymentLinkStatus;
  paymentUrl: string;
  externalReference?: string;
  description?: string;
  expiresAt: string;
  createdAt: string;
  transaction?: Transaction;
}

export interface DashboardSummary {
  totalReceived: string;
  successfulPayments: number;
  pendingPayments: number;
  failedOrExpiredPayments: number;
  recentTransactions: Transaction[];
  monthlyData: { month: string; amount: number }[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreatePaymentLinkPayload {
  title: string;
  amount: string;
  token: Token;
  network: Network;
  description?: string;
  expiresAt: string;
  externalReference?: string;
}
