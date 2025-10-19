// src/components/TrashList.tsx
import React from 'react';
import type { FileMeta } from '../types';
import FileItem from './FileItem';

export default function TrashList({ files, refresh }: { files: FileMeta[]; refresh?: ()=>void }) {
  if (!files || files.length === 0) {
    return <div className="py-20 text-center text-muted">No files in trash.</div>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {files.map(f => <FileItem key={f.id} file={f} refresh={refresh} isTrashView={true} />)}
    </div>
  );
}
