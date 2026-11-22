import React, { useState } from 'react';
import {
  Users,
  Search,
  Filter,
  ShieldCheck,
  ShieldAlert,
  XCircle,
  Eye,
  CheckCircle2,
  Building2,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { UserParticipant, AccountStatus } from '../../types';

export const UserManagement: React.FC = () => {
  const { users, updateUserStatus } = useAuth();
  const { intermediaryTypes } = useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [viewUserModal, setViewUserModal] = useState<UserParticipant | null>(null);
  const [confirmState, setConfirmState] = useState<{
    user: UserParticipant;
    status: AccountStatus;
    reason?: string;
    title: string;
    message: string;
    label: string;
    closeView?: boolean;
  } | null>(null);

  const askSuspend = (u: UserParticipant) =>
    setConfirmState({
      user: u,
      status: 'suspended',
      title: `Suspend ${u.fullName}?`,
      message: 'This participant will lose access until an administrator reactivates the account.',
      label: 'Suspend',
    });

  // Filtered list
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.organizationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.participantId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.city.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = selectedType === 'ALL' || u.participantType === selectedType;
    const matchesStatus = selectedStatus === 'ALL' || u.accountStatus === selectedStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words">
            Participant Directory & User Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Registered organizations, supply chain operators, and authorized individuals
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative w-full md:max-w-sm md:flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          <input
            type="search"
            inputMode="search"
            autoComplete="off"
            placeholder="Search by name, organization, ID, or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-11 pl-9 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:flex md:flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Category filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 h-11 w-full md:w-auto bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700"
          >
            <option value="ALL">All Categories</option>
            {intermediaryTypes.map((t) => (
              <option key={t.typeId} value={t.categoryKey}>
                {t.typeName}
              </option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 h-11 w-full md:w-auto bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="verified">Verified</option>
            <option value="pending_verification">Pending Verification</option>
            <option value="suspended">Suspended</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="hidden md:block table-scroll">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Participant ID</th>
                <th className="py-3 px-4">Participant / Contact</th>
                <th className="py-3 px-4">Organization & City</th>
                <th className="py-3 px-4">Tier Category</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredUsers.map((u) => (
                <tr key={u.participantId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-brand">{u.participantId}</td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900">{u.fullName}</p>
                    <p className="text-[11px] text-slate-500">{u.email}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-800">{u.organizationName}</p>
                    <p className="text-[11px] text-slate-500">{u.city}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-slate-700 capitalize">
                      {u.participantType.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge type="account" status={u.accountStatus} size="sm" />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => setViewUserModal(u)}
                        className="p-2.5 bg-slate-100 active:bg-slate-300 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                        title="View Full Profile"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {u.accountStatus !== 'verified' && (
                        <button
                          onClick={() => updateUserStatus(u.participantId, 'verified')}
                          className="px-3 py-2 min-h-[40px] active:opacity-80 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-[10px] transition-colors"
                          title="Verify Account"
                        >
                          Verify
                        </button>
                      )}

                      {u.accountStatus === 'verified' && u.participantType !== 'super_admin' && (
                        <button
                          onClick={() => askSuspend(u)}
                          className="px-3 py-2 min-h-[40px] active:opacity-80 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-bold text-[10px] transition-colors"
                          title="Suspend Account"
                        >
                          Suspend
                        </button>
                      )}

                      {u.accountStatus === 'suspended' && (
                        <button
                          onClick={() => updateUserStatus(u.participantId, 'verified')}
                          className="px-3 py-2 min-h-[40px] active:opacity-80 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-[10px] transition-colors"
                          title="Reactivate Account"
                        >
                          Reactivate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden divide-y divide-slate-100">
          {filteredUsers.map((u) => (
            <div key={u.participantId} className="p-4 space-y-3 text-xs min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 text-sm break-words">{u.fullName}</p>
                  <p className="text-slate-600 break-words">{u.organizationName}</p>
                </div>
                <StatusBadge type="account" status={u.accountStatus} size="sm" />
              </div>
              <details className="text-slate-600">
                <summary className="cursor-pointer py-2 font-semibold text-slate-500">Details</summary>
                <div className="space-y-1 pb-1 break-words">
                  <div>ID: <span className="font-mono font-bold text-brand">{u.participantId}</span></div>
                  <div>Category: <span className="capitalize font-semibold">{u.participantType.replace('_', ' ')}</span></div>
                  <div>Email: {u.email}</div>
                  <div>City: {u.city}</div>
                </div>
              </details>
                <div className="flex gap-2">
                  <button
                    onClick={() => setViewUserModal(u)}
                    className="touch-btn flex-1 px-3 bg-slate-100 active:bg-slate-300 text-slate-700 rounded-xl font-bold text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-4 h-4" /> View
                  </button>
                  {u.accountStatus !== 'verified' && (
                    <button
                      onClick={() => updateUserStatus(u.participantId, 'verified')}
                      className="touch-btn flex-1 px-3 bg-emerald-600 active:bg-emerald-700 text-white rounded-xl font-bold text-xs"
                    >
                      {u.accountStatus === 'suspended' ? 'Reactivate' : 'Verify'}
                    </button>
                  )}
                  {u.accountStatus === 'verified' && u.participantType !== 'super_admin' && (
                    <button
                      onClick={() => askSuspend(u)}
                      className="touch-btn flex-1 px-3 bg-slate-200 active:bg-slate-300 text-slate-700 rounded-xl font-bold text-xs"
                    >
                      Suspend
                    </button>
                  )}
                </div>
            </div>
          ))}
          {filteredUsers.length === 0 && (
            <p className="p-6 text-center text-slate-500 text-xs">No participants match your filters.</p>
          )}
        </div>
      </div>

      {/* View User Modal */}
      {viewUserModal && (
        <div className="modal-backdrop">
          <div className="modal-panel max-w-lg w-full">
            <div className="bg-slate-900 text-white px-4 sm:px-6 py-3 flex items-center justify-between gap-2 sticky top-0">
              <div className="min-w-0">
                <h3 className="font-bold text-base break-words">{viewUserModal.fullName}</h3>
                <p className="text-xs text-slate-300 font-mono">{viewUserModal.participantId}</p>
              </div>
              <button
                onClick={() => setViewUserModal(null)}
                aria-label="Close"
                className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-xl text-slate-300 hover:text-white active:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 break-words">
                <div>
                  <span className="text-slate-400 font-bold uppercase block">Organization</span>
                  <span className="font-bold text-slate-900 text-sm">{viewUserModal.organizationName}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase block">Category</span>
                  <span className="font-bold text-brand uppercase text-sm">
                    {viewUserModal.participantType.replace('_', ' ')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase block">Email</span>
                  <span className="font-semibold text-slate-800">{viewUserModal.email}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase block">Phone</span>
                  <span className="font-semibold text-slate-800">{viewUserModal.phone}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase block">CNIC / National ID</span>
                  <span className="font-mono font-semibold text-slate-800">{viewUserModal.cnic || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase block">City / District</span>
                  <span className="font-semibold text-slate-800">{viewUserModal.city}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 font-bold uppercase block">Business Address</span>
                <p className="font-medium text-slate-800 mt-0.5">{viewUserModal.businessAddress}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-slate-400 font-bold uppercase block">Current Status</span>
                  <StatusBadge type="account" status={viewUserModal.accountStatus} size="sm" />
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  {viewUserModal.accountStatus !== 'verified' && (
                    <button
                      onClick={() => {
                        updateUserStatus(viewUserModal.participantId, 'verified');
                        setViewUserModal(null);
                      }}
                      className="touch-btn px-4 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold rounded-xl"
                    >
                      Approve & Verify
                    </button>
                  )}
                  {viewUserModal.accountStatus === 'pending_verification' && (
                    <button
                      onClick={() => {
                        setConfirmState({
                          user: viewUserModal,
                          status: 'rejected',
                          reason: 'Verification documents insufficient',
                          title: `Reject ${viewUserModal.fullName}?`,
                          message: 'The registration will be rejected and recorded in the audit trail.',
                          label: 'Reject',
                          closeView: true,
                        });
                      }}
                      className="touch-btn px-4 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-bold rounded-xl"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmState && (
        <div className="modal-backdrop" style={{ zIndex: 60 }}>
          <div className="modal-panel max-w-sm w-full p-5 sm:p-6" role="alertdialog" aria-modal="true">
            <h3 className="text-base font-bold text-slate-900 mb-2 break-words">{confirmState.title}</h3>
            <p className="text-sm text-slate-600 mb-5">{confirmState.message}</p>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="touch-btn px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100 active:bg-slate-200 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateUserStatus(confirmState.user.participantId, confirmState.status, confirmState.reason);
                  if (confirmState.closeView) setViewUserModal(null);
                  setConfirmState(null);
                }}
                className="touch-btn px-4 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs rounded-xl"
              >
                {confirmState.label}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
