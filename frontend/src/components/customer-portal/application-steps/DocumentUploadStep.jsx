import React, { useRef, useState } from 'react';
import { uploadDocument, isSupabaseConfigured } from '../../../utils/supabaseStorage';
 
export default function DocumentUploadStep({ formData, setFormData, errors }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
 
  const allowedFormats = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];
 
  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
 
    setUploading(true);
 
    for (const file of files) {
      const fileExtension = file.name.split('.').pop().toLowerCase();
     
      if (!allowedFormats.includes(fileExtension)) {
        alert(`File format .${fileExtension} not supported. Please upload PDF, DOC, DOCX, JPG, JPEG, or PNG.`);
        continue;
      }
 
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit');
        continue;
      }
 
      try {
        let newDocument;
 
        if (isSupabaseConfigured()) {
          // Upload to Supabase Storage
          const folder = `applications/${formData.customerId || 'unknown'}`;
          const result = await uploadDocument(file, folder);
          newDocument = {
            name: result.name,
            size: result.size,
            type: result.type,
            url: result.url,
            path: result.path,
            content: result.url, // For backward compatibility with underwriter review
          };
        } else {
          // Fallback: store as base64 (for dev without Supabase)
          const base64 = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (event) => resolve(event.target.result);
            reader.readAsDataURL(file);
          });
          newDocument = {
            name: file.name,
            size: file.size,
            type: file.type,
            content: base64,
          };
        }
 
        setFormData(prev => ({
          ...prev,
          documents: [...prev.documents, newDocument]
        }));
      } catch (err) {
        console.error('Upload failed:', err);
        alert(`Failed to upload ${file.name}: ${err.message}`);
      }
    }
 
    setUploading(false);
 
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
 
  const removeDocument = (index) => {
    setFormData(prev => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index)
    }));
  };
 
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };
 
  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-bold text-slate-900">Upload Your Documents</h3>
        <p className="text-sm text-slate-600 mt-1">Upload supporting documents for verification</p>
      </div>
 
      <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
        <p className="text-sm text-indigo-900">
          <span className="font-semibold">Supported formats:</span> PDF, DOC, DOCX, JPG, JPEG, PNG (Max 5MB per file)
        </p>
      </div>
 
      <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-indigo-400 hover:bg-indigo-50/30 transition cursor-pointer bg-slate-50"
           onClick={() => !uploading && fileInputRef.current?.click()}>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileSelect}
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          className="hidden"
          disabled={uploading}
        />
        {uploading ? (
          <>
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-3"></div>
            <p className="font-semibold text-indigo-600">Uploading documents...</p>
            <p className="text-sm text-slate-600 mt-2">Please wait while files are being uploaded</p>
          </>
        ) : (
          <>
            <svg className="w-12 h-12 text-slate-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="font-semibold text-slate-900">Click to upload documents</p>
            <p className="text-sm text-slate-600 mt-2">or drag and drop your files here</p>
          </>
        )}
      </div>
 
      {errors.documents && <p className="text-red-600 text-sm mt-2 font-medium">{errors.documents}</p>}
 
      {/* Documents List */}
      {formData.documents.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Uploaded Documents</h3>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
              {formData.documents.length}
            </span>
          </div>
          <div className="space-y-2">
            {formData.documents.map((doc, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">{doc.name}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{formatFileSize(doc.size)}</p>
                  </div>
                </div>
                <button
                  onClick={() => removeDocument(index)}
                  className="ml-4 px-3 py-1 rounded-lg text-red-600 hover:bg-red-50 border border-red-200 font-medium text-xs transition"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
 
 