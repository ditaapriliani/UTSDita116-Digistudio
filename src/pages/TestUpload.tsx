import React from 'react';
import TestMinIO from '@/components/TestMinIO';

const TestUpload = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-indigo-300 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob animation-delay-4000"></div>
      
      <div className="relative w-full max-w-xl z-10">
        <TestMinIO />
        
        <p className="text-center text-sm text-gray-500 mt-6 font-medium">
          Powered by MinIO & AWS SDK
        </p>
      </div>
    </div>
  );
};

export default TestUpload;
