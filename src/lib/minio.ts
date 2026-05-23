/**
 * Uploads a file to MinIO via the backend API
 * @param file - The File object to upload
 * @param prefix - Optional folder prefix (e.g., 'images/')
 * @returns The uploaded file name/path
 */
export const uploadFile = async (file: File, prefix: string = ''): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('prefix', prefix);

  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Upload failed with status ${response.status}`);
  }

  const data = await response.json();
  return data.path;
};

/**
 * Gets a temporary presigned URL for downloading/viewing a file via the backend API
 * @param objectName - The name of the file in the bucket
 * @returns The presigned URL
 */
export const getFileUrl = async (objectName: string): Promise<string> => {
  const response = await fetch(`/api/file-url?objectName=${encodeURIComponent(objectName)}`);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Failed to get URL with status ${response.status}`);
  }

  const data = await response.json();
  return data.url;
};

/**
 * Deletes a file from MinIO via the backend API
 * @param objectName - The name of the file in the bucket
 */
export const deleteFile = async (objectName: string): Promise<void> => {
  const response = await fetch('/api/file', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ objectName }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Delete failed with status ${response.status}`);
  }
};

