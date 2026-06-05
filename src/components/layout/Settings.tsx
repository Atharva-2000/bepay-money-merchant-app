import React from 'react';
import { Card } from '../ui';
import { Key, Bell, User, Shield } from 'lucide-react';

const SettingSection: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  children?: React.ReactNode;
}> = ({ icon, title, description, children }) => (
  <Card className="mb-3">
    <div className="flex items-start gap-3 mb-4">
      <div className="w-8 h-8 rounded-lg bg-[var(--accent-dim)] flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
        <p className="text-xs text-[var(--text-muted)]">{description}</p>
      </div>
    </div>
    {children}
  </Card>
);

const Settings: React.FC = () => {
  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-[var(--text-primary)] mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>
        Settings
      </h1>
      <p className="text-sm text-[var(--text-muted)] mb-6">
        Manage your account and preferences.
      </p>

      <SettingSection
        icon={<User className="w-4 h-4 text-[var(--accent)]" />}
        title="Account Information"
        description="Your merchant profile and contact details"
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-[var(--border-subtle)]">
            <span className="text-xs text-[var(--text-muted)]">Name</span>
            <span className="text-sm text-[var(--text-primary)]">Arshi Kohli</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[var(--border-subtle)]">
            <span className="text-xs text-[var(--text-muted)]">Location</span>
            <span className="text-sm text-[var(--text-primary)]">Berlin, Germany</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-xs text-[var(--text-muted)]">Account ID</span>
            <span className="text-xs text-[var(--text-muted)] font-mono">merchant_001</span>
          </div>
        </div>
      </SettingSection>

      <SettingSection
        icon={<Key className="w-4 h-4 text-[var(--accent)]" />}
        title="API Keys"
        description="Manage API keys for integration"
      >
        <div className="p-3 bg-[var(--bg-primary)] rounded-lg border border-[var(--border-subtle)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-[var(--text-muted)]">Live Key</span>
            <span className="text-xs px-2 py-0.5 rounded bg-green-500/15 text-green-400">Active</span>
          </div>
          <p className="text-xs font-mono text-[var(--text-secondary)]">
            bpay_live_••••••••••••••••xxxx
          </p>
        </div>
        <div className="p-3 bg-[var(--bg-primary)] rounded-lg border border-[var(--border-subtle)] mt-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-[var(--text-muted)]">Test Key</span>
            <span className="text-xs px-2 py-0.5 rounded bg-yellow-500/15 text-yellow-400">Sandbox</span>
          </div>
          <p className="text-xs font-mono text-[var(--text-secondary)]">
            bpay_test_••••••••••••••••yyyy
          </p>
        </div>
      </SettingSection>

      <SettingSection
        icon={<Bell className="w-4 h-4 text-[var(--accent)]" />}
        title="Notifications"
        description="Configure payment and account alerts"
      >
        <div className="space-y-2">
          {[
            { label: 'Payment received', enabled: true },
            { label: 'Payment failed', enabled: true },
            { label: 'Link expired', enabled: false },
            { label: 'Weekly summary', enabled: true },
          ].map(({ label, enabled }) => (
            <div key={label} className="flex items-center justify-between py-2 border-b border-[var(--border-subtle)] last:border-b-0">
              <span className="text-sm text-[var(--text-primary)]">{label}</span>
              <div
                className={`w-8 h-4 rounded-full transition-colors cursor-pointer ${enabled ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'}`}
              >
                <div
                  className={`w-3 h-3 rounded-full bg-white mt-0.5 transition-transform ${enabled ? 'translate-x-4' : 'translate-x-0.5'}`}
                />
              </div>
            </div>
          ))}
        </div>
      </SettingSection>

      <SettingSection
        icon={<Shield className="w-4 h-4 text-[var(--accent)]" />}
        title="Security"
        description="Two-factor authentication and security settings"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--text-primary)]">Two-factor authentication</span>
          <span className="text-xs px-2 py-0.5 rounded bg-yellow-500/15 text-yellow-400">Not enabled</span>
        </div>
      </SettingSection>
    </div>
  );
};

export default Settings;
