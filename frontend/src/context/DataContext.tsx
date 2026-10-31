import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  IntermediaryTypeConfig,
  SupplyChainRule,
  Product,
  Batch,
  Transfer,
  ParticipantInventoryItem,
  TraceabilityEvent,
  FarmerFieldRecord,
  QCStatus,
  UserParticipant
} from '../types';
import {
  INITIAL_INTERMEDIARY_TYPES,
  INITIAL_SUPPLY_CHAIN_RULES,
  INITIAL_PRODUCTS,
  INITIAL_BATCHES,
  INITIAL_TRANSFERS,
  INITIAL_INVENTORY,
  INITIAL_TRACEABILITY_EVENTS,
  INITIAL_FARMER_RECORDS
} from '../data/initialData';
import { ENDPOINTS, apiFetch } from '../config/api';

interface DataContextType {
  intermediaryTypes: IntermediaryTypeConfig[];
  addIntermediaryType: (type: Omit<IntermediaryTypeConfig, 'typeId'>) => void;
  updateIntermediaryType: (typeId: string, updates: Partial<IntermediaryTypeConfig>) => void;
  toggleIntermediaryTypeActive: (typeId: string) => void;
  supplyChainRules: SupplyChainRule[];
  updateSupplyChainRule: (ruleId: string, isAllowed: boolean) => void;
  addSupplyChainRule: (senderType: string, receiverType: string, isAllowed: boolean, notes?: string) => void;
  isTransferAllowed: (senderType: string, receiverType: string) => boolean;
  products: Product[];
  addProduct: (product: Omit<Product, 'productId' | 'createdAt'>) => string;
  batches: Batch[];
  createBatch: (batchData: Omit<Batch, 'qrCodePayload' | 'createdAt' | 'currentQuantity'>) => { success: boolean; batchId: string; message?: string };
  updateQCStatus: (batchId: string, qcStatus: QCStatus, remarks: string, testedBy: string, actorId?: string) => { success: boolean; message?: string };
  getBatchById: (batchId: string) => Batch | undefined;
  inventory: ParticipantInventoryItem[];
  getParticipantInventory: (participantId: string) => ParticipantInventoryItem[];
  getBatchAvailableForParticipant: (participantId: string, batchId: string) => number;
  transfers: Transfer[];
  getTransfersForParticipant: (participantId: string) => { incoming: Transfer[]; outgoing: Transfer[] };
  dispatchStock: (params: {
    batchId: string;
    sender: UserParticipant;
    receiver: UserParticipant;
    quantity: number;
    vehicleNo?: string;
    driverName?: string;
    driverPhone?: string;
    notes?: string;
  }) => Promise<{ success: boolean; transferId?: string; message?: string }>;
  receiveStock: (transferId: string, receivingUser: UserParticipant, receivedQuantity?: number) => Promise<{ success: boolean; message?: string }>;
  rejectStock: (transferId: string, rejectingUser: UserParticipant, reason: string) => Promise<{ success: boolean; message?: string }>;
  traceabilityEvents: TraceabilityEvent[];
  getBatchEvents: (batchId: string) => TraceabilityEvent[];
  farmerRecords: FarmerFieldRecord[];
  recordFarmerPurchase: (record: Omit<FarmerFieldRecord, 'recordId'>) => void;
  resetToInitialDemoData: () => void;
  isApiConnected: boolean;
  refreshFromApi: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEYS = {
  TYPES: 'van_intermediary_types_v1',
  RULES: 'van_supply_chain_rules_v1',
  PRODUCTS: 'van_products_v1',
  BATCHES: 'van_batches_v1',
  TRANSFERS: 'van_transfers_v1',
  INVENTORY: 'van_inventory_v1',
  EVENTS: 'van_traceability_events_v1',
  FARMER_RECORDS: 'van_farmer_records_v1',
};

// ---- API shape → Frontend shape mappers ----
function apiToBatch(b: any): Batch {
  return {
    batchId: b.batch_id,
    productId: b.product,
    productName: b.product_name,
    productCode: b.product_code,
    manufacturerId: b.manufacturer_id,
    manufacturerName: b.manufacturer_name || b.manufacturer_org || '',
    manufacturingLocation: b.manufacturing_location,
    productionDate: b.production_date,
    expiryDate: b.expiry_date,
    initialQuantity: b.initial_quantity,
    currentQuantity: b.current_quantity,
    unit: b.unit,
    qcStatus: b.qc_status as QCStatus,
    qcReportRemarks: b.qc_report_remarks || '',
    qcTestedBy: b.qc_tested_by || '',
    qcTestDate: b.qc_test_date || undefined,
    qrCodePayload: b.qr_code_payload || b.batch_id,
    createdAt: b.created_at,
  };
}

function apiToTransfer(t: any): Transfer {
  return {
    transferId: t.transfer_id,
    batchId: t.batch_id || t.batch,
    productId: t.product_id,
    productName: t.product_name,
    senderId: t.sender,
    senderName: t.sender_name,
    senderType: t.sender_type,
    receiverId: t.receiver,
    receiverName: t.receiver_name,
    receiverType: t.receiver_type,
    dispatchedQuantity: t.dispatched_quantity,
    receivedQuantity: t.received_quantity,
    unit: t.unit,
    status: t.status,
    dispatchedAt: t.dispatched_at,
    receivedAt: t.received_at,
    rejectedAt: t.rejected_at,
    rejectionReason: t.rejection_reason,
    shipmentVehicleNo: t.shipment_vehicle_no,
    driverName: t.driver_name,
    driverPhone: t.driver_phone,
    notes: t.notes,
  };
}

function apiToInventory(i: any): ParticipantInventoryItem {
  return {
    inventoryId: String(i.id),
    participantId: i.participant_id,
    batchId: i.batch_id,
    productId: i.product_id,
    productName: i.product_name,
    unit: i.unit,
    availableQuantity: i.available_quantity,
    receivedQuantity: i.received_quantity,
    dispatchedQuantity: i.dispatched_quantity,
    lastUpdated: i.last_updated,
  };
}

function apiToEvent(e: any): TraceabilityEvent {
  return {
    eventId: e.event_id,
    batchId: e.batch,
    transferId: e.transfer || undefined,
    eventType: e.event_type as any,
    actorId: e.actor_id,
    actorName: e.actor_name,
    actorRole: e.actor_role,
    targetId: e.target_id || undefined,
    targetName: e.target_name || undefined,
    targetRole: e.target_role || undefined,
    quantity: e.quantity,
    unit: e.unit,
    location: e.location || '',
    timestamp: e.timestamp,
    verificationHash: e.verification_hash,
    metadata: e.metadata || {},
  };
}

function apiToProduct(p: any): Product {
  return {
    productId: p.product_id,
    productName: p.product_name,
    productCode: p.product_code,
    category: p.category,
    description: p.description || '',
    packagingType: p.packaging_type,
    packageWeight: Number(p.package_weight),
    packageUnit: p.package_unit,
    manufacturerName: p.manufacturer_name || 'Vanguard Fertilizers Ltd.',
    createdAt: p.created_at,
  };
}

function apiToIntermediaryType(t: any): IntermediaryTypeConfig {
  return {
    typeId: t.type_id,
    typeName: t.type_name,
    categoryKey: t.category_key,
    description: t.description || '',
    isSystemDefault: t.is_system_default,
    isActive: t.is_active,
    orderIndex: t.order_index,
    iconName: t.icon_name || 'Building2',
  };
}

function apiToRule(r: any): SupplyChainRule {
  return {
    ruleId: r.rule_id,
    senderType: r.sender_type,
    receiverType: r.receiver_type,
    isAllowed: r.is_allowed,
    notes: r.notes || '',
  };
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isApiConnected, setIsApiConnected] = useState(false);

  const [intermediaryTypes, setIntermediaryTypes] = useState<IntermediaryTypeConfig[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TYPES);
    return saved ? JSON.parse(saved) : INITIAL_INTERMEDIARY_TYPES;
  });
  const [supplyChainRules, setSupplyChainRules] = useState<SupplyChainRule[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.RULES);
    return saved ? JSON.parse(saved) : INITIAL_SUPPLY_CHAIN_RULES;
  });
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });
  const [batches, setBatches] = useState<Batch[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BATCHES);
    return saved ? JSON.parse(saved) : INITIAL_BATCHES;
  });
  const [transfers, setTransfers] = useState<Transfer[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TRANSFERS);
    return saved ? JSON.parse(saved) : INITIAL_TRANSFERS;
  });
  const [inventory, setInventory] = useState<ParticipantInventoryItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.INVENTORY);
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  });
  const [traceabilityEvents, setTraceabilityEvents] = useState<TraceabilityEvent[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.EVENTS);
    return saved ? JSON.parse(saved) : INITIAL_TRACEABILITY_EVENTS;
  });
  const [farmerRecords, setFarmerRecords] = useState<FarmerFieldRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FARMER_RECORDS);
    return saved ? JSON.parse(saved) : INITIAL_FARMER_RECORDS;
  });

  // Sync to localStorage (offline cache)
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.TYPES, JSON.stringify(intermediaryTypes)); }, [intermediaryTypes]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.RULES, JSON.stringify(supplyChainRules)); }, [supplyChainRules]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(batches)); }, [batches]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.TRANSFERS, JSON.stringify(transfers)); }, [transfers]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory)); }, [inventory]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(traceabilityEvents)); }, [traceabilityEvents]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.FARMER_RECORDS, JSON.stringify(farmerRecords)); }, [farmerRecords]);

  // ---- Fetch all data from Django API on mount ----
  const refreshFromApi = useCallback(async () => {
    try {
      const [typesRaw, rulesRaw, productsRaw, batchesRaw, transfersRaw, inventoryRaw, eventsRaw] = await Promise.all([
        apiFetch<any[]>(ENDPOINTS.intermediaryTypes),
        apiFetch<any[]>(ENDPOINTS.supplyChainRules),
        apiFetch<any[]>(ENDPOINTS.products),
        apiFetch<any[]>(ENDPOINTS.batches),
        apiFetch<any[]>(ENDPOINTS.transfers),
        apiFetch<any[]>(ENDPOINTS.inventory),
        apiFetch<any[]>(ENDPOINTS.traceabilityEvents),
      ]);

      setIntermediaryTypes(typesRaw.map(apiToIntermediaryType));
      setSupplyChainRules(rulesRaw.map(apiToRule));
      setProducts(productsRaw.map(apiToProduct));
      setBatches(batchesRaw.map(apiToBatch));
      setTransfers(transfersRaw.map(apiToTransfer));
      setInventory(inventoryRaw.map(apiToInventory));
      setTraceabilityEvents(eventsRaw.map(apiToEvent));
      setIsApiConnected(true);
    } catch (err) {
      console.warn('[DataContext] API not reachable — using cached/local data', err);
      setIsApiConnected(false);
    }
  }, []);

  useEffect(() => { refreshFromApi(); }, [refreshFromApi]);

  // ---- Business logic helpers ----
  const isTransferAllowed = (senderType: string, receiverType: string): boolean => {
    const senderConfig = intermediaryTypes.find(t => t.categoryKey === senderType);
    const receiverConfig = intermediaryTypes.find(t => t.categoryKey === receiverType);
    if (senderConfig && !senderConfig.isActive) return false;
    if (receiverConfig && !receiverConfig.isActive) return false;
    const rule = supplyChainRules.find(r => r.senderType === senderType && r.receiverType === receiverType);
    return rule ? rule.isAllowed : false;
  };

  // ---- Intermediary Type Actions ----
  const addIntermediaryType = async (typeData: Omit<IntermediaryTypeConfig, 'typeId'>) => {
    const typeId = `type-${typeData.categoryKey.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
    if (isApiConnected) {
      try {
        const res = await apiFetch<any>(ENDPOINTS.intermediaryTypes, {
          method: 'POST',
          body: JSON.stringify({
            type_id: typeId, type_name: typeData.typeName, category_key: typeData.categoryKey,
            description: typeData.description, is_system_default: false,
            is_active: typeData.isActive, order_index: typeData.orderIndex, icon_name: typeData.iconName,
          }),
        });
        setIntermediaryTypes(prev => [...prev, apiToIntermediaryType(res)]);
        return;
      } catch { /* fall through */ }
    }
    setIntermediaryTypes(prev => [...prev, { ...typeData, typeId }]);
  };

  const updateIntermediaryType = (typeId: string, updates: Partial<IntermediaryTypeConfig>) => {
    setIntermediaryTypes(prev => prev.map(t => t.typeId === typeId ? { ...t, ...updates } : t));
  };

  const toggleIntermediaryTypeActive = async (typeId: string) => {
    if (isApiConnected) {
      try {
        const res = await apiFetch<any>(ENDPOINTS.toggleActive(typeId), { method: 'POST' });
        setIntermediaryTypes(prev => prev.map(t => t.typeId === typeId ? apiToIntermediaryType(res) : t));
        return;
      } catch { /* fall through */ }
    }
    setIntermediaryTypes(prev => prev.map(t => t.typeId === typeId ? { ...t, isActive: !t.isActive } : t));
  };

  // ---- Supply Chain Rule Actions ----
  const updateSupplyChainRule = async (ruleId: string, isAllowed: boolean) => {
    const rule = supplyChainRules.find(r => r.ruleId === ruleId);
    if (!rule) return;
    if (isApiConnected) {
      try {
        const res = await apiFetch<any>(ENDPOINTS.updateRule, {
          method: 'POST',
          body: JSON.stringify({ sender_type: rule.senderType, receiver_type: rule.receiverType, is_allowed: isAllowed, notes: rule.notes }),
        });
        setSupplyChainRules(prev => prev.map(r => r.ruleId === ruleId ? apiToRule(res) : r));
        return;
      } catch { /* fall through */ }
    }
    setSupplyChainRules(prev => prev.map(r => r.ruleId === ruleId ? { ...r, isAllowed } : r));
  };

  const addSupplyChainRule = async (senderType: string, receiverType: string, isAllowed: boolean, notes?: string) => {
    if (isApiConnected) {
      try {
        const res = await apiFetch<any>(ENDPOINTS.updateRule, {
          method: 'POST',
          body: JSON.stringify({ sender_type: senderType, receiver_type: receiverType, is_allowed: isAllowed, notes: notes || '' }),
        });
        const mapped = apiToRule(res);
        setSupplyChainRules(prev => {
          const idx = prev.findIndex(r => r.senderType === senderType && r.receiverType === receiverType);
          return idx >= 0 ? prev.map((r, i) => i === idx ? mapped : r) : [...prev, mapped];
        });
        return;
      } catch { /* fall through */ }
    }
    const existingIndex = supplyChainRules.findIndex(r => r.senderType === senderType && r.receiverType === receiverType);
    if (existingIndex >= 0) {
      setSupplyChainRules(prev => prev.map((r, i) => i === existingIndex ? { ...r, isAllowed, notes: notes || r.notes } : r));
    } else {
      setSupplyChainRules(prev => [...prev, { ruleId: `rule-${senderType}-${receiverType}-${Date.now()}`, senderType, receiverType, isAllowed, notes }]);
    }
  };

  // ---- Product Actions ----
  const addProduct = (prodData: Omit<Product, 'productId' | 'createdAt'>): string => {
    const productId = `PROD-${prodData.productCode.toUpperCase()}-${Date.now().toString().slice(-4)}`;
    if (isApiConnected) {
      apiFetch<any>(ENDPOINTS.products, {
        method: 'POST',
        body: JSON.stringify({
          product_id: productId, product_name: prodData.productName, product_code: prodData.productCode,
          category: prodData.category, description: prodData.description, packaging_type: prodData.packagingType,
          package_weight: prodData.packageWeight, package_unit: prodData.packageUnit,
          manufacturer_name: prodData.manufacturerName,
        }),
      }).then(res => {
        setProducts(prev => [apiToProduct(res), ...prev.filter(p => p.productId !== productId)]);
      }).catch(() => {
        const newProduct: Product = { ...prodData, productId, createdAt: new Date().toISOString() };
        setProducts(prev => [newProduct, ...prev]);
      });
      return productId;
    }
    const newProduct: Product = { ...prodData, productId, createdAt: new Date().toISOString() };
    setProducts(prev => [newProduct, ...prev]);
    return productId;
  };

  // ---- Batch Actions ----
  const createBatch = (batchData: Omit<Batch, 'qrCodePayload' | 'createdAt' | 'currentQuantity'>): { success: boolean; batchId: string; message?: string } => {
    if (batches.some(b => b.batchId.toUpperCase() === batchData.batchId.toUpperCase())) {
      return { success: false, batchId: batchData.batchId, message: `Batch ID ${batchData.batchId} already exists!` };
    }
    const origin = window.location.origin;
    const qrCodePayload = `${origin}/trace/${encodeURIComponent(batchData.batchId)}`;
    const newBatch: Batch = { ...batchData, batchId: batchData.batchId.toUpperCase(), currentQuantity: batchData.initialQuantity, qrCodePayload, createdAt: new Date().toISOString() };

    if (isApiConnected) {
      apiFetch<any>(ENDPOINTS.batches, {
        method: 'POST',
        body: JSON.stringify({
          batch_id: newBatch.batchId, product_id: newBatch.productId, manufacturer_id: newBatch.manufacturerId,
          manufacturing_location: newBatch.manufacturingLocation, production_date: newBatch.productionDate,
          expiry_date: newBatch.expiryDate, initial_quantity: newBatch.initialQuantity, unit: newBatch.unit,
        }),
      }).then(() => refreshFromApi()).catch(console.warn);
    }

    setBatches(prev => [newBatch, ...prev]);
    // Init manufacturer inventory locally too
    const newInvItem: ParticipantInventoryItem = {
      inventoryId: `INV-${batchData.manufacturerId}-${Date.now()}`,
      participantId: batchData.manufacturerId,
      batchId: newBatch.batchId,
      productId: newBatch.productId,
      productName: newBatch.productName,
      unit: newBatch.unit,
      availableQuantity: newBatch.initialQuantity,
      receivedQuantity: newBatch.initialQuantity,
      dispatchedQuantity: 0,
      lastUpdated: new Date().toISOString()
    };
    setInventory(prev => [newInvItem, ...prev]);

    const mfgEvent: TraceabilityEvent = {
      eventId: `EVT-${Date.now()}-1`, batchId: newBatch.batchId, eventType: 'MANUFACTURED',
      actorId: batchData.manufacturerId, actorName: batchData.manufacturerName, actorRole: 'Manufacturer',
      quantity: newBatch.initialQuantity, unit: newBatch.unit, location: newBatch.manufacturingLocation,
      timestamp: new Date().toISOString(),
      verificationHash: `0x${Math.random().toString(16).substring(2, 10)}${Date.now().toString(16)}`,
      metadata: { productCode: newBatch.productCode }
    };
    setTraceabilityEvents(prev => [...prev, mfgEvent]);

    return { success: true, batchId: newBatch.batchId };
  };

  const updateQCStatus = (batchId: string, qcStatus: QCStatus, remarks: string, testedBy: string, actorId?: string): { success: boolean; message?: string } => {
    const targetBatch = batches.find(b => b.batchId === batchId);
    if (!targetBatch) return { success: false, message: 'Batch not found.' };

    if (isApiConnected && actorId) {
      apiFetch<any>(ENDPOINTS.updateQC(batchId), {
        method: 'POST',
        body: JSON.stringify({ qc_status: qcStatus, qc_report_remarks: remarks, qc_tested_by: testedBy, actor_id: actorId }),
      }).then(res => {
        setBatches(prev => prev.map(b => b.batchId === batchId ? apiToBatch(res) : b));
        refreshFromApi();
      }).catch(console.warn);
    }

    setBatches(prev => prev.map(b => b.batchId === batchId ? { ...b, qcStatus, qcReportRemarks: remarks, qcTestedBy: testedBy, qcTestDate: new Date().toISOString() } : b));

    const eventType = qcStatus === 'PASSED' ? 'QC_PASSED' : 'QC_FAILED';
    setTraceabilityEvents(prev => [...prev, {
      eventId: `EVT-${Date.now()}`, batchId, eventType,
      actorId: targetBatch.manufacturerId, actorName: testedBy, actorRole: 'Quality Control Lead',
      quantity: targetBatch.initialQuantity, unit: targetBatch.unit, location: targetBatch.manufacturingLocation,
      timestamp: new Date().toISOString(),
      verificationHash: `0x${Math.random().toString(16).substring(2, 10)}${Date.now().toString(16)}`,
      metadata: { qcStatus, remarks, testedBy }
    }]);

    return { success: true, message: `Batch ${batchId} QC status updated to ${qcStatus}.` };
  };

  const getBatchById = (batchId: string) => batches.find(b => b.batchId.toUpperCase() === batchId.toUpperCase());

  // ---- Inventory ----
  const getParticipantInventory = (participantId: string) => inventory.filter(i => i.participantId === participantId && i.availableQuantity > 0);
  const getBatchAvailableForParticipant = (participantId: string, batchId: string): number => {
    const item = inventory.find(i => i.participantId === participantId && i.batchId === batchId);
    return item ? item.availableQuantity : 0;
  };

  // ---- Transfers ----
  const getTransfersForParticipant = (participantId: string) => ({
    incoming: transfers.filter(t => t.receiverId === participantId),
    outgoing: transfers.filter(t => t.senderId === participantId),
  });

  const dispatchStock = async ({
    batchId, sender, receiver, quantity, vehicleNo, driverName, driverPhone, notes
  }: {
    batchId: string; sender: UserParticipant; receiver: UserParticipant; quantity: number;
    vehicleNo?: string; driverName?: string; driverPhone?: string; notes?: string;
  }): Promise<{ success: boolean; transferId?: string; message?: string }> => {
    // Validate locally first (fast feedback)
    if (sender.accountStatus !== 'verified') return { success: false, message: 'Your account is not verified.' };
    if (receiver.accountStatus !== 'verified') return { success: false, message: `Recipient (${receiver.fullName}) is not verified.` };
    if (!isTransferAllowed(sender.participantType, receiver.participantType)) {
      return { success: false, message: `Supply chain policy does not permit dispatch from ${sender.participantType.replace(/_/g, ' ')} to ${receiver.participantType.replace(/_/g, ' ')}.` };
    }
    const batch = batches.find(b => b.batchId === batchId);
    if (!batch) return { success: false, message: `Batch ${batchId} not found.` };
    if (batch.qcStatus !== 'PASSED') return { success: false, message: `Batch QC is ${batch.qcStatus}. Only PASSED batches can be dispatched.` };
    const available = getBatchAvailableForParticipant(sender.participantId, batchId);
    if (quantity <= 0 || available < quantity) return { success: false, message: `Insufficient inventory: Available ${available} ${batch.unit}, requested ${quantity}.` };

    // Try API first
    if (isApiConnected) {
      try {
        const res = await apiFetch<any>(ENDPOINTS.dispatchStock, {
          method: 'POST',
          body: JSON.stringify({
            batch_id: batchId, sender_id: sender.participantId, receiver_id: receiver.participantId,
            quantity, shipment_vehicle_no: vehicleNo || '', driver_name: driverName || '',
            driver_phone: driverPhone || '', notes: notes || '',
          }),
        });
        const mapped = apiToTransfer(res);
        setTransfers(prev => [mapped, ...prev]);
        await refreshFromApi(); // Refresh inventory + events from server
        return { success: true, transferId: mapped.transferId, message: `Stock dispatched! Transfer ID: ${mapped.transferId}` };
      } catch (err: any) {
        return { success: false, message: err.message || 'Dispatch failed.' };
      }
    }

    // Local fallback
    const transferId = `TRF-${new Date().getFullYear()}-${String(transfers.length + 1).padStart(4, '0')}`;
    setInventory(prev => prev.map(item => {
      if (item.participantId === sender.participantId && item.batchId === batchId) {
        return { ...item, availableQuantity: item.availableQuantity - quantity, dispatchedQuantity: item.dispatchedQuantity + quantity, lastUpdated: new Date().toISOString() };
      }
      return item;
    }));
    const newTransfer: Transfer = {
      transferId, batchId, productId: batch.productId, productName: batch.productName,
      senderId: sender.participantId, senderName: sender.organizationName || sender.fullName, senderType: sender.participantType,
      receiverId: receiver.participantId, receiverName: receiver.organizationName || receiver.fullName, receiverType: receiver.participantType,
      dispatchedQuantity: quantity, unit: batch.unit, status: 'DISPATCHED', dispatchedAt: new Date().toISOString(),
      shipmentVehicleNo: vehicleNo, driverName, driverPhone, notes
    };
    setTransfers(prev => [newTransfer, ...prev]);
    setTraceabilityEvents(prev => [...prev, {
      eventId: `EVT-${Date.now()}`, batchId, transferId, eventType: 'DISPATCHED',
      actorId: sender.participantId, actorName: sender.organizationName || sender.fullName, actorRole: sender.participantType,
      targetId: receiver.participantId, targetName: receiver.organizationName || receiver.fullName, targetRole: receiver.participantType,
      quantity, unit: batch.unit, location: sender.city, timestamp: new Date().toISOString(),
      verificationHash: `0x${Math.random().toString(16).substring(2, 10)}${Date.now().toString(16)}`,
      metadata: { transferId, vehicleNo, driverName }
    }]);
    return { success: true, transferId, message: `Stock dispatched! Transfer ID: ${transferId}` };
  };

  const receiveStock = async (transferId: string, receivingUser: UserParticipant, receivedQuantity?: number): Promise<{ success: boolean; message?: string }> => {
    const transfer = transfers.find(t => t.transferId === transferId);
    if (!transfer) return { success: false, message: 'Transfer record not found.' };
    if (transfer.receiverId !== receivingUser.participantId) {
      return { success: false, message: `Security check failed: This shipment is addressed to ${transfer.receiverName}, not ${receivingUser.fullName}.` };
    }
    if (transfer.status === 'RECEIVED') return { success: false, message: 'This transfer has already been accepted.' };
    if (transfer.status !== 'DISPATCHED') return { success: false, message: `Transfer is ${transfer.status}. Cannot receive.` };

    if (isApiConnected) {
      try {
        const res = await apiFetch<any>(ENDPOINTS.receiveStock(transferId), {
          method: 'POST',
          body: JSON.stringify({ receiver_id: receivingUser.participantId, received_quantity: receivedQuantity }),
        });
        setTransfers(prev => prev.map(t => t.transferId === transferId ? apiToTransfer(res) : t));
        await refreshFromApi();
        return { success: true, message: `Shipment accepted! Inventory updated.` };
      } catch (err: any) {
        return { success: false, message: err.message || 'Receive failed.' };
      }
    }

    // Local fallback
    const acceptedQty = receivedQuantity ?? transfer.dispatchedQuantity;
    const now = new Date().toISOString();
    setTransfers(prev => prev.map(t => t.transferId === transferId ? { ...t, status: 'RECEIVED', receivedQuantity: acceptedQty, receivedAt: now } : t));
    setInventory(prev => {
      const existing = prev.find(i => i.participantId === receivingUser.participantId && i.batchId === transfer.batchId);
      if (existing) {
        return prev.map(i => i.inventoryId === existing.inventoryId
          ? { ...i, availableQuantity: i.availableQuantity + acceptedQty, receivedQuantity: i.receivedQuantity + acceptedQty, lastUpdated: now }
          : i);
      }
      return [...prev, {
        inventoryId: `INV-${receivingUser.participantId}-${Date.now()}`, participantId: receivingUser.participantId,
        batchId: transfer.batchId, productId: transfer.productId, productName: transfer.productName,
        unit: transfer.unit, availableQuantity: acceptedQty, receivedQuantity: acceptedQty, dispatchedQuantity: 0, lastUpdated: now
      }];
    });
    setTraceabilityEvents(prev => [...prev, {
      eventId: `EVT-${Date.now()}`, batchId: transfer.batchId, transferId, eventType: 'RECEIVED',
      actorId: receivingUser.participantId, actorName: receivingUser.organizationName || receivingUser.fullName, actorRole: receivingUser.participantType,
      targetId: transfer.senderId, targetName: transfer.senderName, targetRole: transfer.senderType,
      quantity: acceptedQty, unit: transfer.unit, location: receivingUser.city, timestamp: now,
      verificationHash: `0x${Math.random().toString(16).substring(2, 10)}${Date.now().toString(16)}`,
      metadata: { transferId, receivedBy: receivingUser.fullName }
    }]);
    if (receivingUser.participantType === 'farmer') {
      setFarmerRecords(prev => [...prev, {
        recordId: `FRM-REC-${Date.now()}`, farmerId: receivingUser.participantId, farmerName: receivingUser.fullName,
        batchId: transfer.batchId, productName: transfer.productName, dealerName: transfer.senderName,
        dealerId: transfer.senderId, purchaseQuantity: acceptedQty, unit: transfer.unit,
        purchaseDate: now.split('T')[0], cropType: 'Wheat (Current Season)', fieldAreaAcres: 25,
        applicationMethod: 'Broadcast at First Irrigation', notes: 'Verified via VAN QR traceability system'
      }]);
    }
    return { success: true, message: `Shipment accepted! Inventory increased by ${acceptedQty} ${transfer.unit}.` };
  };

  const rejectStock = async (transferId: string, rejectingUser: UserParticipant, reason: string): Promise<{ success: boolean; message?: string }> => {
    const transfer = transfers.find(t => t.transferId === transferId);
    if (!transfer) return { success: false, message: 'Transfer not found.' };
    if (transfer.receiverId !== rejectingUser.participantId) return { success: false, message: 'Unauthorized: You are not the designated recipient.' };
    if (transfer.status !== 'DISPATCHED') return { success: false, message: `Cannot reject transfer in ${transfer.status} state.` };

    if (isApiConnected) {
      try {
        const res = await apiFetch<any>(ENDPOINTS.rejectStock(transferId), {
          method: 'POST',
          body: JSON.stringify({ receiver_id: rejectingUser.participantId, reason }),
        });
        setTransfers(prev => prev.map(t => t.transferId === transferId ? apiToTransfer(res) : t));
        await refreshFromApi();
        return { success: true, message: `Shipment rejected. Stock returned to sender's inventory.` };
      } catch (err: any) {
        return { success: false, message: err.message || 'Reject failed.' };
      }
    }

    // Local fallback
    const now = new Date().toISOString();
    setTransfers(prev => prev.map(t => t.transferId === transferId ? { ...t, status: 'REJECTED', rejectedAt: now, rejectionReason: reason } : t));
    setInventory(prev => prev.map(i => {
      if (i.participantId === transfer.senderId && i.batchId === transfer.batchId) {
        return { ...i, availableQuantity: i.availableQuantity + transfer.dispatchedQuantity, dispatchedQuantity: Math.max(0, i.dispatchedQuantity - transfer.dispatchedQuantity), lastUpdated: now };
      }
      return i;
    }));
    setTraceabilityEvents(prev => [...prev, {
      eventId: `EVT-${Date.now()}`, batchId: transfer.batchId, transferId, eventType: 'TRANSFERRED',
      actorId: rejectingUser.participantId, actorName: rejectingUser.organizationName || rejectingUser.fullName, actorRole: rejectingUser.participantType,
      targetId: transfer.senderId, targetName: transfer.senderName, targetRole: transfer.senderType,
      quantity: transfer.dispatchedQuantity, unit: transfer.unit, timestamp: now,
      verificationHash: `0x${Math.random().toString(16).substring(2, 10)}${Date.now().toString(16)}`,
      metadata: { action: 'REJECTED_BY_RECEIVER', reason }
    }]);
    return { success: true, message: `Shipment rejected. Stock restored to sender.` };
  };

  const getBatchEvents = (batchId: string) =>
    traceabilityEvents.filter(e => e.batchId.toUpperCase() === batchId.toUpperCase()).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const recordFarmerPurchase = (recordData: Omit<FarmerFieldRecord, 'recordId'>) => {
    setFarmerRecords(prev => [{ ...recordData, recordId: `FRM-REC-${Date.now()}` }, ...prev]);
  };

  const resetToInitialDemoData = () => {
    Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
    localStorage.removeItem('van_traceability_users_v1');
    localStorage.removeItem('van_traceability_active_user_v1');
    setIntermediaryTypes(INITIAL_INTERMEDIARY_TYPES); setSupplyChainRules(INITIAL_SUPPLY_CHAIN_RULES);
    setProducts(INITIAL_PRODUCTS); setBatches(INITIAL_BATCHES); setTransfers(INITIAL_TRANSFERS);
    setInventory(INITIAL_INVENTORY); setTraceabilityEvents(INITIAL_TRACEABILITY_EVENTS); setFarmerRecords(INITIAL_FARMER_RECORDS);
    window.location.reload();
  };

  return (
    <DataContext.Provider value={{
      intermediaryTypes, addIntermediaryType, updateIntermediaryType, toggleIntermediaryTypeActive,
      supplyChainRules, updateSupplyChainRule, addSupplyChainRule, isTransferAllowed,
      products, addProduct,
      batches, createBatch, updateQCStatus, getBatchById,
      inventory, getParticipantInventory, getBatchAvailableForParticipant,
      transfers, getTransfersForParticipant, dispatchStock, receiveStock, rejectStock,
      traceabilityEvents, getBatchEvents,
      farmerRecords, recordFarmerPurchase,
      resetToInitialDemoData, isApiConnected, refreshFromApi,
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
};
