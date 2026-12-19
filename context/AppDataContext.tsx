import React, { createContext, useContext, useMemo, useState } from 'react';
import { MOCK_TENANTS } from '../constants';
import { RouterDevice, Tenant } from '../types';

export type PlanKey = 'free' | 'premium' | 'enterprise';

export interface PlanDefinition {
  id: string;
  name: string;
  description: string;
  price: number;
  active: boolean;
  isPopular?: boolean;
  routerLimit: number; // 0 = Unlimited
  siteLimit: number; // 0 = Unlimited
  voucherLimit: number; // 0 = Unlimited (per month)
  pppoeAccess: boolean;
  walletAccess: boolean;
  prioritySupport: boolean;
  apiAccess: boolean;
  whiteLabel: boolean;
  includedRoles: string[];
}

export interface RoleTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  permissions: string[];
  usersCount?: number;
}

export interface TenantRecord extends Tenant {
  revenue: number;
  location: string;
}

export interface BankAccount {
  id: number;
  bank: string;
  number: string;
  holder: string;
  primary: boolean;
}

export interface UnifiedTransaction {
  id: string;
  refId: string;
  tenantId: string;
  tenant: string;
  date: string;
  description: string;
  amount: number; // negative for Debit/Payout, positive for Credit/Subscription
  type: 'Credit' | 'Debit';
  category: 'Payout' | 'Subscription' | 'Voucher Sales' | 'Top Up';
  gateway: string;
  source: string;
  user: string;
  fee: number;
  net: number;
  status: 'Completed' | 'Pending' | 'Failed' | 'Refunded';
  errorMsg?: string;
  resolutionNote?: string;
}

export interface TicketMessage {
  sender: 'admin' | 'tenant';
  text: string;
  time: string;
}

export interface UnifiedTicket {
  id: string;
  tenantId: string;
  tenant: string;
  subject: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'In Progress' | 'Closed';
  created: string;
  lastReply: string;
  description: string;
  messages: TicketMessage[];
}

export const ACTIVE_TENANT_ID = 't1';

const INITIAL_PLANS: PlanDefinition[] = [
  {
    id: 'free',
    name: 'Free Starter',
    description: 'For hobbyists & small setups.',
    price: 0,
    active: true,
    isPopular: false,
    routerLimit: 3,
    siteLimit: 1,
    voucherLimit: 200,
    pppoeAccess: false,
    walletAccess: false,
    prioritySupport: false,
    apiAccess: false,
    whiteLabel: false,
    includedRoles: [],
  },
  {
    id: 'premium',
    name: 'Premium Pro',
    description: 'For growing ISPs & businesses.',
    price: 150000,
    active: true,
    isPopular: true,
    routerLimit: 10,
    siteLimit: 2,
    voucherLimit: 0,
    pppoeAccess: true,
    walletAccess: true,
    prioritySupport: true,
    apiAccess: false,
    whiteLabel: false,
    includedRoles: ['cashier', 'technician'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Ultimate power for large networks.',
    price: 750000,
    active: true,
    isPopular: false,
    routerLimit: 0,
    siteLimit: 0,
    voucherLimit: 0,
    pppoeAccess: true,
    walletAccess: true,
    prioritySupport: true,
    apiAccess: true,
    whiteLabel: true,
    includedRoles: ['cashier', 'technician', 'manager'],
  },
];

const INITIAL_TENANT_ROLES: RoleTemplate[] = [
  {
    id: 'cashier',
    name: 'Cashier / Reseller',
    type: 'Standard',
    description: 'Limited access to generate and print vouchers only.',
    permissions: ['voucher_create', 'voucher_print'],
  },
  {
    id: 'technician',
    name: 'Technician',
    type: 'Standard',
    description: 'Access to router monitoring and rebooting.',
    permissions: ['router_view', 'router_reboot', 'pppoe_manage'],
  },
  {
    id: 'manager',
    name: 'Store Manager',
    type: 'Standard',
    description: 'Full access including finance withdrawals.',
    permissions: [
      'voucher_create',
      'voucher_print',
      'router_view',
      'wallet_view',
      'wallet_withdraw',
      'ticket_create',
    ],
  },
];

const INITIAL_ROUTERS: RouterDevice[] = [
  { id: '1', name: 'Main Mikrotik HQ', ipAddress: '192.168.1.1', status: 'Online', model: 'RB750Gr3', location: 'Server Room', lastSync: '1 min ago' },
  { id: '2', name: 'Cafe AP 01', ipAddress: '192.168.1.25', status: 'Online', model: 'MikroTik cAP', location: 'Cafe Area', lastSync: '2 mins ago' },
  { id: '3', name: 'Desa Branch', ipAddress: '10.5.50.1', status: 'Offline', model: 'RB941', location: 'Village Office', lastSync: '1 hour ago' },
  { id: '4', name: 'Warkop Spot', ipAddress: '10.5.50.10', status: 'Online', model: 'RB750', location: 'Warkop Asep', lastSync: '5 mins ago' },
  { id: '5', name: 'Backup Router', ipAddress: '192.168.88.1', status: 'Offline', model: 'HapLite', location: 'Storage', lastSync: '1 day ago' },
];

const TENANT_EXTRAS: Record<string, { revenue: number; location: string }> = {
  t1: { revenue: 8500000, location: 'Surakarta, Jawa Tengah' },
  t2: { revenue: 2100000, location: 'Sleman, DIY' },
  t3: { revenue: 14200000, location: 'Bandung, Jawa Barat' },
  t4: { revenue: 950000, location: 'Garut, Jawa Barat' },
  t5: { revenue: 6800000, location: 'Semarang, Jawa Tengah' },
};

const INITIAL_TENANTS: TenantRecord[] = MOCK_TENANTS.map((tenant) => ({
  ...tenant,
  routers: tenant.id === ACTIVE_TENANT_ID ? INITIAL_ROUTERS.length : tenant.routers,
  revenue: TENANT_EXTRAS[tenant.id]?.revenue ?? 1500000,
  location: TENANT_EXTRAS[tenant.id]?.location ?? 'Indonesia',
}));

const INITIAL_BANK_ACCOUNTS: BankAccount[] = [
  { id: 1, bank: 'BCA', number: '1234567890', holder: 'Budi Santoso', primary: true },
];

const INITIAL_TRANSACTIONS: UnifiedTransaction[] = [
  {
    id: 'TX-20231026-001',
    refId: 'DISB-202310-001',
    tenantId: 't1',
    tenant: 'CyberNet Solo',
    date: '2023-10-26 10:30',
    description: 'Withdrawal to BCA',
    amount: -500000,
    type: 'Debit',
    category: 'Payout',
    gateway: 'Xendit Disburse',
    source: 'Withdrawal Request',
    user: 'Admin Finance',
    fee: 10000,
    net: -490000,
    status: 'Pending',
  },
  {
    id: 'TX-AUTO-8821',
    refId: 'DISB-123456',
    tenantId: 't1',
    tenant: 'CyberNet Solo',
    date: '2023-10-25 10:30',
    description: 'Withdrawal to BCA (Settled)',
    amount: -500000,
    type: 'Debit',
    category: 'Payout',
    gateway: 'Xendit Disburse',
    source: 'Withdrawal Request',
    user: 'Owner',
    fee: 10000,
    net: -490000,
    status: 'Completed',
  },
  {
    id: 'TX-IN-9921',
    refId: 'ORD-5521',
    tenantId: 't4',
    tenant: 'Warkop WiFi',
    date: '2023-10-26 09:15',
    description: 'Premium Plan Renewal',
    amount: 150000,
    type: 'Credit',
    category: 'Subscription',
    gateway: 'Midtrans CC',
    source: 'Subscription Payment',
    user: 'Mang Asep',
    fee: 2500,
    net: 147500,
    status: 'Completed',
  },
  {
    id: 'TX-AUTO-8822',
    refId: 'DISB-ERROR-99',
    tenantId: 't2',
    tenant: 'Desa Connect',
    date: '2023-10-25 14:20',
    description: 'Withdrawal to Mandiri',
    amount: -2500000,
    type: 'Debit',
    category: 'Payout',
    gateway: 'Xendit Disburse',
    source: 'Withdrawal Request',
    user: 'Pak Lurah',
    fee: 0,
    net: 0,
    status: 'Failed',
    errorMsg: 'Insufficient Balance',
  },
  {
    id: 'TX-IN-9920',
    refId: 'ORD-5520',
    tenantId: 't3',
    tenant: 'Gaming Zone XP',
    date: '2023-10-24 18:00',
    description: 'Premium Plan Renewal',
    amount: 150000,
    type: 'Credit',
    category: 'Subscription',
    gateway: 'BCA VA',
    source: 'Subscription Payment',
    user: 'Kevin Wijaya',
    fee: 4000,
    net: 146000,
    status: 'Completed',
  },
  {
    id: 'TX-20231026-002',
    refId: 'QRIS-90021',
    tenantId: 't1',
    tenant: 'CyberNet Solo',
    date: '2023-10-26 09:15',
    description: 'Voucher Sales (QRIS)',
    amount: 150000,
    type: 'Credit',
    category: 'Voucher Sales',
    gateway: 'Midtrans QRIS',
    source: 'QRIS Payment',
    user: 'User-Guest-01',
    fee: 1050,
    net: 148950,
    status: 'Completed',
  },
  {
    id: 'TX-20231025-005',
    refId: 'CASH-8841',
    tenantId: 't1',
    tenant: 'CyberNet Solo',
    date: '2023-10-25 18:00',
    description: 'Voucher Sales (Cash)',
    amount: 200000,
    type: 'Credit',
    category: 'Voucher Sales',
    gateway: 'Manual Cash',
    source: 'Cashier Entry',
    user: 'Operator Asep',
    fee: 0,
    net: 200000,
    status: 'Completed',
  },
  {
    id: 'TX-20231025-001',
    refId: 'SUB-102023',
    tenantId: 't1',
    tenant: 'CyberNet Solo',
    date: '2023-10-25 08:00',
    description: 'Subscription Fee (Premium Pro)',
    amount: -150000,
    type: 'Debit',
    category: 'Subscription',
    gateway: 'System Auto-Debit',
    source: 'System Auto-Debit',
    user: 'System',
    fee: 0,
    net: -150000,
    status: 'Completed',
  },
  {
    id: 'TX-20231024-008',
    refId: 'VA-77201',
    tenantId: 't1',
    tenant: 'CyberNet Solo',
    date: '2023-10-24 14:20',
    description: 'Top Up Wallet (VA)',
    amount: 1000000,
    type: 'Credit',
    category: 'Top Up',
    gateway: 'BCA Virtual Account',
    source: 'BCA Virtual Account',
    user: 'Owner',
    fee: 4000,
    net: 996000,
    status: 'Completed',
  },
];

const INITIAL_TICKETS: UnifiedTicket[] = [
  {
    id: 'T-1001',
    tenantId: 't1',
    tenant: 'CyberNet Solo',
    subject: 'Router CCR1009 Cannot Connect',
    priority: 'High',
    status: 'Open',
    created: '2 hrs ago',
    lastReply: 'Admin',
    description: 'Our main router CCR1009 suddenly lost connection to the radius server. We have tried rebooting.',
    messages: [
      { sender: 'tenant', text: 'Our main router CCR1009 suddenly lost connection to the radius server. We have tried rebooting.', time: '10:00 AM' },
      { sender: 'admin', text: 'Hi, have you checked the IP whitelist settings?', time: '10:15 AM' },
    ],
  },
  {
    id: 'T-1005',
    tenantId: 't1',
    tenant: 'CyberNet Solo',
    subject: 'Billing Inquiry for Oct',
    priority: 'Low',
    status: 'Closed',
    created: '3 days ago',
    lastReply: 'Tenant',
    description: 'Need clarification on monthly invoice breakdown for October.',
    messages: [
      { sender: 'tenant', text: 'Need clarification on monthly invoice breakdown for October.', time: '3 days ago' },
      { sender: 'admin', text: 'Invoice #INV-2023-10-001 covers your Premium Pro subscription for October.', time: '2 days ago' },
    ],
  },
  {
    id: 'T-1002',
    tenantId: 't4',
    tenant: 'Warkop WiFi',
    subject: 'Payment Confirmation Issue',
    priority: 'Medium',
    status: 'In Progress',
    created: '5 hrs ago',
    lastReply: 'Tenant',
    description: 'I transferred via BCA but status is still pending.',
    messages: [
      { sender: 'tenant', text: 'I transferred via BCA but status is still pending.', time: '07:00 AM' },
    ],
  },
  {
    id: 'T-1003',
    tenantId: 't2',
    tenant: 'Desa Connect',
    subject: 'How to upgrade plan?',
    priority: 'Low',
    status: 'Closed',
    created: '1 day ago',
    lastReply: 'Admin',
    description: 'Request upgrade info.',
    messages: [],
  },
  {
    id: 'T-1004',
    tenantId: 't3',
    tenant: 'Gaming Zone XP',
    subject: 'Voucher Print Template Error',
    priority: 'Medium',
    status: 'Open',
    created: '2 days ago',
    lastReply: 'Tenant',
    description: 'Template alignment wrong.',
    messages: [],
  },
];

interface AppDataContextValue {
  // Plans
  plans: PlanDefinition[];
  getPlanById: (idOrName: string) => PlanDefinition;
  addPlan: (plan: PlanDefinition) => void;
  updatePlan: (plan: PlanDefinition) => void;
  deletePlan: (planId: string) => void;

  // Tenant Roles (RBAC Templates)
  tenantRoles: RoleTemplate[];
  addTenantRole: (role: RoleTemplate) => void;
  updateTenantRole: (role: RoleTemplate) => void;

  // Tenants & Active Tenant
  tenants: TenantRecord[];
  activeTenant: TenantRecord;
  activePlan: PlanDefinition;
  planType: PlanKey;
  setActiveTenantPlan: (planId: string) => void;
  updateTenantPlan: (tenantId: string, planNameOrId: string) => void;
  toggleTenantStatus: (tenantId: string, nextStatus: Tenant['status']) => void;
  updateActiveTenantProfile: (patch: Partial<Pick<TenantRecord, 'name' | 'owner' | 'email' | 'phone' | 'location'>>) => void;

  // Routers (live for active tenant)
  routers: RouterDevice[];
  addRouter: (router: RouterDevice) => void;
  syncUnlockedRouters: (limit: number) => void;
  syncSingleRouter: (routerId: string) => void;

  // Payout Bank Accounts (shared between Settings & Wallet)
  bankAccounts: BankAccount[];
  addBankAccount: (account: Omit<BankAccount, 'id' | 'primary'>) => void;

  // Wallet & Master Finance Transactions
  transactions: UnifiedTransaction[];
  activeTenantTransactions: UnifiedTransaction[];
  availableBalance: number;
  pendingBalance: number;
  requestWithdrawal: (input: { amount: number; bankName: string; accountHolder: string }) => UnifiedTransaction;
  resolveTransaction: (txId: string, action: 'retry' | 'refund' | 'manual', note?: string) => void;

  // Support Tickets (shared between Support & MasterSupport)
  tickets: UnifiedTicket[];
  activeTenantTickets: UnifiedTicket[];
  createTicket: (input: { subject: string; priority: UnifiedTicket['priority']; description: string }) => UnifiedTicket;
  replyToTicket: (ticketId: string, sender: 'admin' | 'tenant', text: string, nextStatus?: UnifiedTicket['status']) => void;
  updateTicketStatus: (ticketId: string, status: UnifiedTicket['status']) => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

const normalizePlanName = (planIdOrName: string): Tenant['plan'] => {
  const lower = planIdOrName.trim().toLowerCase();
  if (lower.includes('enterprise')) return 'Enterprise';
  if (lower.includes('premium')) return 'Premium';
  return 'Free';
};

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [plans, setPlans] = useState<PlanDefinition[]>(INITIAL_PLANS);
  const [tenantRoles, setTenantRoles] = useState<RoleTemplate[]>(INITIAL_TENANT_ROLES);
  const [tenantsRaw, setTenantsRaw] = useState<TenantRecord[]>(INITIAL_TENANTS);
  const [routers, setRouters] = useState<RouterDevice[]>(INITIAL_ROUTERS);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>(INITIAL_BANK_ACCOUNTS);
  const [transactions, setTransactions] = useState<UnifiedTransaction[]>(INITIAL_TRANSACTIONS);
  const [availableBalance, setAvailableBalance] = useState<number>(1200000);
  const [pendingBalance, setPendingBalance] = useState<number>(500000);
  const [tickets, setTickets] = useState<UnifiedTicket[]>(INITIAL_TICKETS);

  // Sync active tenant's router count dynamically with `routers.length`
  const tenants = useMemo<TenantRecord[]>(
    () =>
      tenantsRaw.map((t) =>
        t.id === ACTIVE_TENANT_ID ? { ...t, routers: routers.length } : t
      ),
    [tenantsRaw, routers.length]
  );

  const activeTenant = useMemo<TenantRecord>(
    () => tenants.find((t) => t.id === ACTIVE_TENANT_ID) ?? tenants[0],
    [tenants]
  );

  const getPlanById = (idOrName: string): PlanDefinition => {
    const key = idOrName.trim().toLowerCase();
    return (
      plans.find((p) => p.id.toLowerCase() === key) ||
      plans.find((p) => p.name.toLowerCase() === key) ||
      plans.find((p) => p.id.toLowerCase() === normalizePlanName(key).toLowerCase()) ||
      plans[0]
    );
  };

  const activePlan = useMemo<PlanDefinition>(
    () => getPlanById(activeTenant.plan),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [plans, activeTenant.plan]
  );

  const planType: PlanKey = useMemo(() => {
    const normalized = activeTenant.plan.toLowerCase();
    if (normalized === 'enterprise') return 'enterprise';
    if (normalized === 'premium') return 'premium';
    return 'free';
  }, [activeTenant.plan]);

  // Plan actions
  const addPlan = (plan: PlanDefinition) => {
    setPlans((prev) => [...prev, plan]);
  };

  const updatePlan = (updated: PlanDefinition) => {
    setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const deletePlan = (planId: string) => {
    setPlans((prev) => prev.filter((p) => p.id !== planId));
  };

  // Tenant Role template actions
  const addTenantRole = (role: RoleTemplate) => {
    setTenantRoles((prev) => [...prev, role]);
  };

  const updateTenantRole = (updated: RoleTemplate) => {
    setTenantRoles((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  // Tenant actions
  const updateTenantPlan = (tenantId: string, planNameOrId: string) => {
    const normalized = normalizePlanName(planNameOrId);
    setTenantsRaw((prev) =>
      prev.map((t) => (t.id === tenantId ? { ...t, plan: normalized } : t))
    );
  };

  const setActiveTenantPlan = (planId: string) => {
    updateTenantPlan(ACTIVE_TENANT_ID, planId);
  };

  const toggleTenantStatus = (tenantId: string, nextStatus: Tenant['status']) => {
    setTenantsRaw((prev) =>
      prev.map((t) => (t.id === tenantId ? { ...t, status: nextStatus } : t))
    );
  };

  const updateActiveTenantProfile = (
    patch: Partial<Pick<TenantRecord, 'name' | 'owner' | 'email' | 'phone' | 'location'>>
  ) => {
    setTenantsRaw((prev) =>
      prev.map((t) => (t.id === ACTIVE_TENANT_ID ? { ...t, ...patch } : t))
    );
  };

  // Router actions
  const addRouter = (router: RouterDevice) => {
    setRouters((prev) => [...prev, router]);
  };

  const syncUnlockedRouters = (limit: number) => {
    setRouters((prev) =>
      prev.map((r, idx) => (idx < limit ? { ...r, lastSync: 'Just now' } : r))
    );
  };

  const syncSingleRouter = (routerId: string) => {
    setRouters((prev) =>
      prev.map((r) => (r.id === routerId ? { ...r, lastSync: 'Just now' } : r))
    );
  };

  // Bank Account actions
  const addBankAccount = (account: Omit<BankAccount, 'id' | 'primary'>) => {
    setBankAccounts((prev) => [
      ...prev,
      { ...account, id: Date.now(), primary: prev.length === 0 },
    ]);
  };

  // Transactions actions
  const activeTenantTransactions = useMemo(
    () => transactions.filter((tx) => tx.tenantId === activeTenant.id),
    [transactions, activeTenant.id]
  );

  const requestWithdrawal = ({
    amount,
    bankName,
    accountHolder,
  }: {
    amount: number;
    bankName: string;
    accountHolder: string;
  }): UnifiedTransaction => {
    const now = new Date();
    const dateStamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate()
    ).padStart(2, '0')}`;
    const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    const seq = String(transactions.length + 1).padStart(3, '0');
    const fee = amount < 1000000 ? 10000 : Math.round(amount * 0.025);

    const newTx: UnifiedTransaction = {
      id: `TX-${dateStamp}-${seq}`,
      refId: `DISB-${dateStamp}-${seq}`,
      tenantId: activeTenant.id,
      tenant: activeTenant.name,
      date: timeStr,
      description: `Withdrawal to ${bankName}`,
      amount: -amount,
      type: 'Debit',
      category: 'Payout',
      gateway: 'Xendit Disburse',
      source: 'Withdrawal Request',
      user: accountHolder || activeTenant.owner,
      fee,
      net: -(amount - fee),
      status: 'Pending',
    };

    setAvailableBalance((prev) => prev - amount);
    setPendingBalance((prev) => prev + amount);
    setTransactions((prev) => [newTx, ...prev]);
    return newTx;
  };

  const resolveTransaction = (
    txId: string,
    action: 'retry' | 'refund' | 'manual',
    note?: string
  ) => {
    const target = transactions.find((t) => t.id === txId);
    if (!target) return;

    const nextStatus: UnifiedTransaction['status'] =
      action === 'retry'
        ? 'Pending'
        : action === 'refund'
        ? 'Refunded'
        : 'Completed';

    const defaultNote =
      action === 'retry'
        ? 'Retry Auto-Payout queued'
        : action === 'refund'
        ? 'Balance refunded to tenant wallet'
        : 'Transaction marked manually settled';

    // Sync balances for active tenant payouts
    if (target.tenantId === activeTenant.id && target.category === 'Payout') {
      const absAmount = Math.abs(target.amount);
      if (action === 'manual' && target.status === 'Pending') {
        setPendingBalance((prev) => Math.max(0, prev - absAmount));
      } else if (action === 'refund') {
        if (target.status === 'Pending') {
          setPendingBalance((prev) => Math.max(0, prev - absAmount));
          setAvailableBalance((prev) => prev + absAmount);
        } else if (target.status === 'Failed') {
          setAvailableBalance((prev) => prev + absAmount);
        }
      } else if (action === 'retry' && target.status === 'Failed') {
        setPendingBalance((prev) => prev + absAmount);
      }
    }

    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === txId
          ? {
              ...tx,
              status: nextStatus,
              errorMsg: undefined,
              resolutionNote: note?.trim() || defaultNote,
            }
          : tx
      )
    );
  };

  // Support Tickets actions
  const activeTenantTickets = useMemo(
    () => tickets.filter((t) => t.tenantId === activeTenant.id),
    [tickets, activeTenant.id]
  );

  const createTicket = ({
    subject,
    priority,
    description,
  }: {
    subject: string;
    priority: UnifiedTicket['priority'];
    description: string;
  }): UnifiedTicket => {
    const created: UnifiedTicket = {
      id: `T-${1006 + tickets.length}`,
      tenantId: activeTenant.id,
      tenant: activeTenant.name,
      subject: subject.trim(),
      priority,
      status: 'Open',
      created: 'Just now',
      lastReply: 'Tenant',
      description: description.trim(),
      messages: [
        { sender: 'tenant', text: description.trim(), time: 'Just now' },
      ],
    };
    setTickets((prev) => [created, ...prev]);
    return created;
  };

  const replyToTicket = (
    ticketId: string,
    sender: 'admin' | 'tenant',
    text: string,
    nextStatus?: UnifiedTicket['status']
  ) => {
    const messageText = text.trim();
    if (!messageText) return;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: nextStatus ?? t.status,
              lastReply: sender === 'admin' ? 'Admin' : 'Tenant',
              messages: [...t.messages, { sender, text: messageText, time: 'Just now' }],
            }
          : t
      )
    );
  };

  const updateTicketStatus = (ticketId: string, status: UnifiedTicket['status']) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status } : t))
    );
  };

  const value: AppDataContextValue = {
    plans,
    getPlanById,
    addPlan,
    updatePlan,
    deletePlan,
    tenantRoles,
    addTenantRole,
    updateTenantRole,
    tenants,
    activeTenant,
    activePlan,
    planType,
    setActiveTenantPlan,
    updateTenantPlan,
    toggleTenantStatus,
    updateActiveTenantProfile,
    routers,
    addRouter,
    syncUnlockedRouters,
    syncSingleRouter,
    bankAccounts,
    addBankAccount,
    transactions,
    activeTenantTransactions,
    availableBalance,
    pendingBalance,
    requestWithdrawal,
    resolveTransaction,
    tickets,
    activeTenantTickets,
    createTicket,
    replyToTicket,
    updateTicketStatus,
  };

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  );
};

export const useAppData = (): AppDataContextValue => {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return ctx;
};
