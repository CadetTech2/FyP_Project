// API base URL — set VITE_API_BASE_URL in .env.local for production
export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export const ENDPOINTS = {
  // Core
  participants: `${API_BASE}/core/participants/`,
  login: `${API_BASE}/core/participants/login/`,
  register: `${API_BASE}/core/participants/register_participant/`,
  updateStatus: (id: string) => `${API_BASE}/core/participants/${id}/update_status/`,
  intermediaryTypes: `${API_BASE}/core/intermediary-types/`,
  supplyChainRules: `${API_BASE}/core/supply-chain-rules/`,
  toggleActive: (id: string) => `${API_BASE}/core/intermediary-types/${id}/toggle_active/`,
  updateRule: `${API_BASE}/core/supply-chain-rules/update_rule/`,

  // Traceability
  products: `${API_BASE}/products/`,
  batches: `${API_BASE}/batches/`,
  updateQC: (id: string) => `${API_BASE}/batches/${id}/update_qc/`,
  publicTrace: (id: string) => `${API_BASE}/batches/${id}/public_trace/`,
  transfers: `${API_BASE}/transfers/`,
  dispatchStock: `${API_BASE}/transfers/dispatch_stock/`,
  receiveStock: (id: string) => `${API_BASE}/transfers/${id}/receive_stock/`,
  rejectStock: (id: string) => `${API_BASE}/transfers/${id}/reject_stock/`,
  inventory: `${API_BASE}/inventory/`,
  traceabilityEvents: `${API_BASE}/traceability-events/`,
  farmerRecords: `${API_BASE}/farmer-records/`,
};

// Generic fetch wrapper with error handling
export async function apiFetch<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    const msg = data?.error || data?.detail || JSON.stringify(data);
    throw new Error(msg);
  }
  return data as T;
}
