
export type FileType = 'folder' | 'image' | 'video' | 'pdf' | 'gif' | 'unknown';

export interface FileItem {
  id: string;
  name: string;
  type: FileType;
  path: string;
  parentId: string | null;
  size?: string;
  modified?: string;
  url?: string;
  thumbnail?: string;
  dimensions?: string;
  owner?: string;
  location?: string;
  isTrashed?: boolean;
  isStarred?: boolean;
  createdAt?: number;
  // Metadata for Home & Recent views
  lastOpenedAt?: number;
  accessCount?: number;
  /**
   * Physical file path on disk (used when a file has been imported/copied to storage).
   * This is separate from the virtual `path` used for the app's folder hierarchy.
   */
  fsPath?: string;
}

export interface BreadcrumbItem {
  id: string;
  name: string;
}

export interface ContextMenuState {
  x: number;
  y: number;
  visible: boolean;
  targetId: string | null; // null means background click
}
