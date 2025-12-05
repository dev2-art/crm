'use client';

import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FileText, Upload, Download, Trash2, X, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface Document {
  id: number;
  employeeId: number;
  docType: string;
  originalFilename: string;
  sizeBytes: number;
  s3Key: string;
  uploadedAt: string;
}

interface DocumentsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  employeeId: number;
  employeeName: string;
}

const DOCUMENT_TYPES = [
  { value: 'photo', label: 'Photo', icon: '📷' },
  { value: 'aadhaar', label: 'Aadhaar Card', icon: '🆔' },
  { value: 'pan', label: 'PAN Card', icon: '💳' },
  { value: 'voter_id', label: 'Voter ID', icon: '🗳️' },
  { value: 'passport', label: 'Passport', icon: '🛂' },
  { value: 'signature', label: 'Signature', icon: '✍️' },
  { value: 'contract', label: 'Employment Contract', icon: '📄' },
  { value: 'other', label: 'Other', icon: '📎' },
];

export function DocumentsDialog({ isOpen, onClose, employeeId, employeeName }: DocumentsDialogProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  useEffect(() => {
    if (isOpen) {
      fetchDocuments();
    }
  }, [isOpen, employeeId]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError(null);
      const docs = await apiClient.getEmployeeDocuments(employeeId);
      setDocuments(docs);
    } catch (err: any) {
      console.error('Error fetching documents:', err);
      setError(err.message || 'Failed to load documents. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (docType: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    try {
      setUploading(docType);
      setError(null);
      setSuccess(null);
      setUploadProgress({ ...uploadProgress, [docType]: 0 });

      // Step 1: Get pre-signed URL
      const { uploadUrl, s3Key } = await apiClient.presignDocumentUpload({
        employeeId,
        docType,
        originalFilename: file.name,
        contentType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
      });

      // Step 2: Upload to S3
      setUploadProgress({ ...uploadProgress, [docType]: 50 });
      
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file to S3');
      }

      setUploadProgress({ ...uploadProgress, [docType]: 75 });

      // Step 3: Finalize upload in backend
      await apiClient.finalizeDocumentUpload({
        employeeId,
        docType,
        s3Key,
        originalFilename: file.name,
        contentType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
      });

      setUploadProgress({ ...uploadProgress, [docType]: 100 });
      setSuccess(`${file.name} uploaded successfully!`);
      
      // Refresh documents list
      await fetchDocuments();
      
      // Clear file input
      if (fileInputRefs.current[docType]) {
        fileInputRefs.current[docType]!.value = '';
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error('Upload error details:', err);
      console.error('Error message:', err.message);
      console.error('Error stack:', err.stack);
      const errorMsg = err.message || err.toString() || 'Failed to upload document';
      setError(`Upload failed: ${errorMsg}`);
      alert(`DEBUG: Upload error - ${errorMsg}`);
    } finally {
      setUploading(null);
      setUploadProgress({ ...uploadProgress, [docType]: 0 });
    }
  };

  const handleDownload = async (document: Document) => {
    try {
      setError(null);
      const response = await apiClient.getDocumentDownloadUrl(document.id);
      const downloadUrl = response.url || response.downloadUrl || response;
      
      // Open in new tab
      window.open(downloadUrl, '_blank');
      
      setSuccess(`Downloading ${document.originalFilename}...`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error('Download error:', err);
      setError(err.message || 'Failed to download document. Please try again.');
    }
  };

  const handleDelete = async (document: Document) => {
    if (!confirm(`Are you sure you want to delete ${document.originalFilename}?`)) {
      return;
    }

    try {
      setError(null);
      await apiClient.deleteDocument(document.id);
      setSuccess(`${document.originalFilename} deleted successfully!`);
      
      // Refresh documents list
      await fetchDocuments();
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error('Delete error:', err);
      setError(err.message || 'Failed to delete document. Please try again.');
    }
  };

  const getDocumentsByType = (docType: string) => {
    return documents.filter(doc => doc.docType === docType);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Document Management - {employeeName}
          </DialogTitle>
          <DialogDescription>
            Upload, view, and manage employee documents. Maximum file size: 10MB per document.
          </DialogDescription>
        </DialogHeader>

        {/* Status Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2 text-red-800">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-auto">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-2 text-green-800">
            <CheckCircle className="h-5 w-5 flex-shrink-0" />
            <span>{success}</span>
            <button onClick={() => setSuccess(null)} className="ml-auto">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Documents Grid */}
        <div className="space-y-4 mt-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <span className="ml-3 text-gray-600">Loading documents...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DOCUMENT_TYPES.map((docType) => {
                const existingDocs = getDocumentsByType(docType.value);
                const isUploading = uploading === docType.value;
                const progress = uploadProgress[docType.value] || 0;

                return (
                  <div
                    key={docType.value}
                    className="border rounded-lg p-4 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{docType.icon}</span>
                        <div>
                          <h3 className="font-medium text-gray-900">{docType.label}</h3>
                          <p className="text-xs text-gray-500">
                            {existingDocs.length} file{existingDocs.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>

                      {/* Upload Button */}
                      <div>
                        <input
                          type="file"
                          ref={(el) => { fileInputRefs.current[docType.value] = el; }}
                          onChange={(e) => handleFileSelect(docType.value, e)}
                          className="hidden"
                          accept="image/*,application/pdf,.doc,.docx"
                          disabled={isUploading}
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => fileInputRefs.current[docType.value]?.click()}
                          disabled={isUploading}
                        >
                          {isUploading ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              {progress}%
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4 mr-2" />
                              Upload
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Upload Progress */}
                    {isUploading && (
                      <div className="mb-3">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Existing Documents */}
                    {existingDocs.length > 0 && (
                      <div className="space-y-2 mt-3 border-t pt-3">
                        {existingDocs.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between p-2 bg-gray-50 rounded hover:bg-gray-100"
                          >
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {doc.originalFilename}
                              </p>
                              <p className="text-xs text-gray-500">
                                {formatFileSize(doc.sizeBytes)} • {formatDate(doc.uploadedAt)}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 ml-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDownload(doc)}
                                title="Download"
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDelete(doc)}
                                title="Delete"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {existingDocs.length === 0 && !isUploading && (
                      <p className="text-xs text-gray-400 text-center py-2 border-t mt-3">
                        No documents uploaded
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center pt-4 border-t mt-6">
          <p className="text-sm text-gray-600">
            Total Documents: <span className="font-semibold">{documents.length}</span>
          </p>
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
