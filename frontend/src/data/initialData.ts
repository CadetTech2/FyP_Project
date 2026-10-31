import {
  UserParticipant,
  IntermediaryTypeConfig,
  SupplyChainRule,
  Product,
  Batch,
  Transfer,
  ParticipantInventoryItem,
  TraceabilityEvent,
  FarmerFieldRecord
} from '../types';

export const INITIAL_INTERMEDIARY_TYPES: IntermediaryTypeConfig[] = [
  {
    typeId: 'type-manufacturer',
    typeName: 'Manufacturer (VAN)',
    categoryKey: 'manufacturer',
    description: 'Primary production plant and packaging facility',
    isSystemDefault: true,
    isActive: true,
    orderIndex: 1,
    iconName: 'Factory'
  },
  {
    typeId: 'type-distributor',
    typeName: 'Tier-1 Distributor',
    categoryKey: 'distributor',
    description: 'Primary wholesale regional distributor',
    isSystemDefault: true,
    isActive: true,
    orderIndex: 2,
    iconName: 'Building2'
  },
  {
    typeId: 'type-sub_distributor',
    typeName: 'Sub-Distributor / Logistics Hub',
    categoryKey: 'sub_distributor',
    description: 'Divisional hub or secondary distributor',
    isSystemDefault: true,
    isActive: true,
    orderIndex: 3,
    iconName: 'Truck'
  },
  {
    typeId: 'type-dealer',
    typeName: 'Dealer / Retail Seller',
    categoryKey: 'dealer',
    description: 'Local retail dealer selling directly to farmers',
    isSystemDefault: true,
    isActive: true,
    orderIndex: 4,
    iconName: 'Store'
  },
  {
    typeId: 'type-farmer',
    typeName: 'Farmer / End User',
    categoryKey: 'farmer',
    description: 'Final agricultural producer and consumer',
    isSystemDefault: true,
    isActive: true,
    orderIndex: 5,
    iconName: 'Sprout'
  },
  {
    typeId: 'type-regional_warehouse',
    typeName: 'Regional Warehouse (Custom)',
    categoryKey: 'regional_warehouse',
    description: 'Buffer storage depot for high-demand seasons',
    isSystemDefault: false,
    isActive: true,
    orderIndex: 6,
    iconName: 'Warehouse'
  }
];

export const INITIAL_SUPPLY_CHAIN_RULES: SupplyChainRule[] = [
  {
    ruleId: 'rule-mfg-dist',
    senderType: 'manufacturer',
    receiverType: 'distributor',
    isAllowed: true,
    notes: 'Standard primary distribution route'
  },
  {
    ruleId: 'rule-dist-subdist',
    senderType: 'distributor',
    receiverType: 'sub_distributor',
    isAllowed: true,
    notes: 'Wholesale to divisional logistics hub'
  },
  {
    ruleId: 'rule-subdist-dealer',
    senderType: 'sub_distributor',
    receiverType: 'dealer',
    isAllowed: true,
    notes: 'Logistics hub to licensed local dealer'
  },
  {
    ruleId: 'rule-dealer-farmer',
    senderType: 'dealer',
    receiverType: 'farmer',
    isAllowed: true,
    notes: 'Direct retail sale from dealer to registered farmer'
  },
  {
    ruleId: 'rule-dist-dealer',
    senderType: 'distributor',
    receiverType: 'dealer',
    isAllowed: false,
    notes: 'Direct distributor to dealer bypass (configurable)'
  },
  {
    ruleId: 'rule-mfg-dealer',
    senderType: 'manufacturer',
    receiverType: 'dealer',
    isAllowed: false,
    notes: 'Direct manufacturer to dealer dispatch (configurable)'
  },
  {
    ruleId: 'rule-mfg-farmer',
    senderType: 'manufacturer',
    receiverType: 'farmer',
    isAllowed: false,
    notes: 'Direct factory to institutional large farm'
  }
];

export const INITIAL_USERS: UserParticipant[] = [
  {
    userId: 'user-admin-1',
    participantId: 'PART-ADM-001',
    fullName: 'System Administrator',
    email: 'admin@vanfert.com',
    phone: '+92 300 1234567',
    cnic: '38403-1234567-1',
    organizationName: 'VAN Headquarters (Vanguard Fertilizers)',
    organizationType: 'Regulatory & Governance',
    participantType: 'super_admin',
    businessAddress: 'Corporate Tower, Namal / Mianwali Highway',
    city: 'Mianwali',
    district: 'Mianwali',
    accountStatus: 'verified',
    createdAt: '2026-01-10T08:00:00Z',
    approvedAt: '2026-01-10T08:00:00Z',
    approvedBy: 'SYSTEM_ROOT'
  },
  {
    userId: 'user-mfg-1',
    participantId: 'PART-MAN-001',
    fullName: 'VAN Production Plant #1',
    email: 'plant@vanfert.com',
    phone: '+92 301 9876543',
    cnic: '38403-7654321-3',
    organizationName: 'Vanguard Fertilizer Manufacturing Complex',
    organizationType: 'Manufacturer',
    participantType: 'manufacturer',
    businessAddress: 'Industrial Zone, Plot 14-A, Mianwali Complex',
    city: 'Mianwali',
    district: 'Mianwali',
    accountStatus: 'verified',
    createdAt: '2026-01-15T09:00:00Z',
    approvedAt: '2026-01-15T10:00:00Z',
    approvedBy: 'PART-ADM-001'
  },
  {
    userId: 'user-dist-1',
    participantId: 'PART-DIS-001',
    fullName: 'GreenValley Agri Distributors',
    email: 'distributor@greenvalley.com',
    phone: '+92 321 4567890',
    cnic: '38101-2345678-5',
    organizationName: 'GreenValley Agri Solutions Ltd.',
    organizationType: 'Distributor',
    participantType: 'distributor',
    businessAddress: 'Grain Market Road, Depot 12',
    city: 'Multan',
    district: 'Multan',
    accountStatus: 'verified',
    createdAt: '2026-01-20T11:00:00Z',
    approvedAt: '2026-01-20T14:30:00Z',
    approvedBy: 'PART-ADM-001'
  },
  {
    userId: 'user-subdist-1',
    participantId: 'PART-SUB-001',
    fullName: 'Indus Farm Logistics Hub',
    email: 'logistics@indusfarm.pk',
    phone: '+92 333 5678901',
    cnic: '38201-3456789-7',
    organizationName: 'Indus Agro Logistics & Warehousing',
    organizationType: 'Sub-Distributor',
    participantType: 'sub_distributor',
    businessAddress: 'Bypass Road, Near Dry Port',
    city: 'Sargodha',
    district: 'Sargodha',
    accountStatus: 'verified',
    createdAt: '2026-01-22T10:15:00Z',
    approvedAt: '2026-01-22T15:00:00Z',
    approvedBy: 'PART-ADM-001'
  },
  {
    userId: 'user-dealer-1',
    participantId: 'PART-DEA-001',
    fullName: 'Kissan Sahulat Agro Center',
    email: 'dealer@kissansahulat.com',
    phone: '+92 345 6789012',
    cnic: '38301-4567890-9',
    organizationName: 'Kissan Sahulat Agri Stores',
    organizationType: 'Dealer / Retailer',
    participantType: 'dealer',
    businessAddress: 'Shop #4, Ghalla Mandi',
    city: 'Bhakkar',
    district: 'Bhakkar',
    accountStatus: 'verified',
    createdAt: '2026-01-25T09:30:00Z',
    approvedAt: '2026-01-25T12:00:00Z',
    approvedBy: 'PART-ADM-001'
  },
  {
    userId: 'user-farmer-1',
    participantId: 'PART-FAR-001',
    fullName: 'Chaudhry Tariq Mehmood',
    email: 'farmer.tariq@gmail.com',
    phone: '+92 300 7890123',
    cnic: '38302-5678901-1',
    organizationName: 'Mehmood Model Agri Farm (80 Acres)',
    organizationType: 'Farmer',
    participantType: 'farmer',
    businessAddress: 'Chak 42-DB, Tehsil Mankera',
    city: 'Bhakkar',
    district: 'Bhakkar',
    accountStatus: 'verified',
    createdAt: '2026-02-01T08:00:00Z',
    approvedAt: '2026-02-01T08:15:00Z',
    approvedBy: 'PART-ADM-001'
  },
  {
    userId: 'user-pending-1',
    participantId: 'PART-DEA-002',
    fullName: 'Bilal Zarai Khidmat Markaz',
    email: 'bilal.agri@outlook.com',
    phone: '+92 312 8901234',
    cnic: '38402-6789012-3',
    organizationName: 'Bilal Agri Services & Fertilizers',
    organizationType: 'Dealer',
    participantType: 'dealer',
    businessAddress: 'Railway Road, Mandi Town',
    city: 'Mianwali',
    district: 'Mianwali',
    registrationDocUrl: 'https://example.com/docs/dealer-license.pdf',
    accountStatus: 'pending_verification',
    createdAt: '2026-10-30T10:00:00Z'
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    productId: 'PROD-UREA-01',
    productName: 'Vanguard Granular Urea (46% N)',
    productCode: 'VAN-UREA',
    category: 'Nitrogenous Fertilizer',
    description: 'High-purity slow-release prilled Urea designed for optimal root absorption and reduced nitrogen volatilization.',
    packagingType: '50kg Woven Polypropylene Bag with Inner Liner',
    packageWeight: 50,
    packageUnit: 'kg',
    manufacturerName: 'Vanguard Fertilizers Ltd.',
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    productId: 'PROD-DAP-02',
    productName: 'Vanguard Premium DAP (18-46-0)',
    productCode: 'VAN-DAP',
    category: 'Phosphatic Fertilizer',
    description: 'Granular Di-Ammonium Phosphate promoting early root growth and robust flowering in wheat, cotton, and maize.',
    packagingType: '50kg Moisture-Proof Laminated Bag',
    packageWeight: 50,
    packageUnit: 'kg',
    manufacturerName: 'Vanguard Fertilizers Ltd.',
    createdAt: '2026-01-05T00:00:00Z'
  },
  {
    productId: 'PROD-NPK-03',
    productName: 'Vanguard Balanced NPK (15-15-15)',
    productCode: 'VAN-NPK',
    category: 'Complex Fertilizer',
    description: 'Balanced compound fertilizer supplying nitrogen, phosphorus, and potassium simultaneously for orchards and cash crops.',
    packagingType: '50kg Multi-wall Bag',
    packageWeight: 50,
    packageUnit: 'kg',
    manufacturerName: 'Vanguard Fertilizers Ltd.',
    createdAt: '2026-01-10T00:00:00Z'
  },
  {
    productId: 'PROD-SOP-04',
    productName: 'Vanguard Potash Booster SOP (50% K2O)',
    productCode: 'VAN-SOP',
    category: 'Potassic Fertilizer',
    description: 'Chloride-free Sulphate of Potash ideal for chloride-sensitive crops such as citrus, tobacco, and vegetables.',
    packagingType: '25kg HDPE Bag',
    packageWeight: 25,
    packageUnit: 'kg',
    manufacturerName: 'Vanguard Fertilizers Ltd.',
    createdAt: '2026-01-15T00:00:00Z'
  }
];

export const INITIAL_BATCHES: Batch[] = [
  {
    batchId: 'VAN-UREA-2026-001',
    productId: 'PROD-UREA-01',
    productName: 'Vanguard Granular Urea (46% N)',
    productCode: 'VAN-UREA',
    manufacturerId: 'PART-MAN-001',
    manufacturerName: 'Vanguard Fertilizer Manufacturing Complex',
    manufacturingLocation: 'Mianwali Complex Plant #1 (Line-A)',
    productionDate: '2026-10-25',
    expiryDate: '2028-10-24',
    initialQuantity: 5000,
    currentQuantity: 3000, // 2000 dispatched in demo
    unit: 'Bags',
    qcStatus: 'PASSED',
    qcReportRemarks: 'Nitrogen Assay: 46.2% (Standard: ≥46.0%). Moisture: 0.28% (Standard: ≤0.5%). Biuret Content: 0.85% (Standard: ≤1.0%). Passed quality inspection by Lead Chemist Dr. Tariq.',
    qcTestedBy: 'Dr. Tariq Mahmood (Lead QC Specialist)',
    qcTestDate: '2026-10-26T14:30:00Z',
    qrCodePayload: 'https://vanfert.pk/trace/VAN-UREA-2026-001',
    createdAt: '2026-10-25T08:00:00Z'
  },
  {
    batchId: 'VAN-DAP-2026-002',
    productId: 'PROD-DAP-02',
    productName: 'Vanguard Premium DAP (18-46-0)',
    productCode: 'VAN-DAP',
    manufacturerId: 'PART-MAN-001',
    manufacturerName: 'Vanguard Fertilizer Manufacturing Complex',
    manufacturingLocation: 'Mianwali Complex Plant #2 (Phosphatic Line)',
    productionDate: '2026-10-28',
    expiryDate: '2029-10-27',
    initialQuantity: 3500,
    currentQuantity: 3500,
    unit: 'Bags',
    qcStatus: 'PENDING',
    qcReportRemarks: 'Lab sampling completed on Oct 29. Granulometry and water-soluble P2O5 spectrophotometry in progress.',
    qrCodePayload: 'https://vanfert.pk/trace/VAN-DAP-2026-002',
    createdAt: '2026-10-28T09:00:00Z'
  },
  {
    batchId: 'VAN-NPK-2026-003',
    productId: 'PROD-NPK-03',
    productName: 'Vanguard Balanced NPK (15-15-15)',
    productCode: 'VAN-NPK',
    manufacturerId: 'PART-MAN-001',
    manufacturerName: 'Vanguard Fertilizer Manufacturing Complex',
    manufacturingLocation: 'Mianwali Granulation Tower',
    productionDate: '2026-10-20',
    expiryDate: '2028-10-19',
    initialQuantity: 1200,
    currentQuantity: 1200,
    unit: 'Bags',
    qcStatus: 'FAILED',
    qcReportRemarks: 'Moisture level reached 1.8% due to cooling tower humidity spike. Exceeds standard threshold of 1.0%. Batch quarantined for reprocessing; prohibited from dispatch.',
    qcTestedBy: 'Engr. Samina Naz (Senior QC Auditor)',
    qcTestDate: '2026-10-21T11:00:00Z',
    qrCodePayload: 'https://vanfert.pk/trace/VAN-NPK-2026-003',
    createdAt: '2026-10-20T10:00:00Z'
  }
];

export const INITIAL_TRANSFERS: Transfer[] = [
  {
    transferId: 'TRF-2026-0001',
    batchId: 'VAN-UREA-2026-001',
    productId: 'PROD-UREA-01',
    productName: 'Vanguard Granular Urea (46% N)',
    senderId: 'PART-MAN-001',
    senderName: 'Vanguard Fertilizer Manufacturing Complex',
    senderType: 'manufacturer',
    receiverId: 'PART-DIS-001',
    receiverName: 'GreenValley Agri Distributors',
    receiverType: 'distributor',
    dispatchedQuantity: 2000,
    receivedQuantity: 2000,
    unit: 'Bags',
    status: 'RECEIVED',
    dispatchedAt: '2026-10-27T09:30:00Z',
    receivedAt: '2026-10-27T17:45:00Z',
    shipmentVehicleNo: 'MWA-4592 (10-Wheeler Truck)',
    driverName: 'Muhammad Aslam',
    driverPhone: '+92 301 5554321',
    notes: 'Direct transit from plant gate #3 to Multan Depot warehouse.'
  }
];

export const INITIAL_INVENTORY: ParticipantInventoryItem[] = [
  // Manufacturer Inventory
  {
    inventoryId: 'INV-MAN-01',
    participantId: 'PART-MAN-001',
    batchId: 'VAN-UREA-2026-001',
    productId: 'PROD-UREA-01',
    productName: 'Vanguard Granular Urea (46% N)',
    unit: 'Bags',
    availableQuantity: 3000,
    receivedQuantity: 5000,
    dispatchedQuantity: 2000,
    lastUpdated: '2026-10-27T09:30:00Z'
  },
  {
    inventoryId: 'INV-MAN-02',
    participantId: 'PART-MAN-001',
    batchId: 'VAN-DAP-2026-002',
    productId: 'PROD-DAP-02',
    productName: 'Vanguard Premium DAP (18-46-0)',
    unit: 'Bags',
    availableQuantity: 3500,
    receivedQuantity: 3500,
    dispatchedQuantity: 0,
    lastUpdated: '2026-10-28T09:00:00Z'
  },
  // Distributor Inventory
  {
    inventoryId: 'INV-DIS-01',
    participantId: 'PART-DIS-001',
    batchId: 'VAN-UREA-2026-001',
    productId: 'PROD-UREA-01',
    productName: 'Vanguard Granular Urea (46% N)',
    unit: 'Bags',
    availableQuantity: 2000,
    receivedQuantity: 2000,
    dispatchedQuantity: 0,
    lastUpdated: '2026-10-27T17:45:00Z'
  }
];

export const INITIAL_TRACEABILITY_EVENTS: TraceabilityEvent[] = [
  {
    eventId: 'EVT-001',
    batchId: 'VAN-UREA-2026-001',
    eventType: 'MANUFACTURED',
    actorId: 'PART-MAN-001',
    actorName: 'Vanguard Fertilizer Manufacturing Complex',
    actorRole: 'Manufacturer',
    quantity: 5000,
    unit: 'Bags',
    location: 'Mianwali Complex Plant #1 (Line-A)',
    timestamp: '2026-10-25T08:00:00Z',
    verificationHash: '0x8f3c7a92e104b281f69c0d35e128b746c',
    metadata: {
      productCode: 'VAN-UREA',
      productName: 'Vanguard Granular Urea (46% N)',
      mfgDate: '2026-10-25',
      expiryDate: '2028-10-24'
    }
  },
  {
    eventId: 'EVT-002',
    batchId: 'VAN-UREA-2026-001',
    eventType: 'QC_PASSED',
    actorId: 'PART-MAN-001',
    actorName: 'Dr. Tariq Mahmood (Lead QC Specialist)',
    actorRole: 'Quality Control Lead',
    quantity: 5000,
    unit: 'Bags',
    location: 'Central Testing & Analytical Lab, Mianwali',
    timestamp: '2026-10-26T14:30:00Z',
    verificationHash: '0x4e29b183ac90184f72bc9401f827a4d6',
    metadata: {
      nitrogenContent: '46.2%',
      moisture: '0.28%',
      biuret: '0.85%',
      certificateNo: 'QC-CERT-2026-992'
    }
  },
  {
    eventId: 'EVT-003',
    batchId: 'VAN-UREA-2026-001',
    transferId: 'TRF-2026-0001',
    eventType: 'DISPATCHED',
    actorId: 'PART-MAN-001',
    actorName: 'Vanguard Fertilizer Manufacturing Complex',
    actorRole: 'Manufacturer',
    targetId: 'PART-DIS-001',
    targetName: 'GreenValley Agri Distributors',
    targetRole: 'Tier-1 Distributor',
    quantity: 2000,
    unit: 'Bags',
    location: 'Plant Outbound Terminal Gate #3',
    timestamp: '2026-10-27T09:30:00Z',
    verificationHash: '0x71a48c903ef82049102bc4501fa882bc',
    metadata: {
      vehicleNo: 'MWA-4592',
      driver: 'Muhammad Aslam',
      transferId: 'TRF-2026-0001'
    }
  },
  {
    eventId: 'EVT-004',
    batchId: 'VAN-UREA-2026-001',
    transferId: 'TRF-2026-0001',
    eventType: 'RECEIVED',
    actorId: 'PART-DIS-001',
    actorName: 'GreenValley Agri Distributors',
    actorRole: 'Tier-1 Distributor',
    quantity: 2000,
    unit: 'Bags',
    location: 'Multan Logistics Depot Warehouse #2',
    timestamp: '2026-10-27T17:45:00Z',
    verificationHash: '0x38b291fa0491a92ce019572b819fbc41',
    metadata: {
      receivedBy: 'Haji Asif (Depot Manager)',
      qrVerificationMethod: 'Camera Scanner v2.1',
      transferId: 'TRF-2026-0001'
    }
  }
];

export const INITIAL_FARMER_RECORDS: FarmerFieldRecord[] = [];
