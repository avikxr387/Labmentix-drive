export type FileMeta = {
  id: string;
  owner_id: string;
  folder_id?: string | null;
  filename: string;
  mime_type?: string | null;
  size?: number | null;
  storage_path: string;
  is_deleted?: boolean;
  created_at?: string;
  updated_at?: string;
};
