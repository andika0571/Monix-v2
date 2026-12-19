import { VoucherPackage, DailyRevenue, VoucherBatch, TrafficStats, Tenant } from './types';

export const MOCK_PACKAGES: VoucherPackage[] = [
  { id: 'p1', name: '1 Hour Regular', price: 2000, duration: '1 Hour', speedLimit: '1 Mbps' },
  { id: 'p2', name: '1 Day Unlimited', price: 5000, duration: '24 Hours', speedLimit: '2 Mbps' },
  { id: 'p3', name: '7 Days Premium', price: 25000, duration: '7 Days', speedLimit: '5 Mbps' },
];

export const MOCK_BATCHES: VoucherBatch[] = [
  { id: 'b1', batchName: 'Batch-001', createdDate: '2023-10-25', count: 50, packageId: 'p1', status: 'Active' },
  { id: 'b2', batchName: 'Reseller-A-01', createdDate: '2023-10-20', count: 100, packageId: 'p2', status: 'Printed' },
];

export const REVENUE_DATA: DailyRevenue[] = [
  { date: 'Mon', amount: 120000 },
  { date: 'Tue', amount: 180000 },
  { date: 'Wed', amount: 150000 },
  { date: 'Thu', amount: 250000 },
  { date: 'Fri', amount: 200000 },
  { date: 'Sat', amount: 320000 },
  { date: 'Sun', amount: 280000 },
];

export const TRAFFIC_DATA: TrafficStats[] = [
  { time: '00:00', upload: 5, download: 15 },
  { time: '04:00', upload: 2, download: 8 },
  { time: '08:00', upload: 15, download: 45 },
  { time: '12:00', upload: 45, download: 120 },
  { time: '16:00', upload: 30, download: 85 },
  { time: '20:00', upload: 55, download: 180 },
  { time: '23:59', upload: 20, download: 60 },
];

export const MOCK_TENANTS: Tenant[] = [
  { id: 't1', name: 'CyberNet Solo', owner: 'Budi Santoso', email: 'budi@cybernet.com', phone: '6281234567890', plan: 'Premium', routers: 12, status: 'Active', joinedDate: '2023-01-15' },
  { id: 't2', name: 'Desa Connect', owner: 'Pak Lurah', email: 'admin@desaconnect.id', phone: '6281987654321', plan: 'Free', routers: 1, status: 'Active', joinedDate: '2023-03-10' },
  { id: 't3', name: 'Gaming Zone XP', owner: 'Kevin Wijaya', email: 'kevin@xpzone.com', phone: '6285211223344', plan: 'Premium', routers: 45, status: 'Active', joinedDate: '2022-11-05' },
  { id: 't4', name: 'Warkop WiFi', owner: 'Mang Asep', email: 'asep@warkop.com', phone: '6287755667788', plan: 'Free', routers: 1, status: 'Suspended', joinedDate: '2023-06-20' },
  { id: 't5', name: 'Lintas Jaringan', owner: 'PT Lintas', email: 'support@lintas.net', phone: '6281122334455', plan: 'Premium', routers: 8, status: 'Active', joinedDate: '2023-08-01' },
];