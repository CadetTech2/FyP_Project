import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Truck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Boxes,
  Layers,
  Building2,
  User,
  ShieldAlert,
  Calendar,
  FileText
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';

export const DispatchStockPage: React.FC = () => {
  const {
    inventory,
    batches,
    dispatchStock,
    isTransferAllowed,
    getParticipantInventory
  } = useData();
  const { currentUser, users } = useAuth();
  const navigate = useNavigate();

  // Active participant inventory
  const myInventory = currentUser ? getParticipantInventory(currentUser.participantId) : [];

  // Form State
  const [selectedBatchId, setSelectedBatchId] = useState<string>(myInventory[0]?.batchId || '');
  const [receiverId, setReceiverId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(0);
  const [vehicleNo, setVehicleNo] = useState('MWA-8841 (Standard Freight Carrier)');
  const [driverName, setDriverName] = useState('Abdul Ghafoor');
  const [driverPhone, setDriverPhone] = useState('+92 301 2345678');
  const [notes, setNotes] = useState('Dispatched with intact tamper-evident Vanguard seal tags.');

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{ transferId: string; batchId: string } | null>(null);

  // Active selected inventory item & batch
  const selectedInvItem = myInventory.find((i) => i.batchId === selectedBatchId) || myInventory[0];
  const activeBatch = selectedInvItem ? batches.find((b) => b.batchId === selectedInvItem.batchId) : null;
  const availableStock = selectedInvItem ? selectedInvItem.availableQuantity : 0;

  // Filter eligible recipients based on dynamic supply chain rules
  const eligibleReceivers = users.filter((u) => {
    if (!currentUser) return false;
    if (u.participantId === currentUser.participantId) return false; // cannot send to self
    if (u.accountStatus !== 'verified') return false; // must be verified

    // Dynamic rule check: is sender's type allowed to send to receiver's type?
    return isTransferAllowed(currentUser.participantType, u.participantType);
  });

  const selectedReceiver = users.find((u) => u.participantId === receiverId);
  const qcBlocked = Boolean(activeBatch && activeBatch.qcStatus !== 'PASSED');
  const stepValid = (n: number) =>
    n === 1 ? Boolean(selectedBatchId) && !qcBlocked
    : n === 2 ? Boolean(receiverId)
    : n === 3 ? quantity > 0 && quantity <= availableStock
    : true;
  const goNext = () => {
    if (stepValid(step) && step < 4) setStep((step + 1) as 1 | 2 | 3 | 4);
  };
  const goBack = () => {
    if (step > 1) setStep((step - 1) as 1 | 2 | 3 | 4);
  };
  const stepLabels = ['Batch', 'Recipient', 'Quantity', 'Review'];
  const sec = (n: number) => `${step === n ? 'block' : 'hidden'} lg:block`;

  const handleDispatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    // UI-only: on phones, Enter advances the wizard instead of submitting early
    if (step < 4 && !window.matchMedia('(min-width: 1024px)').matches) {
      goNext();
      return;
    }

    if (!currentUser) {
      setErrorMsg('You must be logged in to dispatch stock.');
      return;
    }

    if (!selectedBatchId) {
      setErrorMsg('Please select a product batch to dispatch.');
      return;
    }

    const receiver = users.find((u) => u.participantId === receiverId);
    if (!receiver) {
      setErrorMsg('Please select a verified recipient from the approved supply chain directory.');
      return;
    }

    if (quantity <= 0 || quantity > availableStock) {
      setErrorMsg(`Invalid quantity. You can dispatch between 1 and ${availableStock} units.`);
      return;
    }

    setSubmitting(true);
    const result = await dispatchStock({
      batchId: selectedBatchId,
      sender: currentUser,
      receiver,
      quantity,
      vehicleNo,
      driverName,
      driverPhone,
      notes,
    });

    setSubmitting(false);
    if (result.success && result.transferId) {
      setSuccessResult({
        transferId: result.transferId,
        batchId: selectedBatchId,
      });
    } else {
      setErrorMsg(result.message || 'Dispatch failed.');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words">
            Dispatch Stock & Shipments
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Initiate outbound product transfer to an authorized, verified downstream supply chain participant
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Link
            to="/inventory"
            className="w-full sm:w-auto min-h-[44px] justify-center px-3.5 py-2 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 font-bold text-sm rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>My Inventory ({myInventory.length} batches)</span>
          </Link>
        </div>
      </div>

      {/* Success View */}
      {successResult ? (
        <div className="bg-white rounded-2xl shadow-sm border border-emerald-200 p-5 sm:p-8 text-center animate-in zoom-in-95" role="status">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-1">Stock Successfully Dispatched!</h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-6">
            The transfer transaction has been created in transit. The recipient must scan the batch QR code to accept the shipment and confirm receipt.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 max-w-md mx-auto mb-6 text-left text-sm space-y-2">
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Transfer ID:</span>
              <span className="font-mono font-bold text-brand break-all text-right">{successResult.transferId}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Batch ID:</span>
              <span className="font-mono font-bold text-slate-800 break-all text-right">{successResult.batchId}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Quantity Dispatched:</span>
              <span className="font-bold text-slate-900">{quantity.toLocaleString()} Bags</span>
            </div>
            <div className="flex justify-between items-center gap-3">
              <span className="text-slate-500">Status:</span>
              <StatusBadge type="transfer" status="DISPATCHED" size="sm" />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3">
            <Link
              to={`/trace/${encodeURIComponent(successResult.batchId)}`}
              className="min-h-[48px] px-5 py-2.5 bg-brand hover:bg-brand-medium active:scale-[0.98] text-white font-bold text-sm rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
            >
              <span>View Batch Journey</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              onClick={() => {
                setSuccessResult(null);
                setQuantity(0);
                setStep(1);
              }}
              className="min-h-[48px] px-5 py-2.5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 font-bold text-sm rounded-xl transition-colors"
            >
              Dispatch Another Batch
            </button>
          </div>
        </div>
      ) : (
        /* Dispatch Form */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-slate-900 text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-brand-medium/50 flex items-center justify-center text-brand-mint flex-shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm sm:text-base">Outbound Dispatch Form</h3>
                <p className="text-[11px] sm:text-xs text-slate-300">
                  Transfers are governed by active dynamic supply-chain configuration rules
                </p>
              </div>
            </div>
            <div className="sm:text-right min-w-0">
              <span className="text-[10px] text-slate-400 block uppercase">Sender Identity</span>
              <span className="font-bold text-xs text-brand-mint break-words">
                {currentUser?.fullName} ({currentUser?.participantId})
              </span>
            </div>
          </div>

          {errorMsg && (
            <div className="m-4 sm:m-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm flex items-start gap-3" role="alert">
              <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-bold">Dispatch Validation Blocked:</p>
                <p className="mt-0.5 break-words">{errorMsg}</p>
              </div>
            </div>
          )}

          {myInventory.length === 0 ? (
            <div className="p-6 sm:p-12 text-center">
              <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <Boxes className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-1">No Stock Available in Your Inventory</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto mb-6">
                You currently do not have any received batches in your active inventory to dispatch. You must receive stock first via QR scan.
              </p>
              <Link
                to="/receive"
                className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 bg-brand hover:bg-brand-medium text-white font-bold text-sm rounded-xl shadow transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Go to Receive Shipments</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleDispatchSubmit} className="p-4 sm:p-8 space-y-5 sm:space-y-6">
              {/* Mobile stepper */}
              <ol className="flex lg:hidden items-center gap-1" aria-label="Dispatch steps">
                {stepLabels.map((label, i) => {
                  const n = i + 1;
                  const done = step > n;
                  const active = step === n;
                  return (
                    <li key={label} className="flex-1 min-w-0">
                      <div className={`h-1.5 rounded-full ${done || active ? 'bg-brand' : 'bg-slate-200'}`} />
                      <p className={`mt-1 text-[10px] sm:text-xs truncate text-center ${active ? 'font-black text-brand' : done ? 'font-semibold text-slate-700' : 'text-slate-400'}`}>
                        {n}. {label}
                      </p>
                    </li>
                  );
                })}
              </ol>

              {/* Step 1: Select Batch */}
              <div className={sec(1)}>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  1. Select Product Batch from Available Inventory *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {myInventory.map((item) => {
                    const batch = batches.find((b) => b.batchId === item.batchId);
                    const isSelected = selectedBatchId === item.batchId;

                    return (
                      <button
                        type="button"
                        key={item.inventoryId}
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedBatchId(item.batchId);
                          setQuantity(Math.min(quantity || 500, item.availableQuantity));
                        }}
                        className={`p-4 min-h-[44px] rounded-xl border text-left w-full min-w-0 transition-all active:scale-[0.99] ${
                          isSelected
                            ? 'border-brand bg-brand-mint/20 ring-2 ring-brand'
                            : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-mono font-bold text-xs text-brand break-all">{item.batchId}</span>
                          {batch && <StatusBadge type="qc" status={batch.qcStatus} size="sm" />}
                        </div>
                        <h4 className="font-bold text-sm text-slate-900 break-words">{item.productName}</h4>
                        <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                          <span className="text-slate-500">Available:</span>
                          <span className="font-black text-emerald-700">
                            {item.availableQuantity.toLocaleString()} {item.unit}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {qcBlocked && activeBatch && (
                  <div className="mt-3 p-4 bg-rose-50 border border-rose-300 rounded-xl text-rose-800 text-sm flex items-start gap-3" role="alert">
                    <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="font-bold uppercase">Dispatch Prohibited:</span> Batch QC status is{' '}
                      <span className="font-extrabold">{activeBatch.qcStatus}</span>. Under Vanguard regulatory policy, only batches certified as QC PASSED can be released.
                    </div>
                  </div>
                )}
              </div>

              {/* Step 2: Select Recipient */}
              <div className={sec(2)}>
                <label htmlFor="dispatch-recipient" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  2. Select Authorized Recipient Participant *
                </label>
                {eligibleReceivers.length === 0 ? (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm">
                    <p className="font-bold">No eligible recipient categories found.</p>
                    <p className="mt-1">
                      Your tier role is <span className="font-bold capitalize">{currentUser?.participantType.replace('_', ' ')}</span>. Under current supply chain configuration rules, there are no downstream participants configured. An administrator can enable routes in Supply Chain Configuration.
                    </p>
                  </div>
                ) : (
                  <select
                    id="dispatch-recipient"
                    required
                    value={receiverId}
                    onChange={(e) => setReceiverId(e.target.value)}
                    className="w-full h-12 px-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-brand min-w-0"
                  >
                    <option value="">-- Choose verified downstream participant --</option>
                    {eligibleReceivers.map((rec) => (
                      <option key={rec.participantId} value={rec.participantId}>
                        {rec.organizationName || rec.fullName} ({rec.participantId}) — {rec.participantType.replace('_', ' ').toUpperCase()} ({rec.city})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Step 3: Quantity + logistics */}
              <div className={`${sec(3)} space-y-5 sm:space-y-6`}>
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
                    <label htmlFor="dispatch-qty" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      3. Dispatch Quantity (Bags / Units) *
                    </label>
                    <span className="text-xs text-slate-500">
                      Max Available: <span className="font-bold text-emerald-700">{availableStock.toLocaleString()}</span>
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      id="dispatch-qty"
                      type="number"
                      inputMode="numeric"
                      required
                      min={1}
                      max={availableStock}
                      value={quantity || ''}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      placeholder={`Enter quantity (1 - ${availableStock})...`}
                      className="w-full h-12 pl-3 pr-16 bg-slate-50 border border-slate-300 rounded-xl text-base font-bold text-slate-900 focus:ring-2 focus:ring-brand"
                    />
                    <div className="absolute right-3 top-0 h-12 flex items-center text-xs font-bold text-slate-400 pointer-events-none">
                      {selectedInvItem?.unit || 'Bags'}
                    </div>
                  </div>
                  {quantity > availableStock && (
                    <p className="mt-1 text-xs font-semibold text-rose-600">Exceeds available stock ({availableStock.toLocaleString()}).</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="min-w-0">
                    <label htmlFor="dispatch-vehicle" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Vehicle / Carrier No.
                    </label>
                    <input
                      id="dispatch-vehicle"
                      type="text"
                      autoComplete="off"
                      autoCapitalize="characters"
                      value={vehicleNo}
                      onChange={(e) => setVehicleNo(e.target.value)}
                      placeholder="e.g. MWA-4592"
                      className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="dispatch-driver" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Driver Name
                    </label>
                    <input
                      id="dispatch-driver"
                      type="text"
                      autoComplete="name"
                      value={driverName}
                      onChange={(e) => setDriverName(e.target.value)}
                      placeholder="e.g. Aslam Khan"
                      className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="dispatch-phone" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Driver Mobile
                    </label>
                    <input
                      id="dispatch-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={driverPhone}
                      onChange={(e) => setDriverPhone(e.target.value)}
                      placeholder="+92 301 5554321"
                      className="w-full h-11 px-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="dispatch-notes" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Shipment Notes &amp; Waybill Instructions
                  </label>
                  <textarea
                    id="dispatch-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                  />
                </div>
              </div>

              {/* Step 4: Review & Confirm */}
              <div className={`${step === 4 ? 'block' : 'hidden'} lg:block`}>
                <div className="rounded-2xl border-2 border-brand/30 bg-brand-mint/10 p-4 sm:p-5">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-brand" /> 4. Review &amp; Confirm Dispatch
                  </h4>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                    <div className="min-w-0 flex justify-between sm:block gap-3">
                      <dt className="text-xs text-slate-500">Batch</dt>
                      <dd className="font-mono font-bold text-brand break-all text-right sm:text-left">{selectedBatchId || '—'}</dd>
                    </div>
                    <div className="min-w-0 flex justify-between sm:block gap-3">
                      <dt className="text-xs text-slate-500">Product</dt>
                      <dd className="font-bold text-slate-900 break-words text-right sm:text-left">{selectedInvItem?.productName || '—'}</dd>
                    </div>
                    <div className="min-w-0 flex justify-between sm:block gap-3">
                      <dt className="text-xs text-slate-500">Recipient</dt>
                      <dd className="font-bold text-slate-900 break-words text-right sm:text-left">
                        {selectedReceiver ? `${selectedReceiver.organizationName || selectedReceiver.fullName} (${selectedReceiver.participantId})` : 'Not selected'}
                      </dd>
                    </div>
                    <div className="min-w-0 flex justify-between sm:block gap-3">
                      <dt className="text-xs text-slate-500">Quantity</dt>
                      <dd className="font-black text-slate-900">{quantity > 0 ? `${quantity.toLocaleString()} ${selectedInvItem?.unit || 'Bags'}` : '—'}</dd>
                    </div>
                    <div className="min-w-0 flex justify-between sm:block gap-3">
                      <dt className="text-xs text-slate-500">Vehicle</dt>
                      <dd className="font-semibold text-slate-800 break-words text-right sm:text-left">{vehicleNo || '—'}</dd>
                    </div>
                    <div className="min-w-0 flex justify-between sm:block gap-3">
                      <dt className="text-xs text-slate-500">Driver</dt>
                      <dd className="font-semibold text-slate-800 break-words text-right sm:text-left">{driverName || '—'} {driverPhone && `· ${driverPhone}`}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex flex-col-reverse sm:flex-row gap-3">
                  <Link
                    to="/inventory"
                    className="min-h-[44px] flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900 active:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </Link>
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={goBack}
                      className="lg:hidden min-h-[48px] px-4 py-2.5 bg-slate-100 active:bg-slate-300 text-slate-800 font-bold text-sm rounded-xl"
                    >
                      Back
                    </button>
                  )}
                </div>

                {step < 4 && (
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={!stepValid(step)}
                    className="lg:hidden w-full sm:w-auto min-h-[48px] px-6 py-3 bg-brand active:bg-brand-medium text-white font-extrabold text-sm rounded-xl shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    !selectedBatchId ||
                    !receiverId ||
                    quantity <= 0 ||
                    quantity > availableStock ||
                    qcBlocked
                  }
                  className={`${step === 4 ? 'flex' : 'hidden'} lg:flex w-full sm:w-auto min-h-[48px] px-6 py-3 bg-brand hover:bg-brand-medium active:scale-[0.98] text-white font-extrabold text-sm rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed items-center justify-center gap-2`}
                >
                  <Truck className="w-4 h-4" />
                  <span>{submitting ? 'Dispatching…' : 'Generate Transfer & Confirm Dispatch'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
