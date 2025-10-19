// import React from 'react';

// export default function FolderBreadcrumbs({ folderId, onNavigate }: { folderId?: string | null, onNavigate: (id: string | null)=>void }) {
//   // For now we use a simple root-only breadcrumb. Expand: fetch folder path by id.
//   return (
//     <div className="mb-4">
//       <nav className="text-sm text-gray-600">
//         <button onClick={() => onNavigate(null)} className="underline">Root</button>
//         {folderId && <span className="ml-2">/ {folderId.slice(0,6)}…</span>}
//       </nav>
//     </div>
//   );
// }


import React from 'react';

export default function FolderBreadcrumbs({ folderId, onNavigate }: { folderId?: string | null; onNavigate: (id: string | null) => void }) {
  return (
    <nav className="text-sm text-gray-600">
      <button onClick={() => onNavigate(null)} className="hover:underline">Root</button>
      {folderId && <span className="mx-2">/</span>}
      {folderId && <span className="text-gray-500">{folderId.slice(0,8)}…</span>}
    </nav>
  );
}
