import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './components/dashboard/Dashboard';
import PaymentHistory from './components/payments/PaymentHistory';
import TransactionDetail from './components/payments/TransactionDetail';
import PaymentLinks from './components/payment-links/PaymentLinks';
import CreatePaymentLink from './components/payment-links/CreatePaymentLink';
import PaymentLinkDetail from './components/payment-links/PaymentLinkDetail';
import Settings from './components/layout/Settings';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/payments" element={<PaymentHistory />} />
          <Route path="/payments/:id" element={<TransactionDetail />} />
          <Route path="/payment-links" element={<PaymentLinks />} />
          <Route path="/payment-links/new" element={<CreatePaymentLink />} />
          <Route path="/payment-links/:id" element={<PaymentLinkDetail />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
