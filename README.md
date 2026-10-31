# VAN (Vanguard) – Batch-to-Field Traceability System
## Industrial QR-Based Supply Chain Tracking System (MVP)

A fully functional Minimum Viable Product (MVP) for the **Vanguard Fertilizers (VAN-VGreen)** industrial supply-chain traceability platform.

The system maintains a complete digital, verifiable history of every fertilizer batch from primary chemical manufacturing to the final farmer in the field across multiple registered and verified intermediaries using unique Batch IDs and dynamic QR codes.

---

## 🌟 Key Architecture & Capabilities

1. **Dynamic Supply Chain Configuration (Not Hardcoded)**
   - The number and types of intermediaries are completely configurable by administrators.
   - Example 1: `Manufacturer → Distributor → Sub-Distributor → Dealer → Farmer` (Standard 5-tier)
   - Example 2: `Manufacturer → Distributor → Dealer → Farmer` (4-tier bypass)
   - Example 3: `Manufacturer → Dealer → Farmer` (Direct factory-to-dealer dispatch)
   - The application dynamically validates transfer eligibility on every dispatch transaction based on active configuration rules without code changes.

2. **Role-Based Authentication & Verification Desk**
   - **Super Admin**: Participant verification, dynamic supply chain hierarchy, transfer monitoring, system inventory, global audit.
   - **Manufacturer (VAN)**: Product master catalog, batch creation & serialization, QC analytical testing, QR label generation, outbound dispatch.
   - **Distributor**: QR-based cargo scanning, bulk depot inventory, downstream dispatch.
   - **Sub-Distributor**: Divisional logistics hub, batch splitting, dealer distribution.
   - **Dealer / Retail Seller**: Retail store inventory, sale to registered farmers.
   - **Farmer / Field Producer**: Mobile camera QR scan, authentic Vanguard seal verification, purchase confirmation, field application log.
   - **Custom Intermediaries**: Add custom tiers (e.g. Regional Warehouse, Agri Cooperative).

3. **Rigorous Industrial Business Rules**
   - **QC Gatekeeper**: A batch must not be eligible for dispatch unless its QC status is certified as **PASSED**. If QC fails or is pending, the batch is quarantined.
   - **Intended Recipient Verification**: A recipient must match the designated participant of that transfer. Users cannot accept someone else's shipment.
   - **Explicit User Action Required**: Scanning a QR code retrieves the delivery manifest; the logged-in recipient must explicitly click "Confirm & Accept" to intake stock.
   - **Atomic Inventory Safety**: Cannot dispatch unavailable stock; recipient inventory increases only upon acceptance; rejected transfers restore stock to the sender.
   - **Append-Only Immutable Ledger**: Every dispatch, QC inspection, and receipt creates an immutable cryptographic traceability event. Completed events can never be altered or deleted.

4. **Working Camera QR Scanner & Industrial Label Generator**
   - **Real Camera Scanner**: Integrates `html5-qrcode` to scan QR codes live with device camera or webcam.
   - **Fallbacks**: Image upload scanner + manual Batch ID input for desktop environments without webcams.
   - **Printable Labels**: High-resolution Vanguard packaging labels with QR code, batch serial, product specs, QC seal, and print/download capabilities.

5. **Dual-Mode Backend Architecture**
   - **Demo Data Mode (Default)**: Out-of-the-box local reactive persistence with pre-loaded participants, products, and batches. Includes a **One-Click Role Simulator** in the header and landing page to instantly evaluate all 6 tiers without retyping passwords.
   - **Firebase Cloud Mode**: Ready-to-connect with Firebase Auth, Cloud Firestore, Storage, and Cloud Functions via environment variables (`.env`). Includes complete `firestore.rules` and `storage.rules`.

---

## 🛠️ Technical Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Routing**: React Router v6
- **QR Engine**: `html5-qrcode` (camera scanner) + `qrcode` (high-res generation)
- **Analytics & Charts**: Recharts
- **Backend & Persistence**: Dual-Mode (Cloud Firestore / Firebase Auth + Local Reactive Store)
- **Security**: Firebase Security Rules (`firestore.rules`) + Serverless Cloud Functions (`functions/index.js`)

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18, v20, or v22+)
- npm (v9+)

### 2. Installation & Running Locally
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies (already prepared)
npm install

# Start the Vite development server
npm run dev
```

Open your browser at:
```
http://localhost:3000
```

### 3. Production Build
```bash
cd frontend
npm run build
npm run preview
```

---

## 🔑 Demo Accounts & One-Click Role Simulator

The application features a **Quick Switcher** dropdown in the navigation header and landing page, enabling instant testing across all tiers:

| Role | Participant ID | Name / Organization | Email | Status |
|---|---|---|---|---|
| **Super Admin** | `PART-ADM-001` | System Administrator (VAN HQ) | `admin@vanfert.com` | Verified |
| **Manufacturer** | `PART-MAN-001` | VAN Production Plant #1 (Mianwali) | `plant@vanfert.com` | Verified |
| **Distributor** | `PART-DIS-001` | GreenValley Agri Distributors (Multan) | `distributor@greenvalley.com` | Verified |
| **Sub-Distributor** | `PART-SUB-001` | Indus Farm Logistics Hub (Sargodha) | `logistics@indusfarm.pk` | Verified |
| **Dealer** | `PART-DEA-001` | Kissan Sahulat Agro Center (Bhakkar) | `dealer@kissansahulat.com` | Verified |
| **Farmer** | `PART-FAR-001` | Chaudhry Tariq Mehmood (Model Farm) | `farmer.tariq@gmail.com` | Verified |
| **Pending Dealer**| `PART-DEA-002` | Bilal Zarai Khidmat Markaz | `bilal.agri@outlook.com` | Pending Approval |

*Default password for manual email login: `Password@123`*

---

## 📋 Complete End-to-End Workflow Demonstration

Follow these steps to demonstrate the required 23-point supply-chain journey:

### Step 1: Admin Oversight & Participant Verification
1. Open `http://localhost:3000` and sign in or switch to **Super Admin** (`PART-ADM-001`).
2. Navigate to **Participant Verification** (`/admin/verification`).
3. Notice pending applicant `Bilal Zarai Khidmat Markaz` (`PART-DEA-002`). Click **Approve & Verify** to certify them.
4. Navigate to **Supply Chain Configuration** (`/admin/supply-chain`) to view the active hierarchy rules matrix.

### Step 2: Manufacturer Batch Creation & QC Certification
1. Switch role to **Manufacturer** (`PART-MAN-001`).
2. Go to **Batch Production** (`/manufacturer/batches`) and click **Create New Batch**.
3. Select `Vanguard Granular Urea (46% N)`. Notice the auto-generated Batch ID (e.g. `VAN-UREA-2026-001` or `VAN-UREA-2026-004`).
4. Enter `5,000` bags, Manufacturing Date, Expiry Date, Location `Mianwali Complex Plant #1`.
5. Set QC Status to **PASSED** (or create as PENDING and certify under **QC Management**). Click **Register Batch & Generate QR**.
6. View the batch in the table and click **QR Label** to preview, print, or download the official label.

### Step 3: Manufacturer Dispatches to Distributor
1. Go to **Dispatch Stock** (`/dispatch`).
2. Select Batch `VAN-UREA-2026-001` (shows available bags).
3. Under recipient, select `GreenValley Agri Distributors` (`PART-DIS-001`).
4. Enter quantity `2,000` bags, vehicle number `MWA-4592`, driver name `Muhammad Aslam`.
5. Click **Generate Transfer & Confirm Dispatch**. Notice `Transfer ID` generated and stock subtracted from plant inventory.

### Step 4: Distributor Receives via QR Code
1. Switch role to **Distributor** (`PART-DIS-001`).
2. Notice the prominent callout: **"SCAN QR TO RECEIVE STOCK"**.
3. Click **Scan QR to Receive**, scan or select batch `VAN-UREA-2026-001`.
4. Review the delivery manifest showing sender `VAN Plant #1`, quantity `2,000 Bags`, and vehicle `MWA-4592`.
5. Click **Accept & Intake Into Inventory**.
6. Check **My Inventory** (`/inventory`): Distributor now has `2,000` bags of Urea ready for downstream dispatch!

### Step 5: Distributor Dispatches to Sub-Distributor
1. Still as Distributor, click **Dispatch Stock** (`/dispatch`).
2. Select `VAN-UREA-2026-001` (shows 2,000 bags available).
3. Select `Indus Farm Logistics Hub` (`PART-SUB-001`).
4. Enter quantity `1,000` bags, vehicle `SGA-1120`. Click **Confirm Dispatch**.

### Step 6: Sub-Distributor Receives & Dispatches to Dealer
1. Switch role to **Sub-Distributor** (`PART-SUB-001`).
2. Go to **Scan QR to Receive** (`/receive`), click **Review & Accept** for `1,000 Bags`.
3. Sub-Distributor inventory increases by `1,000` bags.
4. Click **Dispatch Stock** (`/dispatch`), select batch, enter `500` bags, and choose recipient `Kissan Sahulat Agro Center` (`PART-DEA-001`). Click **Confirm Dispatch**.

### Step 7: Dealer Receives & Sells to Farmer
1. Switch role to **Dealer** (`PART-DEA-001`).
2. Go to **Scan QR to Receive** (`/receive`), click **Review & Accept** for `500 Bags`.
3. Dealer inventory is now `500` bags.
4. Click **Dispatch Stock** (`/dispatch`), select batch, choose **Farmer (Chaudhry Tariq Mehmood)**, quantity `50` bags. Click **Confirm Dispatch**.

### Step 8: Farmer Scans QR & Confirms Field Intake
1. Switch role to **Farmer** (`PART-FAR-001`).
2. Go to **Scan Bag QR** (`/farmer/scan`).
3. Scan or enter `VAN-UREA-2026-001`.
4. The system validates genuine Vanguard product authenticity, displays the QC PASSED badge, manufacturing date, and verified dealer.
5. Enter field details (`Wheat - 25 Acres`) and click **Confirm Purchase & Record Intake**.

### Step 9: Complete Traceability Timeline
1. Click **View Full Supply Chain Journey** or visit `/trace/VAN-UREA-2026-001`.
2. Inspect the complete vertical journey:
   - `1. MANUFACTURED` at Vanguard Plant #1 (5,000 bags)
   - `2. QC_PASSED` by Lead QC Specialist (Assay 46.2%, moisture 0.28%)
   - `3. DISPATCHED` from VAN to GreenValley Distributors (2,000 bags)
   - `4. RECEIVED` by GreenValley Multan Depot
   - `5. DISPATCHED` to Indus Farm Logistics (1,000 bags)
   - `6. RECEIVED` by Indus Farm Hub
   - `7. DISPATCHED` to Kissan Sahulat Agro Center (500 bags)
   - `8. RECEIVED` by Kissan Sahulat Dealer
   - `9. SOLD_TO_FARMER` to Chaudhry Tariq Mehmood (50 bags)
   - `10. FIELD_APPLIED` on Wheat crop (25 Acres)

### Step 10: Dynamic Supply Chain Reconfiguration Test
1. Switch back to **Super Admin** (`PART-ADM-001`).
2. Go to **Supply Chain Configuration** (`/admin/supply-chain`).
3. Click the preset button: **Bypass Sub-Distributor (Mfg → Dist → Dealer → Farmer)**.
4. Go back to Distributor (`PART-DIS-001`) and open **Dispatch Stock**. Notice that **Dealer** is now directly available as an authorized recipient without going through Sub-Distributor!
5. All previous transaction history for Sub-Distributor remains intact in the ledger.

---

## 🗄️ Database Structure (Cloud Firestore Collections)

```
users/
  - userId: string
  - participantId: string (e.g. PART-MAN-001)
  - fullName: string
  - email: string
  - phone: string
  - cnic: string
  - organizationName: string
  - organizationType: string
  - participantType: 'super_admin' | 'manufacturer' | 'distributor' | 'sub_distributor' | 'dealer' | 'farmer' | custom
  - businessAddress: string
  - city: string
  - accountStatus: 'pending_verification' | 'verified' | 'rejected' | 'suspended'
  - createdAt: timestamp

participantTypes/
  - typeId: string
  - typeName: string
  - categoryKey: string
  - description: string
  - isSystemDefault: boolean
  - isActive: boolean
  - orderIndex: number

supplyChainRules/
  - ruleId: string
  - senderType: string
  - receiverType: string
  - isAllowed: boolean
  - notes: string

products/
  - productId: string
  - productName: string
  - productCode: string
  - category: string
  - description: string
  - packagingType: string
  - packageWeight: number
  - packageUnit: string
  - manufacturerName: string

batches/
  - batchId: string (e.g. VAN-UREA-2026-001)
  - productId: string
  - productName: string
  - productCode: string
  - manufacturerId: string
  - manufacturerName: string
  - manufacturingLocation: string
  - productionDate: string
  - expiryDate: string
  - initialQuantity: number
  - currentQuantity: number
  - unit: string
  - qcStatus: 'PENDING' | 'PASSED' | 'FAILED'
  - qcReportRemarks: string
  - qcTestedBy: string
  - qcTestDate: string
  - qrCodePayload: string

transfers/
  - transferId: string (e.g. TRF-2026-0001)
  - batchId: string
  - productId: string
  - productName: string
  - senderId: string
  - senderName: string
  - senderType: string
  - receiverId: string
  - receiverName: string
  - receiverType: string
  - dispatchedQuantity: number
  - receivedQuantity: number
  - unit: string
  - status: 'DISPATCHED' | 'RECEIVED' | 'REJECTED' | 'CANCELLED'
  - dispatchedAt: timestamp
  - receivedAt: timestamp
  - shipmentVehicleNo: string
  - driverName: string

inventory/
  - inventoryId: string
  - participantId: string
  - batchId: string
  - productId: string
  - productName: string
  - unit: string
  - availableQuantity: number
  - receivedQuantity: number
  - dispatchedQuantity: number
  - lastUpdated: timestamp

traceabilityEvents/ (Append-Only Ledger)
  - eventId: string
  - batchId: string
  - transferId: string
  - eventType: 'MANUFACTURED' | 'QC_PASSED' | 'QC_FAILED' | 'DISPATCHED' | 'RECEIVED' | 'SOLD_TO_FARMER' | 'FIELD_APPLIED'
  - actorId: string
  - actorName: string
  - actorRole: string
  - targetId: string
  - targetName: string
  - targetRole: string
  - quantity: number
  - unit: string
  - location: string
  - timestamp: timestamp
  - verificationHash: string
```

---

## ☁️ Connecting Real Firebase Cloud Services

To connect a live Firebase project:
1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Email/Password), **Cloud Firestore**, and **Firebase Storage**.
3. Copy `.env.example` to `.env` in `frontend/`:
   ```env
   VITE_FIREBASE_API_KEY=your_actual_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```
4. Deploy security rules and Cloud Functions using the Firebase CLI:
   ```bash
   firebase login
   firebase deploy --only firestore:rules,storage,functions
   ```

---

## 👥 Academic & Project Information

- **Institution**: Namal University Mianwali
- **Client Organization**: Vanguard Fertilizers (VAN-VGreen)
- **Session**: 2026–2027
- **Engineers**: M. Ashir Khan & Asim Abid
