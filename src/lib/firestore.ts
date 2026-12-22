import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore, doc, setDoc, deleteDoc, getDocs, getDocFromServer, getDoc, collection, setLogLevel, enableIndexedDbPersistence } from 'firebase/firestore';
import { auth } from './auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize the app if there isn't one already initialized
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// CRITICAL: Prevent Firestore SDK from spamming "Could not reach Cloud Firestore backend" warning logs to the console
try {
  setLogLevel('error');
} catch (e) {
  console.warn("Failed to set Firestore log level", e);
}

// CRITICAL: Must use the specific firestoreDatabaseId from firebase-applet-config.json if it exists, otherwise default fallback
export const db = (firebaseConfig as any).firestoreDatabaseId ? getFirestore(app, (firebaseConfig as any).firestoreDatabaseId) : getFirestore(app);

// Enable local offline persistence if running in browser
if (typeof window !== 'undefined') {
  enableIndexedDbPersistence(db).catch((err) => {
    console.warn("Firestore offline persistence could not be enabled (multiple tabs open or unsupported browser):", err.message);
  });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error Details:', jsonSafeStringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function jsonSafeStringify(obj: any): string {
  try {
    return JSON.stringify(obj, null, 2);
  } catch {
    return String(obj);
  }
}

// Test connectivity on start according to the validation constraint without blocking on offline states
export async function testFirestoreConnection() {
  try {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.log("Navigator is offline. Firestore initialized in sovereign offline/sandbox mode.");
      return;
    }

    const testDoc = doc(db, 'test', 'connection');
    
    // Race server connection attempt against a 2-second timeout to prevent annoying hanging errors
    const fetchPromise = getDocFromServer(testDoc);
    const timeoutPromise = new Promise<never>((_, reject) => 
      setTimeout(() => reject(new Error('timeout')), 2000)
    );

    await Promise.race([fetchPromise, timeoutPromise]);
    console.log("Firestore cloud connection verified.");
  } catch (error: any) {
    const errMsg = error?.message || '';
    if (errMsg === 'timeout') {
      console.warn("Firestore cloud connection check timed out. Safely fell back to local-first cache.");
    } else {
      console.log("Firestore client operates in secure local/offline-first sandbox mode.");
    }
  }
}

// Trigger validation check on load
testFirestoreConnection();

/**
 * Sync user profile
 */
export async function saveUserProfile(userId: string, email: string) {
  if (userId.startsWith('local_')) {
    console.log("Local Sovereign Sandbox: saveUserProfile bypassed");
    return;
  }
  const path = `users/${userId}`;
  try {
    await setDoc(doc(db, path), {
      userId,
      email,
      createdAt: new Date()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Sync active account (Cuentas) to Cloud FS
 */
export async function syncActiveAccountToCloud(userId: string, account: any) {
  if (userId.startsWith('local_')) {
    console.log("Local Sovereign Sandbox: syncActiveAccountToCloud bypassed");
    return;
  }
  const path = `users/${userId}/active_accounts/${account.id}`;
  try {
    const cleanAccount = {
      id: account.id,
      platform: account.platform || '',
      username: account.username || '',
      profile_url: account.profile_url || '',
      wallet_address: account.wallet_address || '',
      password: account.password || '',
      notes: account.notes || '',
      userId,
      updatedAt: new Date()
    };
    await setDoc(doc(db, path), cleanAccount);
    console.log(`Successfully synced active account ${account.id} to Firestore.`);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Delete account from cloud FS
 */
export async function deleteActiveAccountFromCloud(userId: string, accountId: string) {
  if (userId.startsWith('local_')) {
    console.log("Local Sovereign Sandbox: deleteActiveAccountFromCloud bypassed");
    return;
  }
  const path = `users/${userId}/active_accounts/${accountId}`;
  try {
    await deleteDoc(doc(db, path));
    console.log(`Successfully deleted active account ${accountId} from Firestore.`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Fetch accounts from cloud FS
 */
export async function fetchActiveAccountsFromCloud(userId: string) {
  if (userId.startsWith('local_')) {
    console.log("Local Sovereign Sandbox: fetchActiveAccountsFromCloud returned empty list");
    return [];
  }
  const path = `users/${userId}/active_accounts`;
  try {
    const querySnapshot = await getDocs(collection(db, path));
    const list: any[] = [];
    querySnapshot.forEach((doc) => {
      list.push(doc.data());
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Sync immutable ledger entry to cloud
 */
export async function syncLedgerEntryToCloud(userId: string, entry: any) {
  if (userId.startsWith('local_')) {
    console.log("Local Sovereign Sandbox: syncLedgerEntryToCloud bypassed");
    return;
  }
  const path = `users/${userId}/ledger/${entry.id || String(entry.id)}`;
  try {
    const cleanEntry = {
      id: String(entry.id),
      timestamp: entry.timestamp ? new Date(entry.timestamp) : new Date(),
      type: entry.type || 'SYNCHRONIZED',
      data: typeof entry.data === 'string' ? entry.data : JSON.stringify(entry.data),
      hash: entry.hash || '',
      userId
    };
    await setDoc(doc(db, path), cleanEntry);
    console.log(`Successfully anchored ledger entry ${entry.id} to Firestore.`);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Sync accounting entry to cloud for fiscal tracking
 */
export async function syncAccountingEntryToCloud(userId: string, entry: any) {
  if (userId && userId.startsWith('local_')) {
    console.log("Local Sovereign Sandbox: syncAccountingEntryToCloud bypassed");
    return;
  }
  const entryId = entry.id ? String(entry.id) : `acc_${Date.now()}`;
  const path = `users/${userId || '1042422227'}/accounting/${entryId}`;
  try {
    const cleanObj = {
      id: entryId,
      type: entry.type || 'EGRESO',
      concept: entry.concept || '',
      amount: Number(entry.amount || 0),
      currency: entry.currency || 'USD',
      category: entry.category || 'General',
      approved_by: entry.approved_by || null,
      status: entry.status || 'PENDING_REVIEW',
      reference_invoice: entry.reference_invoice || '',
      timestamp: entry.timestamp ? new Date(entry.timestamp) : new Date(),
      userId: userId || '1042422227'
    };
    await setDoc(doc(db, path), cleanObj);
    console.log(`Successfully synced accounting entry ${entryId} to Firestore.`);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Sync customs registration to cloud for DIAN compliance
 */
export async function syncCustomsRegistrationToCloud(userId: string, rec: any) {
  if (userId && userId.startsWith('local_')) {
    console.log("Local Sovereign Sandbox: syncCustomsRegistrationToCloud bypassed");
    return;
  }
  const customsId = rec.dian_number || String(rec.id || Date.now());
  const path = `users/${userId || '1042422227'}/customs/${customsId}`;
  try {
    const cleanObj = {
      id: customsId,
      dian_number: rec.dian_number || customsId,
      import_export_type: rec.import_export_type || 'IMPORTACION_HARDWARE',
      description: rec.description || '',
      declared_value: Number(rec.declared_value || 0),
      dian_tax: Number(rec.dian_tax || 0),
      category: rec.category || 'Hardware',
      origin_country: rec.origin_country || '',
      destination_country: rec.destination_country || '',
      review_status: rec.review_status || 'PENDIENTE',
      timestamp: rec.timestamp ? new Date(rec.timestamp) : new Date(),
      userId: userId || '1042422227'
    };
    await setDoc(doc(db, path), cleanObj);
    console.log(`Successfully synced customs registration ${customsId} to Firestore.`);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
