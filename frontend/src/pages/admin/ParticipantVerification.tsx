import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  User,
  Phone,
  Mail,
  FileText,
  MapPin,
  CreditCard,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserParticipant } from '../../types';

export const ParticipantVerification: React.FC = () => {
  const { users, updateUserStatus } = useAuth();
  const [rejectingUser, setRejectingUser] = useState<UserParticipant | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const pendingParticipants = users.filter((u) => u.accountStatus === 'pending_verification');

  const handleApprove = (participantId: string) => {
    updateUserStatus(participantId, 'verified');
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rejectingUser) {
      updateUserStatus(
        rejectingUser.participantId,
        'rejected',
        rejectionReason || 'Registration documents or credentials could not be verified.'
      );
      setRejectingUser(null);
      setRejectionReason('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words">
            Participant Verification Desk
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review and approve registration requests for distributors, dealers, and intermediary participants
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-amber-100 text-amber-800 text-xs font-bold rounded-xl flex items-center gap-1.5 border border-amber-200">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>{pendingParticipants.length} Pending Approval</span>
          </span>
        </div>
      </div>

      {/* Main Content */}
      {pendingParticipants.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-12 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">
            All Verification Requests Processed
          </h3>
          <p className="text-xs text-slate-500">
            There are currently no participants awaiting administrator verification. All business entities in the network are verified.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {pendingParticipants.map((participant) => (
            <div
              key={participant.participantId}
              className="bg-white rounded-2xl shadow-sm border border-amber-200 hover:border-amber-300 transition-all p-4 sm:p-6 space-y-4 min-w-0"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold font-mono text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    {participant.participantId}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1 break-words">
                    {participant.fullName}
                  </h3>
                  <p className="text-xs text-slate-500 break-words">{participant.organizationName}</p>
                </div>
                <span className="px-2.5 py-1 bg-brand-mint text-brand-dark rounded-lg text-[11px] sm:text-xs font-bold uppercase tracking-wider shrink-0">
                  {participant.participantType.replace('_', ' ')}
                </span>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
                <div className="flex items-center gap-2 min-w-0">
                  <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{participant.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span>{participant.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="font-mono">{participant.cnic || 'CNIC: Not provided'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span>{participant.city}</span>
                </div>
              </div>

              {/* Physical Address */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">
                  Business Location
                </span>
                <p className="text-slate-700 mt-0.5 break-words">{participant.businessAddress}</p>
              </div>

              {/* Uploaded Documents */}
              {participant.registrationDocUrl && (
                <div className="flex items-center justify-between p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span className="font-medium">Business License Document Attached</span>
                  </div>
                  <span className="text-[11px] font-bold text-blue-700 underline">
                    Attached
                  </span>
                </div>
              )}

              {/* Verification Actions */}
              <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 border-t border-slate-100">
                <button
                  onClick={() => setRejectingUser(participant)}
                  className="px-4 py-2 min-h-[44px] justify-center border border-slate-300 active:bg-rose-100 hover:bg-rose-50 hover:border-rose-300 text-slate-700 hover:text-rose-700 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject</span>
                </button>
                <button
                  onClick={() => handleApprove(participant.participantId)}
                  className="px-5 py-2 min-h-[44px] justify-center bg-emerald-600 active:bg-emerald-700 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl transition-all shadow hover:shadow-md flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Approve & Verify</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Modal */}
      {rejectingUser && (
        <div className="modal-backdrop">
          <div className="modal-panel max-w-md w-full p-5 sm:p-6">
            <h3 className="text-base font-bold text-slate-900 mb-2">
              Reject Registration: {rejectingUser.fullName}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Please enter the reason for rejecting this participant. This explanation will be recorded in the audit trail.
            </p>
            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <textarea
                required
                rows={4}
                placeholder="e.g. Incomplete business address or invalid national tax / dealer license number."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-rose-500"
              />
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectingUser(null)}
                  className="touch-btn px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100 active:bg-slate-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="touch-btn px-4 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs rounded-xl"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
