

// import React from 'react';
// import type { FileMeta } from '../types';
// import FileItem from './FileItem';

// export default function FileList({ files, refresh }: { files: FileMeta[]; refresh?: () => void }) {
//   if (!files || files.length === 0) {
//     return (
//       <div className="py-20 text-center text-gray-500">
//         <div className="text-xl mb-2">No files yet</div>
//         <div>Upload files using the <strong>New</strong> button or drag & drop.</div>
//       </div>
//     );
//   }

//   return (
//     <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
//       {files.map((f) => (
//         <FileItem key={f.id} file={f} refresh={refresh} />
//       ))}
//     </div>
//   );
// }



// src/components/FileList.tsx
import React from 'react';
import type { FileMeta } from '../types';
import FileItem from './FileItem';

export default function FileList({ files, refresh }: { files: FileMeta[]; refresh?: () => void }) {
  if (!files || files.length === 0) {
    return (
      <div className="py-20 text-center text-muted">
        <div className="text-xl mb-2">No files yet</div>
        <div>Upload files using the Upload button on the left or drag & drop.</div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {files.map((f) => <FileItem key={f.id} file={f} refresh={refresh} />)}
    </div>
  );
}
