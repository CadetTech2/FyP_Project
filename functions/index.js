const functions = require('firebase-functions');
const admin = require('firebase-admin');
const crypto = require('crypto');

admin.initializeApp();
const db = admin.firestore();

/**
 * Cloud Function: onTransferCreated
 * Validates business rules before dispatching:
 * 1. Sender account must be verified.
 * 2. Recipient account must be verified.
 * 3. Batch QC status must be PASSED.
 * 4. Dynamic supply chain rule must permit this sender -> receiver route.
 * 5. Available inventory must be sufficient.
 */
exports.validateAndDispatchStock = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated.');
  }

  const { batchId, receiverId, quantity, vehicleNo, driverName, notes } = data;
  const uid = context.auth.uid;

  return await db.runTransaction(async (transaction) => {
    // 1. Fetch sender user profile
    const senderDoc = await transaction.get(db.collection('users').doc(uid));
    if (!senderDoc.exists) throw new functions.https.HttpsError('not-found', 'Sender not found.');
    const sender = senderDoc.data();

    if (sender.accountStatus !== 'verified') {
      throw new functions.https.HttpsError('permission-denied', 'Only verified participants can dispatch stock.');
    }

    // 2. Fetch receiver profile
    const receiverQuery = await db.collection('users').where('participantId', '==', receiverId).limit(1).get();
    if (receiverQuery.empty) throw new functions.https.HttpsError('not-found', 'Recipient not found.');
    const receiver = receiverQuery.docs[0].data();

    if (receiver.accountStatus !== 'verified') {
      throw new functions.https.HttpsError('failed-precondition', 'Recipient participant is not verified.');
    }

    // 3. Check Supply Chain Route Permission
    const ruleQuery = await db.collection('supplyChainRules')
      .where('senderType', '==', sender.participantType)
      .where('receiverType', '==', receiver.participantType)
      .limit(1)
      .get();

    if (ruleQuery.empty || !ruleQuery.docs[0].data().isAllowed) {
      throw new functions.https.HttpsError(
        'permission-denied',
        `Transfer policy blocked: ${sender.participantType} is not permitted to transfer to ${receiver.participantType}.`
      );
    }

    // 4. Batch QC Status check
    const batchDoc = await transaction.get(db.collection('batches').doc(batchId));
    if (!batchDoc.exists) throw new functions.https.HttpsError('not-found', 'Batch not found.');
    const batch = batchDoc.data();

    if (batch.qcStatus !== 'PASSED') {
      throw new functions.https.HttpsError('failed-precondition', `Batch QC status is ${batch.qcStatus}. Only QC PASSED batches can be dispatched.`);
    }

    // 5. Check sender available inventory
    const invQuery = await db.collection('inventory')
      .where('participantId', '==', sender.participantId)
      .where('batchId', '==', batchId)
      .limit(1)
      .get();

    if (invQuery.empty || invQuery.docs[0].data().availableQuantity < quantity) {
      throw new functions.https.HttpsError('failed-precondition', 'Insufficient available inventory for dispatch.');
    }

    const invRef = invQuery.docs[0].ref;
    const currentInv = invQuery.docs[0].data();

    // Deduct sender stock
    transaction.update(invRef, {
      availableQuantity: currentInv.availableQuantity - quantity,
      dispatchedQuantity: (currentInv.dispatchedQuantity || 0) + quantity,
      lastUpdated: admin.firestore.FieldValue.serverTimestamp()
    });

    // Create Transfer record
    const transferRef = db.collection('transfers').doc();
    const transferId = `TRF-${new Date().getFullYear()}-${transferRef.id.slice(0, 6).toUpperCase()}`;

    const transferData = {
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
      dispatchedAt: admin.firestore.FieldValue.serverTimestamp(),
      shipmentVehicleNo: vehicleNo || '',
      driverName: driverName || '',
      notes: notes || ''
    };

    transaction.set(transferRef, transferData);

    // Append Traceability Event with cryptographic hash
    const hash = crypto.createHash('sha256')
      .update(`${batchId}-${transferId}-${quantity}-${Date.now()}`)
      .digest('hex');

    const eventRef = db.collection('traceabilityEvents').doc();
    transaction.set(eventRef, {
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
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      verificationHash: `0x${hash}`,
      metadata: { transferId, vehicleNo, driverName }
    });

    return { success: true, transferId };
  });
});

/**
 * Cloud Function: onTransferReceived
 * Confirms receipt of stock:
 * 1. Caller must match intended recipient.
 * 2. Transfer must be in DISPATCHED status.
 * 3. Atomically increments recipient's inventory.
 * 4. Appends RECEIVED traceability event.
 */
exports.confirmReceiveStock = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated.');
  }

  const { transferId, receivedQuantity } = data;
  const uid = context.auth.uid;

  return await db.runTransaction(async (transaction) => {
    // 1. Fetch recipient profile
    const userDoc = await transaction.get(db.collection('users').doc(uid));
    if (!userDoc.exists) throw new functions.https.HttpsError('not-found', 'User profile not found.');
    const user = userDoc.data();

    // 2. Fetch transfer record
    const transferQuery = await db.collection('transfers').where('transferId', '==', transferId).limit(1).get();
    if (transferQuery.empty) throw new functions.https.HttpsError('not-found', 'Transfer record not found.');
    const transferRef = transferQuery.docs[0].ref;
    const transfer = transferQuery.docs[0].data();

    // Verification check: caller must match intended recipient
    if (transfer.receiverId !== user.participantId) {
      throw new functions.https.HttpsError('permission-denied', 'You are not the designated recipient for this transfer.');
    }

    if (transfer.status !== 'DISPATCHED') {
      throw new functions.https.HttpsError('failed-precondition', `Transfer is already marked ${transfer.status}.`);
    }

    const qty = receivedQuantity || transfer.dispatchedQuantity;

    // Update transfer
    transaction.update(transferRef, {
      status: 'RECEIVED',
      receivedQuantity: qty,
      receivedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // Update or create recipient inventory
    const recipientInvQuery = await db.collection('inventory')
      .where('participantId', '==', user.participantId)
      .where('batchId', '==', transfer.batchId)
      .limit(1)
      .get();

    if (recipientInvQuery.empty) {
      const newInvRef = db.collection('inventory').doc();
      transaction.set(newInvRef, {
        inventoryId: `INV-${user.participantId}-${Date.now()}`,
        participantId: user.participantId,
        batchId: transfer.batchId,
        productId: transfer.productId,
        productName: transfer.productName,
        unit: transfer.unit,
        availableQuantity: qty,
        receivedQuantity: qty,
        dispatchedQuantity: 0,
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      });
    } else {
      const invRef = recipientInvQuery.docs[0].ref;
      const current = recipientInvQuery.docs[0].data();
      transaction.update(invRef, {
        availableQuantity: current.availableQuantity + qty,
        receivedQuantity: current.receivedQuantity + qty,
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      });
    }

    // Append RECEIVED event
    const hash = crypto.createHash('sha256')
      .update(`${transfer.batchId}-${transferId}-RECEIVED-${Date.now()}`)
      .digest('hex');

    const eventRef = db.collection('traceabilityEvents').doc();
    transaction.set(eventRef, {
      eventId: `EVT-${Date.now()}`,
      batchId: transfer.batchId,
      transferId,
      eventType: user.participantType === 'farmer' ? 'FIELD_APPLIED' : 'RECEIVED',
      actorId: user.participantId,
      actorName: user.organizationName || user.fullName,
      actorRole: user.participantType,
      targetId: transfer.senderId,
      targetName: transfer.senderName,
      targetRole: transfer.senderType,
      quantity: qty,
      unit: transfer.unit,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      verificationHash: `0x${hash}`,
      metadata: { transferId, receivedBy: user.fullName }
    });

    return { success: true, message: 'Stock received and inventory updated.' };
  });
});
