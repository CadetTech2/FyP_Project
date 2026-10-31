import React, { createContext, useContext, useState, useEffect } from 'react';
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

interface DataContextType {
  // Types & Rules
  intermediaryTypes: IntermediaryTypeConfig[];
  addIntermediaryType: (type: Omit<IntermediaryTypeConfig, 'typeId'>) => void;
  updateIntermediaryType: (typeId: string, updates: Partial<IntermediaryTypeConfig>) => void;
  toggleIntermediaryTypeActive: (typeId: string) => void;
  supplyChainRules: SupplyChainRule[];
  updateSupplyChainRule: (ruleId: string, isAllowed: boolean) => void;
  addSupplyChainRule: (senderType: string, receiverType: string, isAllowed: boolean, notes?: string) => void;
  isTransferAllowed: (senderType: string, receiverType: string) => boolean;

  // Products
  products: Product[];
  addProduct: (product: Omit<Product, 'productId' | 'createdAt'>) => string;

  // Batches
  batches: Batch[];
  createBatch: (batchData: Omit<Batch, 'qrCodePayload' | 'createdAt' | 'currentQuantity'>) => { success: boolean; batchId: string; message?: string };
  updateQCStatus: (batchId: string, qcStatus: QCStatus, remarks: string, testedBy: string) => { success: boolean; message?: string };
  getBatchById: (batchId: string) => Batch | undefined;

  // Inventory
  inventory: ParticipantInventoryItem[];
  getParticipantInventory: (participantId: string) => ParticipantInventoryItem[];
  getBatchAvailableForParticipant: (participantId: string, batchId: string) => number;

  // Transfers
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
  }) => { success: boolean; transferId?: string; message?: string };
  receiveStock: (transferId: string, receivingUser: UserParticipant, receivedQuantity?: number) => { success: boolean; message?: string };
  rejectStock: (transferId: string, rejectingUser: UserParticipant, reason: string) => { success: boolean; message?: string };

  // Traceability
  traceabilityEvents: TraceabilityEvent[];
  getBatchEvents: (batchId: string) => TraceabilityEvent[];

  // Farmer
  farmerRecords: FarmerFieldRecord[];
  recordFarmerPurchase: (record: Omit<FarmerFieldRecord, 'recordId'>) => void;

  // Utilities
  resetToInitialDemoData: () => void;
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

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Intermediary Types
  const [intermediaryTypes, setIntermediaryTypes] = useState<IntermediaryTypeConfig[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TYPES);
    return saved ? JSON.parse(saved) : INITIAL_INTERMEDIARY_TYPES;
  });

  // 2. Supply Chain Rules
  const [supplyChainRules, setSupplyChainRules] = useState<SupplyChainRule[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.RULES);
    return saved ? JSON.parse(saved) : INITIAL_SUPPLY_CHAIN_RULES;
  });

  // 3. Products
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  // 4. Batches
  const [batches, setBatches] = useState<Batch[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BATCHES);
    return saved ? JSON.parse(saved) : INITIAL_BATCHES;
  });

  // 5. Transfers
  const [transfers, setTransfers] = useState<Transfer[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TRANSFERS);
    return saved ? JSON.parse(saved) : INITIAL_TRANSFERS;
  });

  // 6. Inventory
  const [inventory, setInventory] = useState<ParticipantInventoryItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.INVENTORY);
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  });

  // 7. Traceability Events
  const [traceabilityEvents, setTraceabilityEvents] = useState<TraceabilityEvent[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.EVENTS);
    return saved ? JSON.parse(saved) : INITIAL_TRACEABILITY_EVENTS;
  });

  // 8. Farmer Records
  const [farmerRecords, setFarmerRecords] = useState<FarmerFieldRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FARMER_RECORDS);
    return saved ? JSON.parse(saved) : INITIAL_FARMER_RECORDS;
  });

  // Sync to localStorage
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.TYPES, JSON.stringify(intermediaryTypes)); }, [intermediaryTypes]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.RULES, JSON.stringify(supplyChainRules)); }, [supplyChainRules]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(batches)); }, [batches]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.TRANSFERS, JSON.stringify(transfers)); }, [transfers]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory)); }, [inventory]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(traceabilityEvents)); }, [traceabilityEvents]);
  useEffect(() => { localStorage.setItem(STORAGE_KEYS.FARMER_RECORDS, JSON.stringify(farmerRecords)); }, [farmerRecords]);

  // Helper to check transfer eligibility dynamically
  const isTransferAllowed = (senderType: string, receiverType: string): boolean => {
    // Check if both participant types are active
    const senderConfig = intermediaryTypes.find(t => t.categoryKey === senderType);
    const receiverConfig = intermediaryTypes.find(t => t.categoryKey === receiverType);
    if (senderConfig && !senderConfig.isActive) return false;
    if (receiverConfig && !receiverConfig.isActive) return false;

    // Check specific rule
    const rule = supplyChainRules.find(
      r => r.senderType === senderType && r.receiverType === receiverType
    );
    return rule ? rule.isAllowed : false;
  };

  // Intermediary Type Handlers
  const addIntermediaryType = (typeData: Omit<IntermediaryTypeConfig, 'typeId'>) => {
    const typeId = `type-${typeData.categoryKey.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
    const newType: IntermediaryTypeConfig = {
      ...typeData,
      typeId
    };
    setIntermediaryTypes(prev => [...prev, newType]);
  };

  const updateIntermediaryType = (typeId: string, updates: Partial<IntermediaryTypeConfig>) => {
    setIntermediaryTypes(prev => prev.map(t => t.typeId === typeId ? { ...t, ...updates } : t));
  };

  const toggleIntermediaryTypeActive = (typeId: string) => {
    setIntermediaryTypes(prev => prev.map(t => {
      if (t.typeId === typeId) {
        return { ...t, isActive: !t.isActive };
      }
      return t;
    }));
  };

  // Supply Chain Rules Handlers
  const updateSupplyChainRule = (ruleId: string, isAllowed: boolean) => {
    setSupplyChainRules(prev => prev.map(r => r.ruleId === ruleId ? { ...r, isAllowed } : r));
  };

  const addSupplyChainRule = (senderType: string, receiverType: string, isAllowed: boolean, notes?: string) => {
    const existingIndex = supplyChainRules.findIndex(r => r.senderType === senderType && r.receiverType === receiverType);
    if (existingIndex >= 0) {
      setSupplyChainRules(prev => prev.map((r, i) => i === existingIndex ? { ...r, isAllowed, notes: notes || r.notes } : r));
    } else {
      const newRule: SupplyChainRule = {
        ruleId: `rule-${senderType}-${receiverType}-${Date.now()}`,
        senderType,
        receiverType,
        isAllowed,
        notes
      };
      setSupplyChainRules(prev => [...prev, newRule]);
    }
  };

  // Product Handlers
  const addProduct = (prodData: Omit<Product, 'productId' | 'createdAt'>): string => {
    const productId = `PROD-${prodData.productCode.toUpperCase()}-${Date.now().toString().slice(-4)}`;
    const newProduct: Product = {
      ...prodData,
      productId,
      createdAt: new Date().toISOString()
    };
    setProducts(prev => [newProduct, ...prev]);
    return productId;
  };

  // Batch Handlers
  const createBatch = (batchData: Omit<Batch, 'qrCodePayload' | 'createdAt' | 'currentQuantity'>) => {
    // Check if batchId already exists
    if (batches.some(b => b.batchId.toUpperCase() === batchData.batchId.toUpperCase())) {
      return { success: false, batchId: batchData.batchId, message: `Batch ID ${batchData.batchId} already exists! Batch IDs must be unique.` };
    }

    // Origin host for QR code
    const origin = window.location.origin;
    const qrCodePayload = `${origin}/trace/${encodeURIComponent(batchData.batchId)}`;

    const newBatch: Batch = {
      ...batchData,
      batchId: batchData.batchId.toUpperCase(),
      currentQuantity: batchData.initialQuantity,
      qrCodePayload,
      createdAt: new Date().toISOString()
    };

    setBatches(prev => [newBatch, ...prev]);

    // Initialize manufacturer inventory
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

    // Record MANUFACTURED traceability event
    const mfgEvent: TraceabilityEvent = {
      eventId: `EVT-${Date.now()}-1`,
      batchId: newBatch.batchId,
      eventType: 'MANUFACTURED',
      actorId: batchData.manufacturerId,
      actorName: batchData.manufacturerName,
      actorRole: 'Manufacturer',
      quantity: newBatch.initialQuantity,
      unit: newBatch.unit,
      location: newBatch.manufacturingLocation,
      timestamp: new Date().toISOString(),
      verificationHash: `0x${Math.random().toString(16).substring(2, 10)}${Date.now().toString(16)}`,
      metadata: {
        productCode: newBatch.productCode,
        productName: newBatch.productName,
        productionDate: newBatch.productionDate,
        expiryDate: newBatch.expiryDate,
        qcStatus: newBatch.qcStatus
      }
    };

    const initialEvents = [mfgEvent];

    // If batch was created with QC PASSED immediately, add QC event
    if (newBatch.qcStatus === 'PASSED') {
      initialEvents.push({
        eventId: `EVT-${Date.now()}-2`,
        batchId: newBatch.batchId,
        eventType: 'QC_PASSED',
        actorId: batchData.manufacturerId,
        actorName: batchData.qcTestedBy || 'Quality Control Division',
        actorRole: 'QC Inspector',
        quantity: newBatch.initialQuantity,
        unit: newBatch.unit,
        location: newBatch.manufacturingLocation,
        timestamp: new Date().toISOString(),
        verificationHash: `0x${Math.random().toString(16).substring(2, 10)}${Date.now().toString(16)}`,
        metadata: {
          qcRemarks: newBatch.qcReportRemarks || 'Passed standard specifications'
        }
      });
    }

    setTraceabilityEvents(prev => [...prev, ...initialEvents]);

    return { success: true, batchId: newBatch.batchId };
  };

  const updateQCStatus = (batchId: string, qcStatus: QCStatus, remarks: string, testedBy: string) => {
    const targetBatch = batches.find(b => b.batchId === batchId);
    if (!targetBatch) {
      return { success: false, message: 'Batch not found.' };
    }

    setBatches(prev => prev.map(b => {
      if (b.batchId === batchId) {
        return {
          ...b,
          qcStatus,
          qcReportRemarks: remarks,
          qcTestedBy: testedBy,
          qcTestDate: new Date().toISOString()
        };
      }
      return b;
    }));

    // Record Traceability Event for QC
    const eventType: TraceabilityEvent['eventType'] = qcStatus === 'PASSED' ? 'QC_PASSED' : 'QC_FAILED';
    const qcEvent: TraceabilityEvent = {
      eventId: `EVT-${Date.now()}`,
      batchId,
      eventType,
      actorId: targetBatch.manufacturerId,
      actorName: testedBy,
      actorRole: 'Quality Control Lead',
      quantity: targetBatch.initialQuantity,
      unit: targetBatch.unit,
      location: targetBatch.manufacturingLocation,
      timestamp: new Date().toISOString(),
      verificationHash: `0x${Math.random().toString(16).substring(2, 10)}${Date.now().toString(16)}`,
      metadata: {
        qcStatus,
        remarks,
        testedBy
      }
    };
    setTraceabilityEvents(prev => [...prev, qcEvent]);

    return { success: true, message: `Batch ${batchId} QC status updated to ${qcStatus}.` };
  };

  const getBatchById = (batchId: string) => {
    return batches.find(b => b.batchId.toUpperCase() === batchId.toUpperCase());
  };

  // Inventory Handlers
  const getParticipantInventory = (participantId: string) => {
    return inventory.filter(i => i.participantId === participantId && i.availableQuantity > 0);
  };

  const getBatchAvailableForParticipant = (participantId: string, batchId: string): number => {
    const item = inventory.find(i => i.participantId === participantId && i.batchId === batchId);
    return item ? item.availableQuantity : 0;
  };

  // Transfers & Stock Movement Handlers
  const getTransfersForParticipant = (participantId: string) => {
    return {
      incoming: transfers.filter(t => t.receiverId === participantId),
      outgoing: transfers.filter(t => t.senderId === participantId)
    };
  };

  const dispatchStock = ({
    batchId,
    sender,
    receiver,
    quantity,
    vehicleNo,
    driverName,
    driverPhone,
    notes
  }: {
    batchId: string;
    sender: UserParticipant;
    receiver: UserParticipant;
    quantity: number;
    vehicleNo?: string;
    driverName?: string;
    driverPhone?: string;
    notes?: string;
  }) => {
    // Business Rule 1: Verification check
    if (sender.accountStatus !== 'verified') {
      return { success: false, message: 'Your account is not verified. Unverified accounts cannot dispatch stock.' };
    }
    if (receiver.accountStatus !== 'verified') {
      return { success: false, message: `The recipient (${receiver.fullName}) is not verified.` };
    }

    // Business Rule 2: Dynamic Supply Chain Route Validation
    if (!isTransferAllowed(sender.participantType, receiver.participantType)) {
      return {
        success: false,
        message: `Transfer blocked: Active supply-chain policy does not permit direct dispatch from ${sender.participantType.replace('_', ' ')} to ${receiver.participantType.replace('_', ' ')}. Configure this route in Supply Chain Configuration if required.`
      };
    }

    // Business Rule 3: Batch QC Status Check
    const batch = batches.find(b => b.batchId === batchId);
    if (!batch) {
      return { success: false, message: `Batch ${batchId} does not exist.` };
    }
    if (batch.qcStatus !== 'PASSED') {
      return {
        success: false,
        message: `DISPATCH BLOCKED: Batch QC status is ${batch.qcStatus}. Only QC PASSED batches can be dispatched into the supply chain.`
      };
    }

    // Business Rule 4: Sender Available Inventory Check
    const senderInv = inventory.find(i => i.participantId === sender.participantId && i.batchId === batchId);
    const available = senderInv ? senderInv.availableQuantity : 0;
    if (available < quantity || quantity <= 0) {
      return {
        success: false,
        message: `Insufficient inventory: Available quantity is ${available} ${batch.unit}, cannot dispatch ${quantity} ${batch.unit}.`
      };
    }

    const transferId = `TRF-${new Date().getFullYear()}-${String(transfers.length + 1).padStart(4, '0')}`;

    // Deduct sender's available stock immediately to prevent double-spending/over-allocation
    setInventory(prev => prev.map(item => {
      if (item.participantId === sender.participantId && item.batchId === batchId) {
        return {
          ...item,
          availableQuantity: item.availableQuantity - quantity,
          dispatchedQuantity: item.dispatchedQuantity + quantity,
          lastUpdated: new Date().toISOString()
        };
      }
      return item;
    }));

    // If manufacturer, also update currentQuantity on batch
    if (sender.participantType === 'manufacturer') {
      setBatches(prev => prev.map(b => b.batchId === batchId ? { ...b, currentQuantity: Math.max(0, b.currentQuantity - quantity) } : b));
    }

    const newTransfer: Transfer = {
      transferId,
      batchId,
      productId: batch.productId,
      productName: batch.productName,
      senderId: sender.participantId,
      senderName: sender.organizationName || sender.fullName,
      senderType: sender.participantType,
      receiverId: receiver.participantId,
      receiverName: receiver.organizationName || receiver.fullName,
      receiverType: receiver.participantType,
      dispatchedQuantity: quantity,
      unit: batch.unit,
      status: 'DISPATCHED',
      dispatchedAt: new Date().toISOString(),
      shipmentVehicleNo: vehicleNo,
      driverName,
      driverPhone,
      notes
    };

    setTransfers(prev => [newTransfer, ...prev]);

    // Append DISPATCHED traceability event
    const dispatchEvent: TraceabilityEvent = {
      eventId: `EVT-${Date.now()}`,
      batchId,
      transferId,
      eventType: sender.participantType === 'dealer' && receiver.participantType === 'farmer' ? 'SOLD_TO_FARMER' : 'DISPATCHED',
      actorId: sender.participantId,
      actorName: sender.organizationName || sender.fullName,
      actorRole: sender.participantType,
      targetId: receiver.participantId,
      targetName: receiver.organizationName || receiver.fullName,
      targetRole: receiver.participantType,
      quantity,
      unit: batch.unit,
      location: sender.city ? `${sender.city}, ${sender.businessAddress}` : sender.businessAddress,
      timestamp: new Date().toISOString(),
      verificationHash: `0x${Math.random().toString(16).substring(2, 10)}${Date.now().toString(16)}`,
      metadata: {
        transferId,
        vehicleNo,
        driverName
      }
    };

    setTraceabilityEvents(prev => [...prev, dispatchEvent]);

    return {
      success: true,
      transferId,
      message: `Stock successfully dispatched! Transfer ID: ${transferId}`
    };
  };

  const receiveStock = (transferId: string, receivingUser: UserParticipant, receivedQuantity?: number) => {
    const transfer = transfers.find(t => t.transferId === transferId);
    if (!transfer) {
      return { success: false, message: 'Transfer record not found.' };
    }

    // Business Rule: Only the intended recipient can accept
    if (transfer.receiverId !== receivingUser.participantId) {
      return {
        success: false,
        message: `Security check failed: You are logged in as ${receivingUser.fullName} (${receivingUser.participantId}), but this shipment is addressed to ${transfer.receiverName} (${transfer.receiverId}). You cannot accept someone else's transfer.`
      };
    }

    // Business Rule: Cannot receive twice
    if (transfer.status === 'RECEIVED') {
      return { success: false, message: 'This transfer has already been accepted and confirmed.' };
    }
    if (transfer.status === 'REJECTED' || transfer.status === 'CANCELLED') {
      return { success: false, message: `This transfer was previously ${transfer.status.toLowerCase()} and cannot be accepted.` };
    }

    const acceptedQty = receivedQuantity !== undefined ? receivedQuantity : transfer.dispatchedQuantity;
    const now = new Date().toISOString();

    // 1. Mark transfer as RECEIVED
    setTransfers(prev => prev.map(t => {
      if (t.transferId === transferId) {
        return {
          ...t,
          status: 'RECEIVED',
          receivedQuantity: acceptedQty,
          receivedAt: now
        };
      }
      return t;
    }));

    // 2. Increase recipient's inventory
    setInventory(prev => {
      const existing = prev.find(i => i.participantId === receivingUser.participantId && i.batchId === transfer.batchId);
      if (existing) {
        return prev.map(i => {
          if (i.inventoryId === existing.inventoryId) {
            return {
              ...i,
              availableQuantity: i.availableQuantity + acceptedQty,
              receivedQuantity: i.receivedQuantity + acceptedQty,
              lastUpdated: now
            };
          }
          return i;
        });
      } else {
        const newItem: ParticipantInventoryItem = {
          inventoryId: `INV-${receivingUser.participantId}-${Date.now()}`,
          participantId: receivingUser.participantId,
          batchId: transfer.batchId,
          productId: transfer.productId,
          productName: transfer.productName,
          unit: transfer.unit,
          availableQuantity: acceptedQty,
          receivedQuantity: acceptedQty,
          dispatchedQuantity: 0,
          lastUpdated: now
        };
        return [...prev, newItem];
      }
    });

    // 3. Append RECEIVED traceability event
    const receiveEvent: TraceabilityEvent = {
      eventId: `EVT-${Date.now()}`,
      batchId: transfer.batchId,
      transferId: transfer.transferId,
      eventType: receivingUser.participantType === 'farmer' ? 'FIELD_APPLIED' : 'RECEIVED',
      actorId: receivingUser.participantId,
      actorName: receivingUser.organizationName || receivingUser.fullName,
      actorRole: receivingUser.participantType,
      targetId: transfer.senderId,
      targetName: transfer.senderName,
      targetRole: transfer.senderType,
      quantity: acceptedQty,
      unit: transfer.unit,
      location: receivingUser.city ? `${receivingUser.city}, ${receivingUser.businessAddress}` : receivingUser.businessAddress,
      timestamp: now,
      verificationHash: `0x${Math.random().toString(16).substring(2, 10)}${Date.now().toString(16)}`,
      metadata: {
        transferId: transfer.transferId,
        receivedBy: receivingUser.fullName,
        dispatchedQuantity: transfer.dispatchedQuantity,
        receivedQuantity: acceptedQty
      }
    };

    setTraceabilityEvents(prev => [...prev, receiveEvent]);

    // If farmer, also create default farmer field record
    if (receivingUser.participantType === 'farmer') {
      const newFarmerRecord: FarmerFieldRecord = {
        recordId: `FRM-REC-${Date.now()}`,
        farmerId: receivingUser.participantId,
        farmerName: receivingUser.fullName,
        batchId: transfer.batchId,
        productName: transfer.productName,
        dealerName: transfer.senderName,
        dealerId: transfer.senderId,
        purchaseQuantity: acceptedQty,
        unit: transfer.unit,
        purchaseDate: now.split('T')[0],
        cropType: 'Wheat (Current Season)',
        fieldAreaAcres: 25,
        applicationMethod: 'Broadcast at First Irrigation',
        notes: 'Verified via Vanguard QR traceability system'
      };
      setFarmerRecords(prev => [newFarmerRecord, ...prev]);
    }

    return {
      success: true,
      message: `Shipment accepted successfully! Inventory increased by ${acceptedQty} ${transfer.unit}.`
    };
  };

  const rejectStock = (transferId: string, rejectingUser: UserParticipant, reason: string) => {
    const transfer = transfers.find(t => t.transferId === transferId);
    if (!transfer) return { success: false, message: 'Transfer not found.' };

    if (transfer.receiverId !== rejectingUser.participantId) {
      return { success: false, message: 'Unauthorized: You are not the designated recipient.' };
    }

    if (transfer.status !== 'DISPATCHED') {
      return { success: false, message: `Cannot reject transfer in ${transfer.status} state.` };
    }

    const now = new Date().toISOString();

    // 1. Mark transfer as REJECTED
    setTransfers(prev => prev.map(t => {
      if (t.transferId === transferId) {
        return {
          ...t,
          status: 'REJECTED',
          rejectedAt: now,
          rejectionReason: reason
        };
      }
      return t;
    }));

    // 2. Return the stock back to the sender's available inventory
    setInventory(prev => prev.map(i => {
      if (i.participantId === transfer.senderId && i.batchId === transfer.batchId) {
        return {
          ...i,
          availableQuantity: i.availableQuantity + transfer.dispatchedQuantity,
          dispatchedQuantity: Math.max(0, i.dispatchedQuantity - transfer.dispatchedQuantity),
          lastUpdated: now
        };
      }
      return i;
    }));

    // 3. Append traceability event
    const rejectEvent: TraceabilityEvent = {
      eventId: `EVT-${Date.now()}`,
      batchId: transfer.batchId,
      transferId: transfer.transferId,
      eventType: 'TRANSFERRED',
      actorId: rejectingUser.participantId,
      actorName: rejectingUser.organizationName || rejectingUser.fullName,
      actorRole: rejectingUser.participantType,
      targetId: transfer.senderId,
      targetName: transfer.senderName,
      targetRole: transfer.senderType,
      quantity: transfer.dispatchedQuantity,
      unit: transfer.unit,
      timestamp: now,
      verificationHash: `0x${Math.random().toString(16).substring(2, 10)}${Date.now().toString(16)}`,
      metadata: {
        action: 'REJECTED_BY_RECEIVER',
        reason
      }
    };
    setTraceabilityEvents(prev => [...prev, rejectEvent]);

    return {
      success: true,
      message: `Shipment rejected. Stock of ${transfer.dispatchedQuantity} ${transfer.unit} has been restored to sender's inventory.`
    };
  };

  const getBatchEvents = (batchId: string) => {
    return traceabilityEvents
      .filter(e => e.batchId.toUpperCase() === batchId.toUpperCase())
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  };

  const recordFarmerPurchase = (recordData: Omit<FarmerFieldRecord, 'recordId'>) => {
    const newRecord: FarmerFieldRecord = {
      ...recordData,
      recordId: `FRM-REC-${Date.now()}`
    };
    setFarmerRecords(prev => [newRecord, ...prev]);
  };

  const resetToInitialDemoData = () => {
    localStorage.removeItem(STORAGE_KEYS.TYPES);
    localStorage.removeItem(STORAGE_KEYS.RULES);
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.BATCHES);
    localStorage.removeItem(STORAGE_KEYS.TRANSFERS);
    localStorage.removeItem(STORAGE_KEYS.INVENTORY);
    localStorage.removeItem(STORAGE_KEYS.EVENTS);
    localStorage.removeItem(STORAGE_KEYS.FARMER_RECORDS);
    localStorage.removeItem('van_traceability_users_v1');
    localStorage.removeItem('van_traceability_active_user_v1');

    setIntermediaryTypes(INITIAL_INTERMEDIARY_TYPES);
    setSupplyChainRules(INITIAL_SUPPLY_CHAIN_RULES);
    setProducts(INITIAL_PRODUCTS);
    setBatches(INITIAL_BATCHES);
    setTransfers(INITIAL_TRANSFERS);
    setInventory(INITIAL_INVENTORY);
    setTraceabilityEvents(INITIAL_TRACEABILITY_EVENTS);
    setFarmerRecords(INITIAL_FARMER_RECORDS);

    window.location.reload();
  };

  return (
    <DataContext.Provider
      value={{
        intermediaryTypes,
        addIntermediaryType,
        updateIntermediaryType,
        toggleIntermediaryTypeActive,
        supplyChainRules,
        updateSupplyChainRule,
        addSupplyChainRule,
        isTransferAllowed,
        products,
        addProduct,
        batches,
        createBatch,
        updateQCStatus,
        getBatchById,
        inventory,
        getParticipantInventory,
        getBatchAvailableForParticipant,
        transfers,
        getTransfersForParticipant,
        dispatchStock,
        receiveStock,
        rejectStock,
        traceabilityEvents,
        getBatchEvents,
        farmerRecords,
        recordFarmerPurchase,
        resetToInitialDemoData
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
