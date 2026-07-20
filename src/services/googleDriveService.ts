import { getAccessToken } from './googleAuth';

export interface DriveFile {
  id: string;
  name: string;
  thumbnailLink?: string;
  webContentLink?: string;
  mimeType: string;
}

export const TARGET_FOLDER_ID = '1pgAlmH-t_jyRcMMV96jn4Kh3zNr-ffzp';

export const getOrCreateFolder = async (): Promise<string> => {
  return TARGET_FOLDER_ID;
};

export const createDriveFolder = async (folderName: string, parentFolderId?: string): Promise<{ id: string, webViewLink: string }> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated to Drive');

  const targetParent = parentFolderId || TARGET_FOLDER_ID;
  
  const metadata = {
    name: folderName,
    mimeType: 'application/vnd.google-apps.folder',
    parents: [targetParent]
  };

  const res = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(metadata)
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(`Failed to create folder: ${errorData.error?.message || res.statusText}`);
  }

  return await res.json();
};

export const listDriveImages = async (): Promise<DriveFile[]> => {
  const token = await getAccessToken();
  const apiKey = (import.meta as any).env.VITE_GOOGLE_DRIVE_API_KEY;

  if (!token && !apiKey) throw new Error('Not authenticated and no API key provided');

  // If no token is available, we rely on the API key for public access.
  const folderId = TARGET_FOLDER_ID;

  const query = `'${folderId}' in parents and mimeType contains 'image/' and trashed=false`;
  let url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name,thumbnailLink,webContentLink,mimeType)&orderBy=createdTime desc`;

  if (!token && apiKey) {
    url += `&key=${apiKey}`;
  }

  const headers: HeadersInit = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { headers });

  const data = await res.json();
  if (data.error) {
    throw new Error(data.error.message || 'Error fetching from Drive');
  }
  return data.files || [];
};

export const uploadImageToDrive = async (file: File): Promise<DriveFile> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const folderId = await getOrCreateFolder();

  const metadata = {
    name: file.name,
    parents: [folderId],
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', file);

  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,thumbnailLink,webContentLink,mimeType', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    console.error('Drive upload error:', errorData);
    throw new Error(`Failed to upload file: ${errorData.error?.message || res.statusText}`);
  }

  return await res.json();
};

export const deleteDriveImage = async (fileId: string): Promise<void> => {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error('Failed to delete file');
  }
};
