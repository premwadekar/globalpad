export interface FileMeta {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedAt: string;
}

export interface Room {
  name: string;
  content: string;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
  views: number;
  files: FileMeta[];
}

export interface Stats {
  totalRooms: number;
  totalFiles: number;
  totalViews: number;
}

export type Theme = 'light' | 'dark' | 'cyberpunk' | 'minimal';
