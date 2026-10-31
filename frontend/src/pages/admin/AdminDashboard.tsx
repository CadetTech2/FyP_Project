import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  ShieldCheck,
  Package,
  Layers,
  ArrowLeftRight,
  Boxes,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Settings2,
  TrendingUp,
  Truck,
  ArrowRight
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const AdminDashboard: React.FC = () => {
  const { users } = useAuth();
  const { batches, products, transfers, inventory, intermediaryTypes } = useData();

  // Metrics computation
  const totalUsers = users.length;
  const pendingUsers = users.filter((u) => u.accountStatus === 'pending_verification');
  const verifiedUsers = users.filter((u) => u.accountStatus === 'verified');
  const totalBatches = batches.length;
  const activeTransfers = transfers.filter((t) => t.status === 'DISPATCHED');
  const completedTransfers = transfers.filter((t) => t.status === 'RECEIVED');

  // Total stock across all participants
  const totalStockInSystem = inventory.reduce((sum, item) => sum + item.availableQuantity, 0);

  // Chart data: Transfers by status
  const transferStatusData = [
    { name: 'Completed', value: completedTransfers.length, color: '#10b981' },
    { name: 'In Transit', value: activeTransfers.length, color: '#0284c7' },
    { name: 'Rejected', value: transfers.filter((t) => t.status === 'REJECTED').length, color: '#f43f5e' },
  ];

  // Chart data: Inventory by product
  const productStockData = products.map((prod) => {
    const totalQty = inventory
      .filter((inv) => inv.productId === prod.productId)
      .reduce((sum, item) => sum + item.availableQuantity, 0);
    return {
      name: prod.productCode,
      quantity: totalQty,
    };
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            System Administration Console
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            National overview of participants, product batches, transfer flows, and hierarchy rules
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/supply-chain"
            className="px-3.5 py-2 bg-brand text-white font-bold text-xs rounded-xl hover:bg-brand-medium transition-colors shadow flex items-center gap-1.5"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>Configure Supply Chain</span>
          </Link>
          <Link
            to="/admin/verification"
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-colors shadow flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verification Desk ({pendingUsers.length})</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Registered Users</span>
            <Users className="w-4 h-4 text-brand" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalUsers}</div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1">
            {verifiedUsers.length} Verified Participants
          </div>
        </div>

        {/* Pending Verifications */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Pending Approval</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600">{pendingUsers.length}</div>
          <Link
            to="/admin/verification"
            className="text-[11px] text-amber-700 font-semibold hover:underline mt-1 block"
          >
            Review requests →
          </Link>
        </div>

        {/* Batches Produced */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Production Batches</span>
            <Layers className="w-4 h-4 text-brand" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalBatches}</div>
          <div className="text-[11px] text-slate-500 font-semibold mt-1">
            {batches.filter((b) => b.qcStatus === 'PASSED').length} QC Approved
          </div>
        </div>

        {/* Total Stock in System */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Stock in Circulation</span>
            <Boxes className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {totalStockInSystem.toLocaleString()} <span className="text-xs font-bold text-slate-500">Bags</span>
          </div>
          <div className="text-[11px] text-blue-600 font-semibold mt-1">
            {activeTransfers.length} Active Shipments
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stock by Product Bar Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center justify-between">
            <span>Available Inventory by Product Category</span>
            <TrendingUp className="w-4 h-4 text-slate-400" />
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productStockData}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="quantity" fill="#1b4332" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transfer Status Pie Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center justify-between">
            <span>Transfer & Shipment Status Distribution</span>
            <ArrowLeftRight className="w-4 h-4 text-slate-400" />
          </h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={transferStatusData}
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {transferStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 text-xs mt-2">
            {transferStatusData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5 font-medium">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></span>
                <span>{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pending Verifications Alert Widget */}
      {pendingUsers.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h3 className="font-bold text-sm text-amber-900">
                Action Required: {pendingUsers.length} Participant(s) Awaiting Verification
              </h3>
            </div>
            <Link
              to="/admin/verification"
              className="text-xs font-bold text-amber-900 hover:underline flex items-center gap-1"
            >
              <span>Go to Verification Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-amber-200/60">
            {pendingUsers.slice(0, 3).map((u) => (
              <div key={u.participantId} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-800">{u.fullName}</span>
                  <span className="text-slate-600"> ({u.organizationName})</span>
                  <span className="ml-2 font-mono text-amber-800 bg-amber-100/60 px-1.5 py-0.5 rounded">
                    {u.participantType.replace('_', ' ')}
                  </span>
                </div>
                <Link
                  to="/admin/verification"
                  className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg"
                >
                  Review
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Supply Chain Transfers Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Recent Supply Chain Transactions</h3>
            <p className="text-xs text-slate-500">Live movement of fertilizer stock across network participants</p>
          </div>
          <Link
            to="/admin/transfers"
            className="text-xs font-bold text-brand hover:underline flex items-center gap-1"
          >
            <span>View All Transfers</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Transfer ID</th>
                <th className="py-3 px-4">Batch ID</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Sender</th>
                <th className="py-3 px-4">Receiver</th>
                <th className="py-3 px-4 text-right">Quantity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {transfers.slice(0, 5).map((t) => (
                <tr key={t.transferId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-brand">{t.transferId}</td>
                  <td className="py-3 px-4 font-mono text-slate-800">{t.batchId}</td>
                  <td className="py-3 px-4 font-medium">{t.productName}</td>
                  <td className="py-3 px-4 truncate max-w-[140px]">{t.senderName}</td>
                  <td className="py-3 px-4 truncate max-w-[140px]">{t.receiverName}</td>
                  <td className="py-3 px-4 font-bold text-right">
                    {t.dispatchedQuantity.toLocaleString()} {t.unit}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge type="transfer" status={t.status} size="sm" />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Link
                      to={`/trace/${encodeURIComponent(t.batchId)}`}
                      className="text-brand hover:underline font-semibold"
                    >
                      Trace
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
