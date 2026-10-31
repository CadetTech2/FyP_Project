import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Package,
  Layers,
  Settings2,
  ArrowLeftRight,
  Boxes,
  Compass,
  FileCheck2,
  QrCode,
  Truck,
  Sprout,
  Store,
  ChevronRight,
  Building2,
  Factory
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

export const Sidebar: React.FC = () => {
  const { currentUser, users } = useAuth();
  const { transfers } = useData();

  if (!currentUser) return null;

  const role = currentUser.participantType;

  // Compute pending notification badges
  const pendingUsersCount = users.filter((u: any) => u.accountStatus === 'pending_verification').length;
  const incomingTransfersCount = transfers.filter(
    (t) => t.receiverId === currentUser.participantId && t.status === 'DISPATCHED'
  ).length;

  interface NavItem {
    to: string;
    label: string;
    icon: React.ElementType;
    badge?: number | string;
    highlight?: boolean;
  }

  let navItems: NavItem[] = [];

  if (role === 'super_admin') {
    navItems = [
      { to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard },
      { to: '/admin/users', label: 'User Directory', icon: Users },
      {
        to: '/admin/verification',
        label: 'Participant Verification',
        icon: ShieldCheck,
        badge: pendingUsersCount > 0 ? pendingUsersCount : undefined,
      },
      { to: '/admin/products', label: 'Product Catalog', icon: Package },
      { to: '/admin/batches', label: 'Production Batches', icon: Layers },
      { to: '/admin/supply-chain', label: 'Supply Chain Config', icon: Settings2 },
      { to: '/admin/transfers', label: 'Transfer Monitoring', icon: ArrowLeftRight },
      { to: '/inventory', label: 'System Inventory', icon: Boxes },
      { to: '/traceability', label: 'Batch Traceability', icon: Compass },
    ];
  } else if (role === 'manufacturer') {
    navItems = [
      { to: '/manufacturer', label: 'Manufacturer Dashboard', icon: LayoutDashboard },
      { to: '/manufacturer/products', label: 'Product Catalog', icon: Package },
      { to: '/manufacturer/batches', label: 'Batch Production', icon: Layers },
      { to: '/manufacturer/qc', label: 'QC Management', icon: FileCheck2 },
      { to: '/manufacturer/qr-labels', label: 'Batch QR Generator', icon: QrCode },
      { to: '/dispatch', label: 'Dispatch Stock', icon: Truck, highlight: true },
      { to: '/inventory', label: 'Plant Inventory', icon: Boxes },
      { to: '/traceability', label: 'Batch Traceability', icon: Compass },
    ];
  } else if (role === 'farmer') {
    navItems = [
      { to: '/farmer', label: 'Farmer Dashboard', icon: LayoutDashboard },
      {
        to: '/farmer/scan',
        label: 'Scan QR & Verify',
        icon: QrCode,
        highlight: true,
      },
      {
        to: '/receive',
        label: 'Pending Shipments',
        icon: ArrowLeftRight,
        badge: incomingTransfersCount > 0 ? incomingTransfersCount : undefined,
      },
      { to: '/farmer/purchases', label: 'My Farm Log & Products', icon: Sprout },
      { to: '/traceability', label: 'Batch Traceability', icon: Compass },
    ];
  } else {
    // Distributor, Sub-Distributor, Dealer, or Custom Intermediary
    navItems = [
      { to: '/dashboard', label: 'Operations Dashboard', icon: LayoutDashboard },
      {
        to: '/receive',
        label: 'Scan QR to Receive',
        icon: QrCode,
        badge: incomingTransfersCount > 0 ? incomingTransfersCount : undefined,
        highlight: true,
      },
      { to: '/dispatch', label: 'Dispatch Stock', icon: Truck },
      { to: '/inventory', label: 'My Inventory', icon: Boxes },
      { to: '/transfers', label: 'Transfer History', icon: ArrowLeftRight },
      { to: '/traceability', label: 'Batch Traceability', icon: Compass },
    ];
  }

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 min-h-[calc(100vh-4rem)] border-r border-slate-800">
      {/* Current Participant Profile Header */}
      <div className="p-4 border-b border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-medium/50 flex items-center justify-center text-brand-mint font-bold text-base border border-brand-light/30">
            {role === 'super_admin' && <ShieldCheck className="w-5 h-5 text-emerald-400" />}
            {role === 'manufacturer' && <Factory className="w-5 h-5 text-emerald-400" />}
            {role === 'distributor' && <Building2 className="w-5 h-5 text-blue-400" />}
            {role === 'sub_distributor' && <Truck className="w-5 h-5 text-amber-400" />}
            {role === 'dealer' && <Store className="w-5 h-5 text-purple-400" />}
            {role === 'farmer' && <Sprout className="w-5 h-5 text-lime-400" />}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider truncate">
              {currentUser.organizationName || currentUser.fullName}
            </h4>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[11px] font-mono text-slate-400">
                {currentUser.participantId}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/admin' || item.to === '/manufacturer' || item.to === '/dashboard' || item.to === '/farmer'}
            className={({ isActive }) =>
              `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-brand text-white shadow-md font-semibold'
                  : item.highlight
                  ? 'bg-brand-medium/20 text-brand-mint hover:bg-brand-medium/40 border border-brand-light/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="flex items-center gap-3">
                  <item.icon
                    className={`w-4 h-4 transition-colors ${
                      isActive
                        ? 'text-white'
                        : item.highlight
                        ? 'text-brand-emerald'
                        : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-500 text-slate-900 animate-pulse">
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Role Indicator Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/60">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Tier Role:</span>
          <span className="font-semibold text-brand-mint uppercase text-[11px]">
            {currentUser.participantType.replace('_', ' ')}
          </span>
        </div>
        <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-500">
          <span>Status:</span>
          <span className="text-emerald-400 font-bold uppercase">
            {currentUser.accountStatus}
          </span>
        </div>
      </div>
    </aside>
  );
};
