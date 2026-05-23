import React, { useState, useRef } from 'react';
import { uploadFile, getFileUrl, deleteFile } from '@/lib/minio';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { UploadCloud, File as FileIcon, Trash2, ExternalLink, Loader2 } from 'lucide-react';

export const TestMinIO: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedPath, setUploadedPath] = useState<string | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file first.');
      return;
    }

    try {
      setUploading(true);
      const path = await uploadFile(file, 'test-uploads/');
      setUploadedPath(path);
      toast.success('File uploaded successfully!');
      
      const url = await getFileUrl(path);
      setFileUrl(url);
    } catch (error: any) {
      console.error('Upload failed:', error);
      toast.error('Upload failed: ' + (error?.message || 'Unknown error'));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!uploadedPath) return;

    try {
      await deleteFile(uploadedPath);
      toast.success('File deleted successfully!');
      setUploadedPath(null);
      setFileUrl(null);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error: any) {
      console.error('Delete failed:', error);
      toast.error('Delete failed: ' + (error?.message || 'Unknown error'));
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white text-center">
        <UploadCloud className="w-12 h-12 mx-auto mb-2 opacity-90" />
        <h2 className="text-2xl font-bold tracking-tight">Cloud Storage Test</h2>
        <p className="text-blue-100 text-sm mt-1">Upload files securely to your MinIO bucket</p>
      </div>

      <div className="p-8 space-y-6">
        {!uploadedPath ? (
          <div className="space-y-4">
            <div 
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 
                ${file ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'}`}
            >
              <input 
                type="file" 
                onChange={handleFileChange} 
                className="hidden" 
                ref={fileInputRef}
              />
              
              {!file ? (
                <div className="cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  <div className="bg-white p-3 rounded-full shadow-sm inline-block mb-3 border border-gray-100">
                    <UploadCloud className="w-6 h-6 text-gray-500" />
                  </div>
                  <p className="text-sm font-medium text-gray-700">Click to select a file</p>
                  <p className="text-xs text-gray-400 mt-1">Any file type up to 50MB</p>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-white p-4 rounded-lg shadow-sm border border-blue-100">
                  <div className="flex items-center space-x-3 overflow-hidden">
                    <div className="bg-blue-100 p-2 rounded-lg shrink-0">
                      <FileIcon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-left overflow-hidden">
                      <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                      <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                    className="p-1.5 hover:bg-red-50 rounded-md text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <Button 
              onClick={handleUpload} 
              disabled={!file || uploading}
              className="w-full h-11 text-base font-medium shadow-sm transition-all"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading to Cloud...
                </>
              ) : (
                'Upload File'
              )}
            </Button>
          </div>
        ) : (
          <div className="animate-in fade-in zoom-in duration-300">
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center space-y-4">
              <div className="bg-white w-12 h-12 rounded-full flex items-center justify-center mx-auto shadow-sm">
                <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="text-green-800 font-medium">Upload Complete!</h3>
                <p className="text-green-600 text-xs mt-1 truncate px-4" title={uploadedPath}>
                  {uploadedPath}
                </p>
              </div>
              
              <div className="flex space-x-3 pt-2">
                {fileUrl && (
                  <Button 
                    variant="outline" 
                    className="flex-1 bg-white border-green-200 hover:bg-green-100 hover:text-green-800"
                    onClick={() => window.open(fileUrl, '_blank')}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View File
                  </Button>
                )}
                <Button 
                  variant="destructive" 
                  className="flex-1"
                  onClick={handleDelete}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestMinIO;
