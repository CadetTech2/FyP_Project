import React, { useState } from 'react';
import {
  Settings2,
  Plus,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ShieldAlert,
  HelpCircle,
  Sliders,
  Layers,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  RefreshCw,
  Warehouse
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { IntermediaryTypeConfig } from '../../types';

export const SupplyChainConfigPage: React.FC = () => {
  const {
    intermediaryTypes,
    addIntermediaryType,
    toggleIntermediaryTypeActive,
    supplyChainRules,
    updateSupplyChainRule,
    addSupplyChainRule
  } = useData();

  const [addTypeModalOpen, setAddTypeModalOpen] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeKey, setNewTypeKey] = useState('');
  const [newTypeDescription, setNewTypeDescription] = useState('');
  const [notification, setNotification] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ title: string; message: string; label: string; run: () => void } | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAddTypeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTypeName.trim() || !newTypeKey.trim()) return;

    addIntermediaryType({
      typeName: newTypeName.trim(),
      categoryKey: newTypeKey.trim().toLowerCase().replace(/\s+/g, '_'),
      description: newTypeDescription.trim(),
      isSystemDefault: false,
      isActive: true,
      orderIndex: intermediaryTypes.length + 1,
      iconName: 'Warehouse',
    });

    // Also add default rule: allowed from manufacturer
    addSupplyChainRule(
      'manufacturer',
      newTypeKey.trim().toLowerCase().replace(/\s+/g, '_'),
      true,
      `Auto-generated dispatch route to ${newTypeName}`
    );

    setAddTypeModalOpen(false);
    setNewTypeName('');
    setNewTypeKey('');
    setNewTypeDescription('');
    showNotification(`Added new tier: "${newTypeName}"!`);
  };

  const doToggleRule = (rule: { ruleId: string; senderType: string; receiverType: string; isAllowed: boolean }) => {
    updateSupplyChainRule(rule.ruleId, !rule.isAllowed);
    showNotification(
      `Route ${rule.senderType} → ${rule.receiverType} is now ${!rule.isAllowed ? 'PERMITTED' : 'BLOCKED'}`
    );
  };

  const toggleRule = (rule: { ruleId: string; senderType: string; receiverType: string; isAllowed: boolean }) => {
    if (rule.isAllowed) {
      setConfirmAction({
        title: 'Disable this route?',
        message: `Dispatch from ${rule.senderType.replace(/_/g, ' ')} to ${rule.receiverType.replace(/_/g, ' ')} will be blocked.`,
        label: 'Disable Route',
        run: () => doToggleRule(rule),
      });
    } else {
      doToggleRule(rule);
    }
  };

  // Quick Preset Handlers
  const applyPresetStandard5Tier = () => {
    supplyChainRules.forEach((r) => {
      if (r.senderType === 'manufacturer' && r.receiverType === 'distributor') updateSupplyChainRule(r.ruleId, true);
      if (r.senderType === 'distributor' && r.receiverType === 'sub_distributor') updateSupplyChainRule(r.ruleId, true);
      if (r.senderType === 'sub_distributor' && r.receiverType === 'dealer') updateSupplyChainRule(r.ruleId, true);
      if (r.senderType === 'dealer' && r.receiverType === 'farmer') updateSupplyChainRule(r.ruleId, true);
      if (r.senderType === 'distributor' && r.receiverType === 'dealer') updateSupplyChainRule(r.ruleId, false);
      if (r.senderType === 'manufacturer' && r.receiverType === 'dealer') updateSupplyChainRule(r.ruleId, false);
    });
    showNotification('Applied: Standard 5-Tier Hierarchy (Mfg → Dist → Sub-Dist → Dealer → Farmer)');
  };

  const applyPresetBypassSubDistributor = () => {
    // Enable Distributor -> Dealer bypass directly
    addSupplyChainRule('distributor', 'dealer', true, 'Direct distributor to retail dealer transfer (Sub-distributor bypassed)');
    showNotification('Applied: 4-Tier Hierarchy (Mfg → Dist → Dealer → Farmer, Sub-Distributor Bypassed)');
  };

  const applyPresetDirectMfgToDealer = () => {
    addSupplyChainRule('manufacturer', 'dealer', true, 'Direct factory dispatch to authorized dealer');
    showNotification('Enabled: Direct Factory-to-Dealer Dispatch (Manufacturer → Dealer)');
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words">
              Supply Chain Configuration
            </h1>
            <span className="px-2 py-0.5 rounded bg-brand text-brand-mint text-[10px] font-extrabold uppercase">
              Dynamic Architecture
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Configure dynamic hierarchy tiers, permitted transfer routes, direct bypasses, and validation rules
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAddTypeModalOpen(true)}
            className="w-full sm:w-auto justify-center min-h-[44px] active:scale-[0.98] px-4 py-2 bg-brand hover:bg-brand-medium text-white font-bold text-xs rounded-xl transition-all shadow flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Intermediary Category</span>
          </button>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div role="status" className="p-4 rounded-xl break-words bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Quick Presets Bar */}
      <div className="bg-gradient-to-r from-slate-900 to-brand-dark p-4 sm:p-6 rounded-2xl text-white shadow-md">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">
          <Sparkles className="w-4 h-4" />
          <span>Quick Hierarchy Presets</span>
        </div>
        <h3 className="text-lg font-bold">One-Click Supply Chain Reconfiguration</h3>
        <p className="text-xs text-slate-300 max-w-2xl mt-1 mb-4">
          Demonstrate that the same system and Batch IDs can dynamically route through different numbers of tiers without code changes.
        </p>

        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          <button
            onClick={applyPresetStandard5Tier}
            className="px-3.5 py-2 min-h-[44px] text-left sm:text-center active:opacity-70 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-semibold text-white transition-colors"
          >
            Standard 5-Tier (Mfg → Dist → Sub-Dist → Dealer → Farmer)
          </button>
          <button
            onClick={applyPresetBypassSubDistributor}
            className="px-3.5 py-2 min-h-[44px] text-left sm:text-center active:opacity-70 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 rounded-xl text-xs font-bold text-emerald-300 transition-colors"
          >
            Bypass Sub-Distributor (Mfg → Dist → Dealer → Farmer)
          </button>
          <button
            onClick={applyPresetDirectMfgToDealer}
            className="px-3.5 py-2 min-h-[44px] text-left sm:text-center active:opacity-70 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/40 rounded-xl text-xs font-bold text-blue-300 transition-colors"
          >
            Enable Direct Factory-to-Dealer Dispatch
          </button>
        </div>
      </div>

      {/* Section 1: Intermediary Categories */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2 mb-4">
          <div>
            <h2 className="text-base font-black text-slate-900">
              Registered Intermediary Categories
            </h2>
            <p className="text-xs text-slate-500">
              Deactivating a category immediately blocks new dispatches while strictly preserving all historical records.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500">
            {intermediaryTypes.filter((t) => t.isActive).length} of {intermediaryTypes.length} Active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {intermediaryTypes.map((type) => (
            <div
              key={type.typeId}
              className={`p-4 rounded-xl border transition-all ${
                type.isActive
                  ? 'border-slate-200 bg-white hover:border-brand-medium shadow-sm'
                  : 'border-slate-200 bg-slate-50/80 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <h4 className="font-bold text-sm text-slate-900 break-words">{type.typeName}</h4>
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                    Key: {type.categoryKey}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const doToggle = () => {
                      toggleIntermediaryTypeActive(type.typeId);
                      showNotification(`${type.typeName} ${type.isActive ? 'Deactivated' : 'Activated'}`);
                    };
                    if (type.isActive) {
                      setConfirmAction({
                        title: `Deactivate ${type.typeName}?`,
                        message: 'This immediately blocks new dispatches for this category. Historical records are preserved.',
                        label: 'Deactivate',
                        run: doToggle,
                      });
                    } else {
                      doToggle();
                    }
                  }}
                  className={`text-xs font-bold px-3 min-h-[44px] min-w-[72px] shrink-0 rounded-lg transition-colors active:scale-95 ${
                    type.isActive
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                      : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                  }`}
                >
                  {type.isActive ? 'Active' : 'Disabled'}
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-2 break-words">{type.description}</p>
              <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-400">
                <span>{type.isSystemDefault ? 'System Core' : 'Custom Category'}</span>
                <span>Stage Order: #{type.orderIndex}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Route Transfer Permission Matrix */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
        <div className="pb-4 border-b border-slate-100 mb-4">
          <h2 className="text-base font-black text-slate-900 break-words">
            Transfer Route Permission Matrix (Dynamic Validation Rules)
          </h2>
          <p className="text-xs text-slate-500">
            Rules configured here are dynamically validated during stock dispatch. If a route is disabled, dispatch is blocked with an alert.
          </p>
        </div>

        <div className="hidden md:block table-scroll">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Upstream Sender</th>
                <th className="py-3 px-4 text-center">Flow</th>
                <th className="py-3 px-4">Downstream Receiver</th>
                <th className="py-3 px-4">Description / Business Context</th>
                <th className="py-3 px-4 text-center">Permitted Status</th>
                <th className="py-3 px-4 text-center">Toggle Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {supplyChainRules.map((rule) => {
                const sender = intermediaryTypes.find((t) => t.categoryKey === rule.senderType);
                const receiver = intermediaryTypes.find((t) => t.categoryKey === rule.receiverType);

                return (
                  <tr key={rule.ruleId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {sender ? sender.typeName : rule.senderType.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-400 font-bold">
                      <ArrowRight className="w-4 h-4 mx-auto text-emerald-600" />
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {receiver ? receiver.typeName : rule.receiverType.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-medium">{rule.notes || 'Configured transfer rule'}</td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          rule.isAllowed
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {rule.isAllowed ? 'Allowed' : 'Blocked'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => toggleRule(rule)}
                        className={`px-3 py-1.5 min-h-[44px] rounded-xl font-bold text-xs transition-colors shadow-sm active:scale-95 ${
                          rule.isAllowed
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                            : 'bg-emerald-600 text-white hover:bg-emerald-500'
                        }`}
                      >
                        {rule.isAllowed ? 'Disable Route' : 'Enable Route'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="md:hidden space-y-3">
          {supplyChainRules.map((rule) => {
            const sender = intermediaryTypes.find((t) => t.categoryKey === rule.senderType);
            const receiver = intermediaryTypes.find((t) => t.categoryKey === rule.receiverType);
            return (
              <div key={rule.ruleId} className="border border-slate-200 rounded-xl p-3 space-y-3 min-w-0">
                <div className="flex items-center gap-2 flex-wrap text-xs font-bold text-slate-900">
                  <span className="break-words">{sender ? sender.typeName : rule.senderType.replace('_', ' ')}</span>
                  <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="break-words">{receiver ? receiver.typeName : rule.receiverType.replace('_', ' ')}</span>
                  <span
                    className={`ml-auto px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      rule.isAllowed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {rule.isAllowed ? 'Allowed' : 'Blocked'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 break-words">{rule.notes || 'Configured transfer rule'}</p>
                <button
                  type="button"
                  onClick={() => toggleRule(rule)}
                  className={`w-full min-h-[44px] px-3 rounded-xl font-bold text-xs transition-colors active:scale-[0.98] ${
                    rule.isAllowed
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {rule.isAllowed ? 'Disable Route' : 'Enable Route'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {confirmAction && (
        <div className="modal-backdrop">
          <div className="modal-panel max-w-sm w-full p-5 sm:p-6" role="alertdialog" aria-modal="true">
            <h3 className="text-base font-bold text-slate-900 mb-2">{confirmAction.title}</h3>
            <p className="text-sm text-slate-600 mb-5">{confirmAction.message}</p>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="touch-btn px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100 active:bg-slate-200 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmAction.run();
                  setConfirmAction(null);
                }}
                className="touch-btn px-4 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs rounded-xl"
              >
                {confirmAction.label}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Intermediary Type Modal */}
      {addTypeModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel max-w-md w-full p-5 sm:p-6">
            <h3 className="text-base font-bold text-slate-900 mb-2">
              Add New Intermediary Category
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Introduce a new supply chain participant category (e.g. Regional Depot, Wholesale Cooperative).
            </p>

            <form onSubmit={handleAddTypeSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Category Display Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Agricultural Cooperative"
                  value={newTypeName}
                  onChange={(e) => {
                    setNewTypeName(e.target.value);
                    if (!newTypeKey) {
                      setNewTypeKey(e.target.value.toLowerCase().replace(/\s+/g, '_'));
                    }
                  }}
                  className="w-full min-h-[44px] p-2.5 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  System Machine Key *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ag_cooperative"
                  value={newTypeKey}
                  onChange={(e) => setNewTypeKey(e.target.value)}
                  className="w-full min-h-[44px] p-2.5 border border-slate-300 rounded-xl text-base sm:text-sm font-mono focus:ring-2 focus:ring-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Role Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Describe participant function in the distribution chain..."
                  value={newTypeDescription}
                  onChange={(e) => setNewTypeDescription(e.target.value)}
                  className="w-full min-h-[44px] p-2.5 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-brand"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddTypeModalOpen(false)}
                  className="touch-btn px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100 active:bg-slate-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="touch-btn px-4 bg-brand hover:bg-brand-medium active:opacity-80 text-white font-bold text-xs rounded-xl shadow"
                >
                  Register Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
