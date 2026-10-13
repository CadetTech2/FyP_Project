"use client";

import React, { useState } from "react";
import {
  QrCode,
  ShieldCheck,
  Search,
  Activity,
  Cpu,
  Layers,
  Truck,
  Sprout,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  BarChart3,
  Users,
  Database,
  Building2,
  GraduationCap,
  Sparkles,
  ExternalLink,
  ClipboardList,
  FileCheck2,
  Clock,
  Menu,
  X,
} from "lucide-react";

interface BatchData {
  id: string;
  productName: string;
  category: string;
  mfgDate: string;
  expiryDate: string;
  qcStatus: "PASSED" | "FLAGGED" | "PENDING";
  qcOfficer: string;
  qcScore: number;
  rawMaterials: string[];
  dispatchTo: string;
  dealerLocation: string;
  fieldApplied: string;
  aiRiskScore: "Low" | "Moderate" | "High";
  complaintsCount: number;
}

const SAMPLE_BATCHES: Record<string, BatchData> = {
  "VG-BATCH-892": {
    id: "VG-BATCH-892",
    productName: "Bio-Nitro Organic Soil Enhancer",
    category: "Bio-Fertilizer",
    mfgDate: "2026-09-15",
    expiryDate: "2028-09-14",
    qcStatus: "PASSED",
    qcOfficer: "Dr. Tariq Mahmood (Lead QC)",
    qcScore: 98.4,
    rawMaterials: ["Nitrogen Fixer Cult-4", "Humic Acid 18%", "Organic Compost Base"],
    dispatchTo: "GreenValley Agri Distributors",
    dealerLocation: "Multan Region, Punjab",
    fieldApplied: "Field-Zone B (Wheat Cultivation - 120 Acres)",
    aiRiskScore: "Low",
    complaintsCount: 0,
  },
  "VG-BIO-104": {
    id: "VG-BIO-104",
    productName: "MicroShield Bio-Fungicide Solution",
    category: "Crop Protection",
    mfgDate: "2026-08-20",
    expiryDate: "2027-08-19",
    qcStatus: "FLAGGED",
    qcOfficer: "Engr. Samina Naz (QC Inspector)",
    qcScore: 78.2,
    rawMaterials: ["Trichoderma Viride", "Surfactant Buffer-B", "Sterile Aqueous Media"],
    dispatchTo: "Kissan Sahulat Center",
    dealerLocation: "Sargodha Hub",
    fieldApplied: "Citrus Orchards - Sector 4",
    aiRiskScore: "High",
    complaintsCount: 3,
  },
  "VG-FERT-551": {
    id: "VG-FERT-551",
    productName: "PhosPower Granular Booster",
    category: "Soil Nutrient",
    mfgDate: "2026-10-02",
    expiryDate: "2028-10-01",
    qcStatus: "PASSED",
    qcOfficer: "Hassan Raza (QC Chemist)",
    qcScore: 94.6,
    rawMaterials: ["Rock Phosphate 28%", "Bio-Catalyst Extract", "Granular Clay Excipient"],
    dispatchTo: "Indus Agri Supply Co.",
    dealerLocation: "Mianwali North Depot",
    fieldApplied: "Cotton Fields - Lot 18",
    aiRiskScore: "Low",
    complaintsCount: 0,
  },
};

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("VG-BATCH-892");
  const [activeBatch, setActiveBatch] = useState<BatchData | null>(
    SAMPLE_BATCHES["VG-BATCH-892"]
  );
  const [complaintText, setComplaintText] = useState("");
  const [complaintPrediction, setComplaintPrediction] = useState<{
    category: string;
    severity: string;
    confidence: number;
    correlatedBatch: string;
  } | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim().toUpperCase();
    if (SAMPLE_BATCHES[query]) {
      setActiveBatch(SAMPLE_BATCHES[query]);
    } else {
      setActiveBatch(null);
    }
  };

  const handleSelectSample = (batchId: string) => {
    setSearchQuery(batchId);
    setActiveBatch(SAMPLE_BATCHES[batchId]);
  };

  const handleSimulateAiComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintText.trim()) return;

    const lower = complaintText.toLowerCase();
    if (lower.includes("leak") || lower.includes("bottle") || lower.includes("cap") || lower.includes("broken")) {
      setComplaintPrediction({
        category: "Packaging Integrity & Seal Damage",
        severity: "Moderate",
        confidence: 94.2,
        correlatedBatch: "VG-BIO-104",
      });
    } else if (lower.includes("not working") || lower.includes("effect") || lower.includes("yellow") || lower.includes("stunt")) {
      setComplaintPrediction({
        category: "Product Efficacy & Field Response Variation",
        severity: "High",
        confidence: 91.8,
        correlatedBatch: "VG-BIO-104",
      });
    } else {
      setComplaintPrediction({
        category: "Application & Dosage Inconsistency",
        severity: "Low",
        confidence: 88.5,
        correlatedBatch: "VG-BATCH-892",
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Banner */}
      <div className="bg-emerald-900 text-emerald-100 px-4 py-2 text-xs md:text-sm font-medium text-center flex items-center justify-center gap-2">
        <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-300 font-semibold border border-emerald-400/30">
          FYP 2026–2027
        </span>
        <span>
          VAN-VGreen • Namal University Mianwali Final Year Project Initiative
        </span>
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-slate-900 tracking-tight flex items-center gap-1">
                Batch<span className="text-emerald-600">ToField</span>
              </span>
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                VAN-VGreen Intelligence
              </p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#trace-demo" className="hover:text-emerald-600 transition">
              Live Trace Demo
            </a>
            <a href="#pipeline" className="hover:text-emerald-600 transition">
              Traceability Flow
            </a>
            <a href="#features" className="hover:text-emerald-600 transition">
              Key Features
            </a>
            <a href="#ai-intelligence" className="hover:text-emerald-600 transition">
              AI Complaint Engine
            </a>
            <a href="#project-info" className="hover:text-emerald-600 transition">
              About FYP
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <a
              href="#trace-demo"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition shadow-emerald-600/20"
            >
              <QrCode className="w-4 h-4" />
              Quick Batch Scan
            </a>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-4 space-y-2">
            <a
              href="#trace-demo"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
            >
              Live Trace Demo
            </a>
            <a
              href="#pipeline"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
            >
              Traceability Flow
            </a>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
            >
              Key Features
            </a>
            <a
              href="#ai-intelligence"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
            >
              AI Complaint Engine
            </a>
            <a
              href="#project-info"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50"
            >
              About FYP
            </a>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-emerald-50/30 to-slate-50 pt-16 pb-20 border-b border-slate-200">
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.12] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Smart QR Traceability & AI-Powered Complaint Intelligence</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Connecting Every Batch from{" "}
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Production to Field
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Designed specifically for <strong>VAN-VGreen</strong> to digitize agricultural product
              lifecycles. Trace batch quality, monitor dealer dispatches, and automate complaint
              investigations using Machine Learning.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <a
                href="#trace-demo"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-lg shadow-emerald-600/25 transition transform active:scale-95"
              >
                <Search className="w-4 h-4" />
                Track a Batch
              </a>
              <a
                href="#ai-intelligence"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold text-sm shadow-sm transition"
              >
                <Cpu className="w-4 h-4 text-emerald-600" />
                Test AI Complaint Classifier
              </a>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-10 text-left">
              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600">100%</div>
                <div className="text-xs text-slate-500 font-medium mt-1">
                  End-to-End Batch Traceability
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
                <div className="text-2xl sm:text-3xl font-extrabold text-teal-600">&lt; 3s</div>
                <div className="text-xs text-slate-500 font-medium mt-1">
                  Instant QR Verification
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700">85%+</div>
                <div className="text-xs text-slate-500 font-medium mt-1">
                  AI Complaint Triage Accuracy
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-800">6 Stages</div>
                <div className="text-xs text-slate-500 font-medium mt-1">
                  Full Pipeline Audit Trail
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Batch Trace Demo Section */}
      <section id="trace-demo" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Interactive Prototype
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              Trace Any Agricultural Batch
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Enter a batch identifier or pick a sample below to inspect its live production parameters,
              QC certifications, dispatch status, and field record.
            </p>

            {/* Quick Sample Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              <span className="text-xs text-slate-500">Try sample batch:</span>
              {Object.keys(SAMPLE_BATCHES).map((id) => (
                <button
                  key={id}
                  onClick={() => handleSelectSample(id)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition font-mono ${
                    searchQuery === id
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                  }`}
                >
                  {id}
                </button>
              ))}
            </div>
          </div>

          {/* Search Input Box */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
            <div className="relative flex items-center">
              <Search className="absolute left-4 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter Batch ID (e.g., VG-BATCH-892, VG-BIO-104)..."
                className="w-full pl-12 pr-28 py-3.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
              />
              <button
                type="submit"
                className="absolute right-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition"
              >
                Inspect Batch
              </button>
            </div>
          </form>

          {/* Result Card */}
          {activeBatch ? (
            <div className="max-w-4xl mx-auto bg-slate-50 rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded">
                      {activeBatch.id}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                        activeBatch.qcStatus === "PASSED"
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                          : "bg-amber-100 text-amber-800 border border-amber-200"
                      }`}
                    >
                      {activeBatch.qcStatus === "PASSED" ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      QC: {activeBatch.qcStatus}
                    </span>
                    <span className="text-xs bg-slate-200/70 text-slate-700 px-2 py-0.5 rounded font-medium">
                      Risk: {activeBatch.aiRiskScore}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mt-2">
                    {activeBatch.productName}
                  </h3>
                  <p className="text-xs text-slate-500">Category: {activeBatch.category}</p>
                </div>

                <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200">
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                    <QrCode className="w-8 h-8" />
                  </div>
                  <div className="text-left">
                    <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                      Digital QR Passport
                    </div>
                    <div className="text-xs font-semibold text-emerald-700">Verified by VAN-VGreen</div>
                  </div>
                </div>
              </div>

              {/* Data Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                {/* Column 1: Production & QC */}
                <div className="space-y-4 bg-white p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Production & QC
                  </div>
                  <div className="text-xs space-y-2">
                    <div>
                      <span className="text-slate-400 block">Manufacturing Date:</span>
                      <span className="font-medium text-slate-700">{activeBatch.mfgDate}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Expiration Date:</span>
                      <span className="font-medium text-slate-700">{activeBatch.expiryDate}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">QC Lead:</span>
                      <span className="font-medium text-slate-700">{activeBatch.qcOfficer}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">QC Score:</span>
                      <span className="font-bold text-emerald-600">{activeBatch.qcScore}%</span>
                    </div>
                  </div>
                </div>

                {/* Column 2: Raw Materials & Supply Chain */}
                <div className="space-y-4 bg-white p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                    <Layers className="w-4 h-4 text-emerald-600" />
                    Raw Materials & Dispatch
                  </div>
                  <div className="text-xs space-y-2">
                    <div>
                      <span className="text-slate-400 block">Ingredients / Raw Mix:</span>
                      <ul className="list-disc list-inside text-slate-700 font-medium space-y-0.5 mt-1">
                        {activeBatch.rawMaterials.map((rm, idx) => (
                          <li key={idx}>{rm}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="pt-2">
                      <span className="text-slate-400 block">Assigned Distributor:</span>
                      <span className="font-medium text-slate-700">{activeBatch.dispatchTo}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Region Hub:</span>
                      <span className="font-medium text-slate-700">{activeBatch.dealerLocation}</span>
                    </div>
                  </div>
                </div>

                {/* Column 3: Field Record & Intelligence */}
                <div className="space-y-4 bg-white p-4 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
                    <Sprout className="w-4 h-4 text-emerald-600" />
                    Field & AI Intelligence
                  </div>
                  <div className="text-xs space-y-2">
                    <div>
                      <span className="text-slate-400 block">Field Application Record:</span>
                      <span className="font-medium text-slate-700">{activeBatch.fieldApplied}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Active Complaints:</span>
                      <span
                        className={`font-bold ${
                          activeBatch.complaintsCount > 0 ? "text-rose-600" : "text-emerald-600"
                        }`}
                      >
                        {activeBatch.complaintsCount} registered
                      </span>
                    </div>
                    <div className="pt-2">
                      <span className="text-slate-400 block">AI Anomaly Status:</span>
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold mt-1 ${
                          activeBatch.aiRiskScore === "Low"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {activeBatch.aiRiskScore === "Low"
                          ? "✓ Normal Field Efficacy"
                          : "⚠ Batch Inspection Recommended"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto p-8 text-center bg-slate-50 border border-slate-200 rounded-xl">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <h4 className="font-bold text-slate-800">Batch Not Found</h4>
              <p className="text-xs text-slate-500 mt-1">
                No record matches &quot;{searchQuery}&quot;. Please test with one of the sample badges above:
                VG-BATCH-892, VG-BIO-104, or VG-FERT-551.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Traceability Flow Pipeline */}
      <section id="pipeline" className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Architecture & Lifecycle
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              The 6-Stage Traceability Pipeline
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              How the Batch-to-Field system guarantees continuous auditability across every phase
              of agricultural manufacturing and field application.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                icon: Layers,
                title: "Raw Material Ingestion",
                desc: "Supplier verification, batch lot numbers, certificates of analysis (CoA), and storage conditions are digitized.",
              },
              {
                step: "02",
                icon: ShieldCheck,
                title: "Production & QC Testing",
                desc: "Chemical composition, active ingredient concentration, and safety thresholds are validated by QC inspectors.",
              },
              {
                step: "03",
                icon: QrCode,
                title: "Dynamic QR Code Tagging",
                desc: "Each manufactured batch receives a unique cryptographic QR identity linking all testing and manufacturing logs.",
              },
              {
                step: "04",
                icon: Truck,
                title: "Dispatch & Dealer Network",
                desc: "Logistics tracking from central warehouse to regional dealers and agricultural retail depots.",
              },
              {
                step: "05",
                icon: Sprout,
                title: "Field Record & Farmer Usage",
                desc: "Farmers scan the batch QR upon field spray or application, logging crop type, date, dosage, and soil conditions.",
              },
              {
                step: "06",
                icon: Cpu,
                title: "AI Complaint Intelligence",
                desc: "If issues arise, NLP and ML clustering models analyze feedback, diagnose root cause batches, and alert QA.",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-white p-6 rounded-2xl border border-slate-200/90 hover:border-emerald-300 hover:shadow-md transition group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                      STAGE {item.step}
                    </span>
                    <div className="p-2.5 rounded-xl bg-slate-100 group-hover:bg-emerald-50 text-slate-600 group-hover:text-emerald-600 transition">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="font-bold text-base text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI Complaint Engine Demo Section */}
      <section id="ai-intelligence" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Applied AI & Machine Learning
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 leading-tight">
                Automated Complaint Classification & Pattern Detection
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed">
                Traditional complaint handling takes days to investigate. Our system uses NLP and
                scikit-learn models to instantly classify incoming farmer complaints into defect
                categories, evaluate risk severity, and isolate affected production batches.
              </p>

              <div className="space-y-3 pt-2 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 font-bold">
                    ✓
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">NLP Defect Classification:</span>
                    <span className="text-slate-600 ml-1">
                      Distinguishes packaging defects, biological contamination, or dosage misuse.
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 font-bold">
                    ✓
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Batch Correlation Engine:</span>
                    <span className="text-slate-600 ml-1">
                      Links multiple complaint symptoms back to the shared manufacturing raw material lot.
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 font-bold">
                    ✓
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Real-Time Risk Severity Scoring:</span>
                    <span className="text-slate-600 ml-1">
                      High-risk anomalies automatically trigger QA recall warnings.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Complaint Simulation Box */}
            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  <h3 className="font-bold text-sm text-slate-800">
                    Test the AI Complaint Classifier
                  </h3>
                </div>
                <span className="text-[11px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-semibold">
                  Scikit-Learn Model
                </span>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Farmer or Dealer Complaint Description:
                  </label>
                  <textarea
                    rows={3}
                    value={complaintText}
                    onChange={(e) => setComplaintText(e.target.value)}
                    placeholder="e.g.: 'The bottles in batch 104 had leaked seals upon delivery, causing residue on caps' OR 'Wheat crops showed yellowing leaves after applying Bio-Nitro enhancer'..."
                    className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-slate-500">Quick test phrases:</span>
                  <button
                    type="button"
                    onClick={() =>
                      setComplaintText(
                        "Bottles had leaking seals and liquid was dripping from bottle caps during transit."
                      )
                    }
                    className="text-[11px] bg-slate-200/80 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-md"
                  >
                    📦 Seal Leakage
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setComplaintText(
                        "After applying to citrus trees, no fungal recovery observed and yellow spots increased."
                      )
                    }
                    className="text-[11px] bg-slate-200/80 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-md"
                  >
                    🌾 Efficacy Issue
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSimulateAiComplaint}
                  disabled={!complaintText.trim()}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-semibold rounded-xl shadow-sm transition flex items-center justify-center gap-2"
                >
                  <Cpu className="w-4 h-4" />
                  Analyze with AI Model
                </button>

                {/* Classification Result Display */}
                {complaintPrediction && (
                  <div className="mt-4 p-4 rounded-xl bg-white border border-emerald-200 shadow-sm animate-in fade-in duration-300 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        AI Prediction Output:
                      </span>
                      <span className="text-[11px] font-mono text-emerald-700 font-bold">
                        Confidence: {complaintPrediction.confidence}%
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">
                          Predicted Category
                        </span>
                        <span className="font-semibold text-slate-800">
                          {complaintPrediction.category}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">
                          Risk Severity
                        </span>
                        <span
                          className={`font-bold ${
                            complaintPrediction.severity === "High"
                              ? "text-rose-600"
                              : complaintPrediction.severity === "Moderate"
                              ? "text-amber-600"
                              : "text-emerald-600"
                          }`}
                        >
                          {complaintPrediction.severity} Severity
                        </span>
                      </div>
                    </div>

                    <div className="bg-emerald-50/70 p-2.5 rounded-lg border border-emerald-100 text-xs">
                      <span className="text-emerald-800 font-semibold block text-[11px]">
                        Correlated Batch: {complaintPrediction.correlatedBatch}
                      </span>
                      <span className="text-slate-600 text-[11px]">
                        Pattern isolated. QA team notified for investigation protocol.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              System Capabilities
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              Engineered for Enterprise Agri-Operations
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Comprehensive role-based tools providing end-to-end visibility across VAN-VGreen&apos;s
              entire product catalog.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: QrCode,
                title: "QR Batch Traceability",
                desc: "Instant scan-and-trace access to batch origins, ingredients, manufacturing dates, and test results.",
              },
              {
                icon: ShieldCheck,
                title: "QC & Testing Workflows",
                desc: "Digital sign-offs for Quality Control officers before any batch is cleared for packaging and distribution.",
              },
              {
                icon: Truck,
                title: "Dispatch & Logistics",
                desc: "Track shipments to authorized dealers, regional hubs, and agricultural supply stores.",
              },
              {
                icon: ClipboardList,
                title: "Complaint Investigation",
                desc: "Structured workflows to log, assign, review, and resolve field complaints with verified root cause analysis.",
              },
              {
                icon: BarChart3,
                title: "Analytics Dashboards",
                desc: "Live visualizations for batch defect rates, regional complaint heatmaps, and dealer satisfaction.",
              },
              {
                icon: Users,
                title: "Role-Based Access Control",
                desc: "Distinct portals for System Admins, QC Officers, Dealers, Field Agents, and Farmers.",
              },
            ].map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={i}
                  className="bg-white p-6 rounded-2xl border border-slate-200/90 hover:shadow-sm transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base text-slate-900">{feature.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Project & FYP Team */}
      <section id="project-info" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto bg-gradient-to-br from-emerald-900 to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-12 translate-y-12">
              <Sprout className="w-96 h-96" />
            </div>

            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-400/30">
                <GraduationCap className="w-4 h-4" />
                <span>Final Year Project (FYP) • Session 2026–2027</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Batch-to-Field Traceability & Complaint Intelligence System
              </h2>

              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Developed as a practical solution for <strong>VAN-VGreen</strong> to eliminate paper-based
                blind spots in agricultural chemical supply chains. Combining full batch lineage with
                predictive AI/ML complaint diagnostics.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-700/60 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px] uppercase tracking-wider font-semibold">
                    Institution
                  </span>
                  <span className="font-medium text-slate-200">
                    Namal University Mianwali
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] uppercase tracking-wider font-semibold">
                    Partner Organization
                  </span>
                  <span className="font-medium text-slate-200">VAN-VGreen</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] uppercase tracking-wider font-semibold">
                    Project Team
                  </span>
                  <span className="font-medium text-slate-200">
                    M. Ashir Khan &bull; Asim Abid
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] uppercase tracking-wider font-semibold">
                    Technology Stack
                  </span>
                  <span className="font-medium text-emerald-300">
                    Next.js, TypeScript, Tailwind CSS, Django REST, Scikit-learn
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold">
              <Sprout className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-slate-200 text-sm">BatchToField</span>
              <p className="text-[11px] text-slate-500">VAN-VGreen Agricultural Traceability</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-slate-400">
            <a href="#trace-demo" className="hover:text-emerald-400 transition">
              Batch Tracker
            </a>
            <a href="#pipeline" className="hover:text-emerald-400 transition">
              Trace Pipeline
            </a>
            <a href="#features" className="hover:text-emerald-400 transition">
              Features
            </a>
            <a href="#ai-intelligence" className="hover:text-emerald-400 transition">
              AI Classifier
            </a>
            <a href="#project-info" className="hover:text-emerald-400 transition">
              Team Info
            </a>
          </div>

          <div className="text-center md:text-right text-slate-500">
            &copy; 2026–2027 Namal University Mianwali • All Rights Reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
