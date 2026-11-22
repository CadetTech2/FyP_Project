import React, { useState } from 'react';
import { Package, Plus, Search, CheckCircle2, ShieldCheck, Layers, FileText } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Product } from '../../types';

export const ProductManagement: React.FC = () => {
  const { products, addProduct } = useData();
  const [modalOpen, setModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    productName: '',
    productCode: '',
    category: 'Nitrogenous Fertilizer',
    description: '',
    packagingType: '50kg Woven Polypropylene Bag with Inner Moisture Barrier',
    packageWeight: 50,
    packageUnit: 'kg' as 'kg' | 'tons' | 'bags',
    manufacturerName: 'Vanguard Fertilizers Ltd.',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.productName.trim() || !formData.productCode.trim()) return;

    const newId = addProduct({
      ...formData,
      productCode: formData.productCode.toUpperCase().trim(),
    });

    setModalOpen(false);
    setNotification(`Product "${formData.productName}" successfully registered! ID: ${newId}`);
    setTimeout(() => setNotification(null), 3000);

    setFormData({
      productName: '',
      productCode: '',
      category: 'Nitrogenous Fertilizer',
      description: '',
      packagingType: '50kg Woven Polypropylene Bag with Inner Moisture Barrier',
      packageWeight: 50,
      packageUnit: 'kg',
      manufacturerName: 'Vanguard Fertilizers Ltd.',
    });
  };

  const filteredProducts = products.filter(
    (p) =>
      p.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 min-w-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight break-words">
            Fertilizer Product Catalog
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Standard specifications, formulations, packaging standards, and active SKU master records
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="touch-btn w-full sm:w-auto bg-brand hover:bg-brand-medium active:bg-brand-dark text-white font-bold text-sm shadow"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Product</span>
        </button>
      </div>

      {notification && (
        <div className="p-3 sm:p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-start gap-2 break-words" role="status">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{notification}</span>
        </div>
      )}

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <div className="relative w-full sm:max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          <input
            type="text"
            placeholder="Search products by code or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand focus:border-brand"
          />
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {filteredProducts.length === 0 && (
          <div className="md:col-span-2 bg-white p-8 text-center rounded-2xl border border-slate-200 text-sm text-slate-500">No products match your search.</div>
        )}
        {filteredProducts.map((p) => (
          <div
            key={p.productId}
            className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 flex flex-col justify-between hover:border-brand-medium transition-all"
          >
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                <div>
                  <span className="font-mono text-xs font-bold text-brand bg-brand-mint/40 px-2 py-0.5 rounded border border-brand-light/30">
                    {p.productCode}
                  </span>
                  <h3 className="font-bold text-base text-slate-900 mt-1.5 break-words">
                    {p.productName}
                  </h3>
                </div>
                <span className="text-[10px] font-bold text-slate-500 uppercase bg-slate-100 px-2 py-0.5 rounded">
                  {p.category}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-2 sm:line-clamp-2">{p.description}</p>
            </div>

            <div className="mt-4 sm:mt-6 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs break-words text-slate-500">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Packaging</span>
                <span className="font-semibold text-slate-800">{p.packagingType}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Standard Weight</span>
                <span className="font-semibold text-slate-800">{p.packageWeight} {p.packageUnit} per unit</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Register Product Modal */}
      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel p-4 sm:p-6">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Register New Fertilizer Product
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mb-4">
              Create an official product SKU template for batch serialization and traceability tracking.
            </p>

            <form autoComplete="off" onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Product Name *
                </label>
                <input
                  type="text"
                  autoComplete="off"
                  required
                  placeholder="e.g. Vanguard Zinc Booster (33% Zn)"
                  value={formData.productName}
                  onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                  className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Product Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. VAN-ZN-33"
                    value={formData.productCode}
                    onChange={(e) => setFormData({ ...formData, productCode: e.target.value })}
                    className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm font-mono uppercase focus:ring-2 focus:ring-brand"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand"
                  >
                    <option value="Nitrogenous Fertilizer">Nitrogenous Fertilizer (Urea/CAN)</option>
                    <option value="Phosphatic Fertilizer">Phosphatic Fertilizer (DAP/MAP)</option>
                    <option value="Potassic Fertilizer">Potassic Fertilizer (SOP/MOP)</option>
                    <option value="Complex Fertilizer">Complex Fertilizer (NPK)</option>
                    <option value="Micronutrient Fertilizer">Micronutrient (Zinc/Boron)</option>
                    <option value="Bio-Fertilizer">Bio-Fertilizer & Soil Conditioner</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Product Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Chemical composition, crop recommendations, application stages..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Packaging Type
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 50kg Woven PP Bag"
                    value={formData.packagingType}
                    onChange={(e) => setFormData({ ...formData, packagingType: e.target.value })}
                    className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Standard Weight (kg)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    required
                    min={1}
                    value={formData.packageWeight}
                    onChange={(e) => setFormData({ ...formData, packageWeight: Number(e.target.value) })}
                    className="w-full min-h-[44px] px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-brand"
                  />
                </div>
              </div>

              <div className="sticky bottom-0 -mx-4 sm:-mx-6 -mb-4 sm:-mb-6 px-4 sm:px-6 py-3 bg-white border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="touch-btn w-full sm:w-auto text-sm text-slate-600 bg-slate-50 hover:bg-slate-100 active:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="touch-btn w-full sm:w-auto bg-brand hover:bg-brand-medium active:bg-brand-dark text-white font-bold text-sm shadow"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
