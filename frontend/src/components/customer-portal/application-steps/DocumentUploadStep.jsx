import React, { useRef } from 'react';

export default function DocumentUploadStep({ formData, setFormData, errors }) {
  const fileInputRef = useRef(null);

  const allowedFormats = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    
    files.forEach(file => {
      const fileExtension = file.name.split('.').pop().toLowerCase();
      
      if (!allowedFormats.includes(fileExtension)) {
        alert(`File format .${fileExtension} not supported. Please upload PDF, DOC, DOCX, JPG, JPEG, or PNG.`);
        return;
      }

      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('File size exceeds 5MB limit');
        return;
      }

      // Read file and add to documents
      const reader = new FileReader();
      reader.onload = (event) => {
        const newDocument = {
          name: file.name,
          size: file.size,
          type: file.type,
          content: event.target.result // Base64 encoded
        };

        setFormData(prev => ({
          ...prev,
          documents: [...prev.documents, newDocument]
        }));
      };
      reader.readAsDataURL(file);
    });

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
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Upload Documents</h2>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Supported formats:</strong> PDF, DOC, DOCX, JPG, JPEG, PNG (Max 5MB per file)
        </p>
      </div>

      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition cursor-pointer"
           onClick={() => fileInputRef.current?.click()}>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileSelect}
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          className="hidden"
        />
        <div className="text-4xl mb-2">📄</div>
        <p className="font-semibold text-gray-700">Click to upload documents</p>
        <p className="text-sm text-gray-500 mt-1">or drag and drop your files here</p>
      </div>

      {errors.documents && <p className="text-red-500 text-sm mt-2">{errors.documents}</p>}

      {/* Documents List */}
      {formData.documents.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-lg">Uploaded Documents ({formData.documents.length})</h3>
          <div className="space-y-2">
            {formData.documents.map((doc, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">📎</div>
                  <div>
                    <p className="font-medium text-gray-800">{doc.name}</p>
                    <p className="text-sm text-gray-500">{formatFileSize(doc.size)}</p>
                  </div>
                </div>
                <button
                  onClick={() => removeDocument(index)}
                  className="text-red-600 hover:text-red-800 font-semibold"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          <strong>Note:</strong> Upload relevant documents such as medical reports, prescription records, previous policy documents, etc.
        </p>
      </div>
    </div>
  );
}
