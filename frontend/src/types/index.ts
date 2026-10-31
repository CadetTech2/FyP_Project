export type ParticipantCategory =
  | 'super_admin'
  | 'manufacturer'
  | 'distributor'
  | 'sub_distributor'
  | 'dealer'
  | 'farmer'
  | string;

export type AccountStatus = 'pending_verification' | 'verified' | 'rejected' | 'suspended';

export interface UserParticipant {
  userId: string;
  participantId: string; // e.g. PART-MAN-001
  fullName: string;
  email: string;
  phone: string;
  cnic?: string;
  organizationName: string;
  organizationType: string;
  participantType: ParticipantCategory;
  businessAddress: string;
  city: string;
  district?: string;
  registrationDocUrl?: string;
  accountStatus: AccountStatus;
  createdAt: string;
  approvedAt?: string;
  approvedBy?: string;
  rejectionReason?: string;
}

export interface IntermediaryTypeConfig {
  typeId: string;
  typeName: string;
  categoryKey: string; // machine-safe key
  description: string;
  isSystemDefault: boolean;
  isActive: boolean;
  orderIndex: number;
  iconName?: string;
}

export interface SupplyChainRule {
  ruleId: string;
  senderType: string;
  receiverType: string;
  isAllowed: boolean;
  notes?: string;
}

export interface Product {
  productId: string;
  productName: string;
  productCode: string; // e.g. UREA-46, DAP-1846
  category: string; // Nitrogenous, Phosphatic, Potassic, Micro-nutrient, Bio
  description: string;
  packagingType: string; // '50kg Woven Polypropylene Bag'
  packageWeight: number; // in kg
  packageUnit: 'kg' | 'tons' | 'bags';
  manufacturerName: string;
  createdAt: string;
}

export type QCStatus = 'PENDING' | 'PASSED' | 'FAILED';

export interface Batch {
  batchId: string; // e.g. VAN-UREA-2026-001
  productId: string;
  productName: string;
  productCode: string;
  manufacturerId: string;
  manufacturerName: string;
  manufacturingLocation: string;
  productionDate: string;
  expiryDate: string;
  initialQuantity: number;
  currentQuantity: number; // remaining at manufacturer
  unit: string; // 'Bags', 'Kg', 'Tons'
  qcStatus: QCStatus;
  qcReportRemarks?: string;
  qcTestedBy?: string;
  qcTestDate?: string;
  qcCertificateUrl?: string;
  qrCodePayload: string;
  createdAt: string;
}

export type TransferStatus = 'DISPATCHED' | 'RECEIVED' | 'REJECTED' | 'CANCELLED';

export interface Transfer {
  transferId: string; // e.g. TRF-2026-0001
  batchId: string;
  productId: string;
  productName: string;
  senderId: string; // Participant ID
  senderName: string;
  senderType: string;
  receiverId: string; // Participant ID
  receiverName: string;
  receiverType: string;
  dispatchedQuantity: number;
  receivedQuantity?: number;
  unit: string;
  status: TransferStatus;
  dispatchedAt: string;
  receivedAt?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  shipmentVehicleNo?: string;
  driverName?: string;
  driverPhone?: string;
  notes?: string;
}

export interface ParticipantInventoryItem {
  inventoryId: string;
  participantId: string;
  batchId: string;
  productId: string;
  productName: string;
  unit: string;
  availableQuantity: number;
  receivedQuantity: number;
  dispatchedQuantity: number;
  lastUpdated: string;
}

export type TraceabilityEventType =
  | 'MANUFACTURED'
  | 'QC_PASSED'
  | 'QC_FAILED'
  | 'DISPATCHED'
  | 'RECEIVED'
  | 'TRANSFERRED'
  | 'SOLD_TO_FARMER'
  | 'FIELD_APPLIED';

export interface TraceabilityEvent {
  eventId: string;
  batchId: string;
  transferId?: string;
  eventType: TraceabilityEventType;
  actorId: string;
  actorName: string;
  actorRole: string;
  targetId?: string;
  targetName?: string;
  targetRole?: string;
  quantity: number;
  unit: string;
  location?: string;
  timestamp: string;
  verificationHash: string;
  metadata?: Record<string, any>;
}

export interface FarmerFieldRecord {
  recordId: string;
  farmerId: string;
  farmerName: string;
  batchId: string;
  productName: string;
  dealerName: string;
  dealerId: string;
  purchaseQuantity: number;
  unit: string;
  purchaseDate: string;
  cropType?: string;
  fieldAreaAcres?: number;
  applicationDate?: string;
  applicationMethod?: string;
  notes?: string;
}
