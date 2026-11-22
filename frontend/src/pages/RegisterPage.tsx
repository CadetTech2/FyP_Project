import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Building2,
  User,
  Phone,
  Mail,
  CreditCard,
  MapPin,
  FileText,
  AlertCircle,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { intermediaryTypes } = useData();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    organizationName: '',
    email: '',
    phone: '',
    cnic: '',
    participantType: 'farmer',
    organizationType: 'Agricultural Farm',
    businessAddress: '',
    city: 'Mianwali',
    district: 'Mianwali',
  });

  const [documentName, setDocumentName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{ message: string; participantId: string; isAutoVerified: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await register({
        ...formData,
        registrationDocUrl: documentName ? `https://storage.vanfert.pk/docs/${documentName}` : undefined
      });

      if (result.success && result.participantId) {
        setSuccessInfo({
          message: result.message || 'Registration submitted successfully!',
          participantId: result.participantId,
          isAutoVerified: formData.participantType === 'farmer'
        });
      } else {
        setError(result.message || 'Registration failed.');
      }
    } catch (err: any) {
      setError(err.message || 'Error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  const activeTypes = intermediaryTypes.filter(t => t.isActive);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-6 sm:py-12 px-0 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl text-center">
        <Link to="/" className="inline-flex items-center gap-2 mb-4 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-brand-dark flex items-center justify-center font-black text-2xl text-white shadow-md group-hover:scale-105 transition-transform">
            V
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 px-4 break-words tracking-tight">
          Participant Registration
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Register your business or farm in the Vanguard National Traceability System
        </p>
      </div>

      <div className="mt-6 sm:mt-8 sm:mx-auto sm:w-full sm:max-w-2xl px-4">
        <div className="bg-white py-6 px-4 sm:py-8 sm:px-6 shadow-xl rounded-2xl sm:px-10 border border-slate-200">
          {successInfo ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2">
                Registration Successful!
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
                {successInfo.message}
              </p>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 max-w-sm mx-auto mb-6">
                <span className="text-xs uppercase tracking-wider font-bold text-slate-500 block mb-1">
                  Your Unique Participant ID:
                </span>
                <span className="font-mono text-xl font-black text-brand">
                  {successInfo.participantId}
                </span>
              </div>

              {successInfo.isAutoVerified ? (
                <button
                  onClick={() => navigate('/farmer')}
                  className="w-full sm:w-auto min-h-[48px] px-6 py-3 active:scale-[0.98] bg-brand hover:bg-brand-medium text-white font-bold text-sm rounded-xl shadow transition-colors"
                >
                  Proceed to Farmer Dashboard
                </button>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-amber-800 bg-amber-50 p-3 rounded-lg border border-amber-200">
                    Administrator verification is required for supply chain participants before product transfers can be accepted or dispatched.
                  </p>
                  <button
                    onClick={() => navigate('/login')}
                    className="w-full sm:w-auto min-h-[48px] px-6 py-3 active:scale-[0.98] bg-brand hover:bg-brand-medium text-white font-bold text-sm rounded-xl shadow transition-colors"
                  >
                    Return to Sign In
                  </button>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm break-words">{error}</p>
                </div>
              )}

              {/* Category Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Participant Category *
                </label>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-2">
                  {activeTypes
                    .filter(t => t.categoryKey !== 'super_admin')
                    .map((t) => (
                      <button
                        key={t.typeId}
                        type="button"
                        onClick={() => setFormData({ ...formData, participantType: t.categoryKey, organizationType: t.typeName })}
                        className={`p-3 min-h-[56px] active:scale-[0.98] rounded-xl border text-left transition-all ${
                          formData.participantType === t.categoryKey
                            ? 'border-brand bg-brand-mint/30 ring-2 ring-brand'
                            : 'border-slate-200 hover:border-slate-300 bg-slate-50'
                        }`}
                      >
                        <p className="font-bold text-sm text-slate-900 leading-tight">
                          {t.typeName}
                        </p>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {t.description}
                        </p>
                      </button>
                    ))}
                </div>
              </div>

              {/* Personal & Business Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <input
                      type="text" autoComplete="name"
                      required
                      placeholder="e.g. Asim Abid"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full pl-9 pr-3 h-12 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-brand focus:border-brand"
                    />
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Organization / Farm Name *
                  </label>
                  <div className="relative">
                    <input
                      type="text" autoComplete="off"
                      required
                      placeholder="e.g. GreenValley Agrochemicals"
                      value={formData.organizationName}
                      onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
                      className="w-full pl-9 pr-3 h-12 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-brand focus:border-brand"
                    />
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <input
                      type="email" autoComplete="email" inputMode="email"
                      required
                      placeholder="asim@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-9 pr-3 h-12 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-brand focus:border-brand"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <input
                      type="tel" autoComplete="tel" inputMode="tel"
                      required
                      placeholder="+92 300 1234567"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pl-9 pr-3 h-12 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-brand focus:border-brand"
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    CNIC / National ID *
                  </label>
                  <div className="relative">
                    <input
                      type="text" autoComplete="off" inputMode="numeric"
                      required
                      placeholder="38403-1234567-1"
                      value={formData.cnic}
                      onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
                      className="w-full pl-9 pr-3 h-12 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm font-mono focus:ring-2 focus:ring-brand focus:border-brand"
                    />
                    <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    City / District *
                  </label>
                  <div className="relative">
                    <input
                      type="text" autoComplete="off"
                      required
                      placeholder="e.g. Mianwali / Multan / Sargodha"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value, district: e.target.value })}
                      className="w-full pl-9 pr-3 h-12 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-brand focus:border-brand"
                    />
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Business Address */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Business / Physical Farm Address *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Plot number, Grain Market, Tehsil..."
                  value={formData.businessAddress}
                  onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
                  className="w-full px-3 py-3 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-brand focus:border-brand"
                />
              </div>

              {/* Registration Documents (Optional) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Business Registration / Fertilizer Dealer License (Optional)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    id="doc-upload"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        setDocumentName(e.target.files[0].name);
                      }
                    }}
                  />
                  <label
                    htmlFor="doc-upload"
                    className="px-4 min-h-[44px] py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4 text-slate-500" />
                    <span>{documentName ? 'Change Document' : 'Upload PDF / License Certificate'}</span>
                  </label>
                  {documentName && (
                    <span className="text-xs font-mono text-emerald-700 font-semibold truncate max-w-full min-w-0">
                      {documentName}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] py-3 active:scale-[0.98] bg-brand hover:bg-brand-medium text-white font-bold text-sm rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? 'Submitting Registration...' : 'Complete Registration'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center text-xs text-slate-600">
                <span>Already registered? </span>
                <Link to="/login" className="font-bold text-brand hover:underline">
                  Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
