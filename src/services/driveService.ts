export interface BrandFolderMapping {
  brandId: string;
  folderId: string;
  folderName: string;
  createdAt: string;
  folderUrl?: string;
}

export interface DriveUploadRecord {
  id: string;
  brandId: string;
  fileName: string;
  driveUrl: string;
  uploadedAt: string;
  size: number;
  status?: string;
  cardTitle?: string;
  folderName?: string;
}

export const getFolderMappings = (): BrandFolderMapping[] => [];
export const setFolderForBrand = (data: any) => {};
export const removeFolderMapping = (brandId: string) => {};
export const getUploadRecords = (): DriveUploadRecord[] => [];
export const isAutoUploadEnabled = (brandId?: string) => false;
export const simulateUploadToDrive = async (file: File | string, title?: string, brandId?: string, url?: string) => {
  return "simulated-url";
}

