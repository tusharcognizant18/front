/**
 * Supabase Storage utility for document upload/download.
 * 
 * SETUP INSTRUCTIONS (Alternative - Using RLS Policies):
 * 1. Go to https://supabase.com → Your Project
 * 2. Storage → "documents" bucket
 * 3. Click "Policies" tab
 * 4. Add new policy:
 *    - Name: "Allow public uploads"
 *    - Operation: INSERT
 *    - Target role: "anon"
 *    - Expression: true
 * 5. Add another policy:
 *    - Name: "Allow public read"
 *    - Operation: SELECT
 *    - Target role: "anon"
 *    - Expression: true
 * 6. Copy your project URL and anon key from Settings → API
 * 7. Update SUPABASE_URL and SUPABASE_ANON_KEY below
 */

// ============ CONFIGURATION — UPDATE THESE ============
const SUPABASE_URL = 'https://wqcenoyowgcgjlpalqjl.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndxY2Vub3lvd2djZ2pscGFscWpsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwMTAxNTUsImV4cCI6MjA4NzU4NjE1NX0.Z8bAXs56-aD_p0c73mZx2q8MhFMPg4ZTmB0RElDAcKc';
const BUCKET_NAME = 'documents';
// ======================================================

const storageUrl = `${SUPABASE_URL}/storage/v1`;

/**
 * Upload a file to Supabase Storage.
 * @param {File} file - The File object from input
 * @param {string} folder - Folder path (e.g., "applications/123")
 * @returns {Promise<{name, size, type, url, path}>} Document metadata with public URL
 */
export const uploadDocument = async (file, folder = 'uploads') => {
  // Create a unique filename to avoid collisions
  const timestamp = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `${folder}/${timestamp}_${safeName}`;

  // Upload to Supabase Storage
  const response = await fetch(`${storageUrl}/object/${BUCKET_NAME}/${filePath}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'apikey': SUPABASE_ANON_KEY,
      'Content-Type': file.type || 'application/octet-stream',
      'x-upsert': 'true',
    },
    body: file,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Upload failed with status ${response.status}`);
  }

  // Get the public URL
  const publicUrl = `${storageUrl}/object/public/${BUCKET_NAME}/${filePath}`;

  return {
    name: file.name,
    size: file.size,
    type: file.type,
    url: publicUrl,
    path: filePath,
  };
};

/**
 * Upload multiple files to Supabase Storage.
 * @param {File[]} files - Array of File objects
 * @param {string} folder - Folder path
 * @returns {Promise<Array<{name, size, type, url, path}>>}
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
 * Delete a file from Supabase Storage.
 * @param {string} filePath - The path returned from upload
 */
export const deleteDocument = async (filePath) => {
  const response = await fetch(`${storageUrl}/object/${BUCKET_NAME}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'apikey': SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefixes: [filePath] }),
  });

  if (!response.ok) {
    console.error('Failed to delete document from Supabase');
  }
};

/**
 * Check if Supabase is configured.
 */
export const isSupabaseConfigured = () => {
  return SUPABASE_URL !== 'https://YOUR_PROJECT_ID.supabase.co'
    && SUPABASE_ANON_KEY !== 'YOUR_ANON_KEY';
};

