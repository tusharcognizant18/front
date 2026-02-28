/**
 * Local File Storage - Alternative to Supabase
 * Stores files in browser's IndexedDB or as Base64 in localStorage
 */

const DB_NAME = 'RiskGuardDB';
const STORE_NAME = 'documents';

// Initialize IndexedDB
const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    };
  });
};

/**
 * Upload a file locally
 */
export const uploadDocument = async (file, folder = 'uploads') => {
  const timestamp = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `${folder}/${timestamp}_${safeName}`;

  // Convert file to base64
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  // Store in IndexedDB
  const db = await initDB();
  const transaction = db.transaction([STORE_NAME], 'readwrite');
  const store = transaction.objectStore(STORE_NAME);

  const docData = {
    name: file.name,
    size: file.size,
    type: file.type,
    path: filePath,
    base64: base64,
    uploadedAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const request = store.add(docData);
    request.onsuccess = () => {
      resolve({
        ...docData,
        id: request.result,
        url: base64, // For preview
      });
    };
    request.onerror = () => reject(request.error);
  });
};

/**
 * Upload multiple files locally
 */
export const uploadDocuments = async (files, folder = 'uploads') => {
  const results = [];
  for (const file of files) {
    const result = await uploadDocument(file, folder);
    results.push(result);
  }
  return results;
};

/**
 * Get all documents
 */
export const getAllDocuments = async () => {
  const db = await initDB();
  const transaction = db.transaction([STORE_NAME], 'readonly');
  const store = transaction.objectStore(STORE_NAME);

  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Delete a document
 */
export const deleteDocument = async (id) => {
  const db = await initDB();
  const transaction = db.transaction([STORE_NAME], 'readwrite');
  const store = transaction.objectStore(STORE_NAME);

  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

/**
 * Check if storage is available
 */
export const isStorageConfigured = () => {
  return !!window.indexedDB;
};
