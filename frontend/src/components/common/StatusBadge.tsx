import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, XCircle, ShieldCheck, ShieldAlert } from 'lucide-react';
import { QCStatus, AccountStatus, TransferStatus } from '../../types';

interface StatusBadgeProps {
  type: 'qc' | 'account' | 'transfer' | 'role';
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, status, size = 'md' }) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1 max-w-full',
    md: 'text-xs sm:text-[13px] px-2.5 py-1 gap-1.5 font-medium max-w-full',
    lg: 'text-sm px-3 py-1.5 gap-2 font-semibold max-w-full',
  }[size];

  if (type === 'qc') {
    const qc = status as QCStatus;
    if (qc === 'PASSED') {
      return (
        <span className={`inline-flex items-center text-left break-words rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 ${sizeClasses}`}>
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
          QC PASSED
        </span>
      );
    }
    if (qc === 'PENDING') {
      return (
        <span className={`inline-flex items-center text-left break-words rounded-full bg-amber-50 text-amber-700 border border-amber-200 ${sizeClasses}`}>
          <Clock className="w-3.5 h-3.5 shrink-0 text-amber-600 animate-spin" />
          QC PENDING
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center text-left break-words rounded-full bg-rose-50 text-rose-700 border border-rose-200 ${sizeClasses}`}>
        <XCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
        QC FAILED
      </span>
    );
  }

  if (type === 'account') {
    const acc = status as AccountStatus;
    if (acc === 'verified') {
      return (
        <span className={`inline-flex items-center text-left break-words rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 ${sizeClasses}`}>
          <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
          Verified
        </span>
      );
    }
    if (acc === 'pending_verification') {
      return (
        <span className={`inline-flex items-center text-left break-words rounded-full bg-amber-50 text-amber-700 border border-amber-200 ${sizeClasses}`}>
          <Clock className="w-3.5 h-3.5 shrink-0 text-amber-600" />
          Pending Verification
        </span>
      );
    }
    if (acc === 'suspended') {
      return (
        <span className={`inline-flex items-center text-left break-words rounded-full bg-slate-100 text-slate-700 border border-slate-300 ${sizeClasses}`}>
          <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-slate-600" />
          Suspended
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center text-left break-words rounded-full bg-rose-50 text-rose-700 border border-rose-200 ${sizeClasses}`}>
        <XCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
        Rejected
      </span>
    );
  }

  if (type === 'transfer') {
    const trf = status as TransferStatus;
    if (trf === 'RECEIVED') {
      return (
        <span className={`inline-flex items-center text-left break-words rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 ${sizeClasses}`}>
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
          Received & Verified
        </span>
      );
    }
    if (trf === 'DISPATCHED') {
      return (
        <span className={`inline-flex items-center text-left break-words rounded-full bg-blue-50 text-blue-700 border border-blue-200 ${sizeClasses}`}>
          <Clock className="w-3.5 h-3.5 shrink-0 text-blue-600" />
          In Transit / Awaiting
        </span>
      );
    }
    if (trf === 'REJECTED') {
      return (
        <span className={`inline-flex items-center text-left break-words rounded-full bg-rose-50 text-rose-700 border border-rose-200 ${sizeClasses}`}>
          <XCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
          Transfer Rejected
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center text-left break-words rounded-full bg-slate-100 text-slate-600 border border-slate-200 ${sizeClasses}`}>
        Cancelled
      </span>
    );
  }

  // Role tag
  return (
    <span className={`inline-flex items-center text-left break-words rounded-md bg-slate-100 text-slate-800 font-medium capitalize ${sizeClasses}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
};
