import {
  BarChart3,
  LayoutDashboard,
  Settings,
  Ticket,
  UsersRound,
} from 'lucide-react';

export const navigationItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Tickets', to: '/tickets', icon: Ticket },
  { label: 'Customers', to: '/customers', icon: UsersRound },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export const demoPersonas = [
  'Supervisor',
  'Support Agent',
  'Read-only Manager',
];
