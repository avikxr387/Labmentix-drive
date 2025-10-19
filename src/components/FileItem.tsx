

// import React, { useEffect, useState } from 'react';
// import type { FileMeta } from '../types';
// import { supabase } from '../lib/supabaseClient';

// function humanBytes(bytes?: number | null) {
//   if (!bytes) return '-';
//   const thresh = 1024;
//   if (Math.abs(bytes) < thresh) return bytes + ' B';
//   const units = ['KB','MB','GB','TB'];
//   let u = -1;
//   do {
//     bytes /= thresh;
//     ++u;
//   } while (Math.abs(bytes) >= thresh && u < units.length - 1);
//   return bytes.toFixed(1) + ' ' + units[u];
// }

// export default function FileItem({ file, refresh }: { file: FileMeta; refresh?: () => void }) {
//   const [signedUrl, setSignedUrl] = useState<string | null>(null);
//   const [isImage, setIsImage] = useState(false);
//   const [isVideo, setIsVideo] = useState(false);

//   useEffect(() => {
//     (async () => {
//       try {
//         const { data, error } = await supabase.storage.from('uploads').createSignedUrl(file.storage_path, 60 * 60);
//         if (error) throw error;
//         setSignedUrl(data.signedUrl);
//         const mt = (file.mime_type ?? '').toLowerCase();
//         setIsImage(mt.startsWith('image/'));
//         setIsVideo(mt.startsWith('video/'));
//       } catch (err) {
//         console.error('signedUrl error', err);
//       }
//     })();
//   }, [file.storage_path, file.mime_type]);

//   async function softDelete() {
//     const { error } = await supabase.from('files').update({ is_deleted: true }).eq('id', file.id);
//     if (error) return alert(error.message);
//     refresh?.();
//   }

//   return (
//     <div className="bg-white rounded shadow p-3 flex flex-col">
//       <div className="relative mb-3 h-40 flex items-center justify-center bg-slate-100 rounded overflow-hidden">
//         {isImage && signedUrl ? (
//           // image preview
//           // eslint-disable-next-line jsx-a11y/img-redundant-alt
//           <img src={signedUrl} alt={`preview-${file.filename}`} className="object-contain h-full w-full" />
//         ) : isVideo && signedUrl ? (
//           <video src={signedUrl} controls className="h-full w-full object-contain" />
//         ) : (
//           <div className="text-sm text-gray-500 px-4 text-center">
//             <div className="font-medium">{file.filename}</div>
//             <div className="mt-1 text-xs">{file.mime_type ?? 'file'}</div>
//           </div>
//         )}
//       </div>

//       <div className="flex-1">
//         <div className="font-medium truncate">{file.filename}</div>
//         <div className="text-xs text-gray-500 mt-1">{humanBytes(file.size)} • {file.created_at ? new Date(file.created_at).toLocaleString() : ''}</div>
//       </div>

//       <div className="mt-3 flex gap-2 justify-end">
//         <a href={signedUrl ?? '#'} target="_blank" rel="noreferrer" className="px-3 py-1 border rounded text-sm">Open</a>
//         <button onClick={softDelete} className="px-3 py-1 border rounded text-sm text-red-600">Delete</button>
//       </div>
//     </div>
//   );
// }



// src/components/FileItem.tsx
import React, { useEffect, useState } from 'react';
import type { FileMeta } from '../types';
import { supabase } from '../lib/supabaseClient';

function humanBytes(bytes?: number | null) {
  if (!bytes) return '-';
  const thresh = 1024;
  if (Math.abs(bytes) < thresh) return bytes + ' B';
  const units = ['KB','MB','GB','TB'];
  let u = -1;
  do {
    bytes /= thresh;
    ++u;
  } while (Math.abs(bytes) >= thresh && u < units.length - 1);
  return bytes.toFixed(1) + ' ' + units[u];
}

export default function FileItem({
  file,
  refresh,
  isTrashView=false
}: {
  file: FileMeta;
  refresh?: ()=>void;
  isTrashView?: boolean;
}) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [isImage, setIsImage] = useState(false);
  const [isVideo, setIsVideo] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async ()=> {
      try {
        const { data, error } = await supabase.storage.from('uploads').createSignedUrl(file.storage_path, 60*60);
        if (!error && data?.signedUrl) setSignedUrl(data.signedUrl);
        const mt = (file.mime_type ?? '').toLowerCase();
        setIsImage(mt.startsWith('image/'));
        setIsVideo(mt.startsWith('video/'));
      } catch (e) {
        console.error(e);
      }
    })();
  }, [file]);

  async function softDelete() {
    setLoading(true);
    const { error } = await supabase.from('files').update({ is_deleted: true }).eq('id', file.id);
    setLoading(false);
    if (error) return alert(error.message);
    refresh?.();
  }

  async function restore() {
    setLoading(true);
    const { error } = await supabase.from('files').update({ is_deleted: false }).eq('id', file.id);
    setLoading(false);
    if (error) return alert(error.message);
    refresh?.();
  }

  async function permanentDelete() {
    if (!confirm('Permanently delete this file? This removes DB row and storage object.')) return;
    setLoading(true);
    try {
      // remove storage object
      await supabase.storage.from('uploads').remove([file.storage_path]);
      // remove DB metadata
      const { error } = await supabase.from('files').delete().eq('id', file.id);
      if (error) throw error;
      refresh?.();
    } catch (err: any) {
      console.error(err);
      alert(err.message ?? 'Delete failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-[rgba(255,255,255,0.02)] rounded p-3 file-card">
      <div className="relative mb-3 h-36 flex items-center justify-center bg-[rgba(255,255,255,0.02)] rounded overflow-hidden">
        {isImage && signedUrl ? (
          <img src={signedUrl} alt={file.filename} className="object-contain h-full w-full" />
        ) : isVideo && signedUrl ? (
          <video src={signedUrl} controls className="h-full w-full object-contain" />
        ) : (
          <div className="text-center">
            <div className="font-medium">{file.filename}</div>
            <div className="text-xs text-muted mt-1">{file.mime_type}</div>
          </div>
        )}
      </div>

      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="font-medium truncate">{file.filename}</div>
          <div className="text-xs text-muted">{humanBytes(file.size)} • {file.created_at ? new Date(file.created_at).toLocaleString() : ''}</div>
        </div>

        <div className="flex flex-col gap-2">
          {!isTrashView ? (
            <>
              <a href={signedUrl ?? '#'} target="_blank" rel="noreferrer" className="px-3 py-1 border rounded text-sm text-white">Open</a>
              <button disabled={loading} onClick={softDelete} className="px-3 py-1 border rounded text-sm text-red-400">Delete</button>
            </>
          ) : (
            <>
              <button disabled={loading} onClick={restore} className="px-3 py-1 border rounded text-sm text-green-300">Restore</button>
              <button disabled={loading} onClick={permanentDelete} className="px-3 py-1 border rounded text-sm text-red-400">Delete forever</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
