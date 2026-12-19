export enum PlanType {
  FREE = 'FREE',
  PREMIUM = 'PREMIUM'
}

export interface RouterDevice {
  id: string;
  name: string;
  ipAddress: string;
  status: 'Online' | 'Offline' | 'Error';
  model: string;
  location: string;
  lastSync: string;
}

export interface VoucherPackage {
  id: string;
  name: string;
  price: number;
  duration: string; // e.g. "1 Hour", "1 Day"
  speedLimit: string;
}

export interface VoucherBatch {
  id: string;
  batchName: string;
  createdDate: string;
  count: number;
  packageId: string;
  status: 'Active' | 'Printed' | 'Expired';
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'Credit' | 'Debit';
  status: 'Completed' | 'Pending' | 'Failed';
}

export interface DailyRevenue {
  date: string;
  amount: number;
}

export interface TrafficStats {
  time: string;
  upload: number;
  download: number;
}

export interface NetworkUser {
  id: string;
  name: string;
  ip: string;
  usage: string;
  speed: string;
}

// Master Panel Data
export interface Tenant {
  id: string;
  name: string;
  owner: string;
  email: string;
  phone: string;
  plan: 'Free' | 'Premium' | 'Enterprise';
  routers: number;
  status: 'Active' | 'Suspended';
  joinedDate: string;
}