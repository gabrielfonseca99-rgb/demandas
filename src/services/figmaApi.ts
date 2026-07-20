export interface FigmaFile {
  name: string;
  thumbnailUrl: string;
  lastModified?: string;
}

export const isFigmaConnected = () => false;

export const parseFigmaUrl = (url: string) => {
  return { fileKey: '', nodeId: '' };
};

export const getNodeThumbnail = async (url: string): Promise<string> => {
  return '';
};

export const getFileInfo = async (url: string): Promise<FigmaFile | null> => {
  return null;
};

export const getFigmaFileNodes = async (fileKey: string, nodeIds: string, token: string) => {
  return null;
};
export const getFigmaImage = async (fileKey: string, nodeId: string, token: string) => {
  return null;
};
export const getFigmaToken = () => '';
export const setFigmaToken = (token: string) => {};
export const clearFigmaToken = () => {};
export const validateToken = async (token?: string): Promise<{valid: boolean; userName?: string}> => ({ valid: false });
export const getFileFrames = async (url: string, token?: string) => [];
export const exportFrames = async (url: string, frameIds: string[], token?: string) => [];



export interface FigmaNode {
  id: string;
  name: string;
  type: string;
}

export interface FigmaExportResult {
  nodeId: string;
  url: string;
  imageUrl?: string;
}
