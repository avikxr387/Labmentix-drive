

// // src/components/UploadDropzone.tsx
// // src/components/UploadDropzone.tsx
// import React, { useRef, useEffect, useState } from 'react';
// import { supabase } from '../lib/supabaseClient';

// type Props = {
//   folderId?: string | null;
//   onUploaded?: () => void;
//   onStatus?: (s: string) => void;
// };

// /**
//  * Drag-and-drop + file/folder input component.
//  * - Drop anywhere on window to upload (shows overlay).
//  * - Has hidden file & folder inputs (global helpers __lm_open_file / __lm_open_folder are provided).
//  * - Uses Supabase storage and inserts metadata into `files` table (no owner_id).
//  */
// export default function UploadDropzone({ folderId, onUploaded, onStatus }: Props) {
//   const fileInputRef = useRef<HTMLInputElement | null>(null);
//   const folderInputRef = useRef<HTMLInputElement | null>(null);
//   const [dragCount, setDragCount] = useState(0); // track nested dragenter/dragleave
//   const [isDropping, setIsDropping] = useState(false);
//   const bucketName = (import.meta.env.VITE_STORAGE_BUCKET as string) || 'uploads';

//   // set non-standard folder attributes and expose global helpers
//   useEffect(() => {
//     if (folderInputRef.current) {
//       try {
//         folderInputRef.current.setAttribute('webkitdirectory', '');
//         folderInputRef.current.setAttribute('directory', '');
//         folderInputRef.current.setAttribute('mozdirectory', '');
//       } catch (e) {
//         // ignore
//       }
//     }

//     (window as any).__lm_open_file = () => fileInputRef.current?.click();
//     (window as any).__lm_open_folder = () => folderInputRef.current?.click();

//     return () => {
//       try {
//         delete (window as any).__lm_open_file;
//         delete (window as any).__lm_open_folder;
//       } catch {}
//     };
//   }, []);

//   // helper: upload a list of files
//   async function handleFiles(files: FileList | null) {
//     if (!files || files.length === 0) return;
//     const userRes = await supabase.auth.getUser();
//     const user = userRes?.data?.user;
//     if (!user) {
//       onStatus?.('Not signed in — cannot upload.');
//       alert('Not signed in. Please sign in to upload.');
//       return;
//     }

//     for (const f of Array.from(files)) {
//       try {
//         onStatus?.(`Uploading ${f.name}...`);
//         const uuid = crypto?.randomUUID?.() ?? `${Date.now()}`;
//         const path = `${user.id}/${uuid}_${f.name}`;

//         const { error: uploadError } = await supabase.storage
//           .from(bucketName)
//           .upload(path, f, { cacheControl: '3600', upsert: false });

//         if (uploadError) {
//           console.error('uploadError', uploadError);
//           onStatus?.(`Upload failed: ${uploadError.message}`);
//           continue;
//         }

//         const { error: insertError } = await supabase.from('files').insert([{
//           folder_id: folderId ?? null,
//           filename: f.name,
//           mime_type: f.type,
//           size: f.size,
//           storage_path: path
//         }]);

//         if (insertError) {
//           console.error('insertError', insertError);
//           // cleanup the object we just uploaded
//           try { await supabase.storage.from(bucketName).remove([path]); } catch (e) { console.warn('cleanup failed', e); }
//           onStatus?.(`Metadata save failed: ${insertError.message}`);
//           continue;
//         }

//         onStatus?.(`Uploaded ${f.name}`);
//         onUploaded?.();
//       } catch (err: any) {
//         console.error('Unexpected error during upload', err);
//         onStatus?.('Unexpected error during upload');
//       }
//     }
//   }

//   // DOM drag handlers (global) — show overlay and accept drop
//   useEffect(() => {
//     function onDragEnter(e: DragEvent) {
//       e.preventDefault();
//       e.stopPropagation();
//       setDragCount((c) => c + 1);
//       setIsDropping(true);
//     }
//     function onDragOver(e: DragEvent) {
//       e.preventDefault();
//       e.dataTransfer!.dropEffect = 'copy';
//     }
//     function onDragLeave(e: DragEvent) {
//       e.preventDefault();
//       e.stopPropagation();
//       setDragCount((c) => {
//         const next = c - 1;
//         if (next <= 0) {
//           setIsDropping(false);
//           return 0;
//         }
//         return next;
//       });
//     }
//     async function onDrop(e: DragEvent) {
//       e.preventDefault();
//       e.stopPropagation();
//       setIsDropping(false);
//       setDragCount(0);

//       const dt = e.dataTransfer;
//       if (!dt) return;
//       if (dt.files && dt.files.length > 0) {
//         await handleFiles(dt.files);
//       }
//     }

//     window.addEventListener('dragenter', onDragEnter);
//     window.addEventListener('dragover', onDragOver);
//     window.addEventListener('dragleave', onDragLeave);
//     window.addEventListener('drop', onDrop);

//     return () => {
//       window.removeEventListener('dragenter', onDragEnter);
//       window.removeEventListener('dragover', onDragOver);
//       window.removeEventListener('dragleave', onDragLeave);
//       window.removeEventListener('drop', onDrop);
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [bucketName, folderId]);

//   return (
//     <>
//       {/* hidden file input */}
//       <input
//         ref={fileInputRef}
//         type="file"
//         className="hidden"
//         onChange={(e) => {
//           handleFiles(e.target.files);
//           // clear value so same file can be selected again if needed
//           (e.target as HTMLInputElement).value = '';
//         }}
//         multiple
//       />

//       {/* hidden folder input (attributes set via setAttribute) */}
//       <input
//         ref={folderInputRef}
//         type="file"
//         className="hidden"
//         onChange={(e) => {
//           handleFiles(e.target.files);
//           (e.target as HTMLInputElement).value = '';
//         }}
//       />

//       {/* persistent small drop hint - optional; can be shown near the New button / header */}
//       <div className="fixed right-6 bottom-6 z-50 pointer-events-none">
//         <div className="pointer-events-auto text-xs px-3 py-2 bg-[rgba(255,255,255,0.03)] rounded shadow">
//           Drag files here to upload
//         </div>
//       </div>

//       {/* Overlay that appears while dragging over window */}
//       {isDropping && (
//         <div
//           className="fixed inset-0 z-40 flex items-center justify-center"
//           aria-hidden
//           style={{ backdropFilter: 'blur(4px)' }}
//         >
//           <div className="w-11/12 max-w-2xl p-8 rounded-lg text-center border border-[rgba(255,255,255,0.06)] bg-[rgba(15,13,20,0.8)]">
//             <div className="text-2xl font-semibold mb-2" style={{ color: 'var(--lm-violet)' }}>
//               Drop files to upload
//             </div>
//             <div className="text-sm text-muted mb-4">Release to upload files to Labmentix Drive</div>
//             <div className="flex items-center justify-center gap-3">
//               <button
//                 onClick={() => fileInputRef.current?.click()}
//                 className="px-3 py-2 rounded bg-[linear-gradient(90deg,var(--lm-violet),var(--lm-violet-600))] text-white"
//               >
//                 Choose file
//               </button>
//               <button
//                 onClick={() => folderInputRef.current?.click()}
//                 className="px-3 py-2 rounded border border-[rgba(255,255,255,0.06)] text-white"
//               >
//                 Choose folder
//               </button>
//             </div>
//             <div className="mt-3 text-xs text-muted">Tip: you can drop folders in Chromium-based browsers</div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }






// src/components/UploadDropzone.tsx
import React, { useRef, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

type Props = {
  folderId?: string | null;
  onUploaded?: () => void;
  onStatus?: (s: string) => void;
};

/**
 * Drag-and-drop + file/folder input component.
 * - Drop anywhere on window to upload (shows overlay).
 * - Has hidden file & folder inputs (global helpers __lm_open_file / __lm_open_folder are provided).
 * - Uses Supabase storage and inserts metadata into `files` table (no owner_id).
 *
 * This version includes debug logs to diagnose why pickers might not trigger uploads.
 */
export default function UploadDropzone({ folderId, onUploaded, onStatus }: Props) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const [isDropping, setIsDropping] = useState(false);
  const bucketName = (import.meta.env.VITE_STORAGE_BUCKET as string) || 'uploads';

  // Set folder attributes robustly (retry once after mount)
  useEffect(() => {
    function setAttrs() {
      try {
        if (folderInputRef.current) {
          folderInputRef.current.setAttribute('webkitdirectory', '');
          folderInputRef.current.setAttribute('directory', '');
          folderInputRef.current.setAttribute('mozdirectory', '');
          // ensure folder input can accept multiple files
          folderInputRef.current.multiple = true;
        }
      } catch (e) {
        console.warn('Could not set folder input attributes', e);
      }
    }
    setAttrs();
    // small delay retry to avoid race conditions
    const t = setTimeout(setAttrs, 200);
    // expose helpers
    (window as any).__lm_open_file = () => fileInputRef.current?.click();
    (window as any).__lm_open_folder = () => folderInputRef.current?.click();

    return () => {
      clearTimeout(t);
      try {
        delete (window as any).__lm_open_file;
        delete (window as any).__lm_open_folder;
      } catch {}
    };
  }, []);

  // helper: upload a list of files
   // helper: upload an array of files (defensive - we clone FileList into File[] before calling)
    // helper: accept FileList or File[] and normalize to File[]
  async function handleFiles(files: FileList | File[] | null) {
    // normalize to a stable File[] copy immediately
    const fileArray: File[] = files
      ? Array.isArray(files)
        ? files.slice() // copy if already an array
        : Array.from(files) // convert FileList -> File[]
      : [];

    if (fileArray.length === 0) {
      console.log('DEBUG handleFiles: no files provided');
      return;
    }

    // DEBUG: log files and current user BEFORE doing anything
    const userResDbg = await supabase.auth.getUser();
    console.log('DEBUG handleFiles called — files:', fileArray, 'userId:', userResDbg?.data?.user?.id);

    const user = userResDbg?.data?.user;
    if (!user) {
      onStatus?.('Not signed in — cannot upload.');
      console.error('DEBUG: No user session present. supabase.auth.getUser() returned null.');
      alert('Not signed in. Please sign in to upload.');
      return;
    }

    for (const f of fileArray) {
      try {
        onStatus?.(`Uploading ${f.name}...`);
        console.log('DEBUG uploading file:', f.name, 'type:', f.type, 'size:', f.size);
        const uuid = crypto?.randomUUID?.() ?? `${Date.now()}`;
        const path = `${user.id}/${uuid}_${f.name}`;

        const { error: uploadError } = await supabase.storage
          .from(bucketName)
          .upload(path, f, { cacheControl: '3600', upsert: false });

        if (uploadError) {
          console.error('uploadError', uploadError);
          onStatus?.(`Upload failed: ${uploadError.message}`);
          continue;
        }

        // insert metadata
        const { error: insertError } = await supabase.from('files').insert([{
          folder_id: folderId ?? null,
          filename: f.name,
          mime_type: f.type,
          size: f.size,
          storage_path: path
        }]);

        if (insertError) {
          console.error('insertError', insertError);
          // cleanup the object we just uploaded
          try { await supabase.storage.from(bucketName).remove([path]); } catch (e) { console.warn('cleanup failed', e); }
          onStatus?.(`Metadata save failed: ${insertError.message}`);
          continue;
        }

        console.log('DEBUG uploaded & saved metadata for:', f.name, 'path:', path);
        onStatus?.(`Uploaded ${f.name}`);
        onUploaded?.();
      } catch (err: any) {
        console.error('Unexpected error during upload', err);
        onStatus?.('Unexpected error during upload');
      }
    }
  }



  // DOM drag handlers (global) — show overlay and accept drop
  useEffect(() => {
    function onDragEnter(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      setIsDropping(true);
    }
    function onDragOver(e: DragEvent) {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    }
    function onDragLeave(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      setIsDropping(false);
    }
    async function onDrop(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      setIsDropping(false);

      const dt = e.dataTransfer;
      if (!dt) return;
      if (dt.files && dt.files.length > 0) {
        await handleFiles(dt.files);
      }
    }

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);

    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bucketName, folderId]);

  return (
    <>
      {/* hidden file input */}
            {/* hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          // clone files into a stable array BEFORE clearing input
          const filesArr = e.target.files ? Array.from(e.target.files) : [];
          console.log('DEBUG input onChange (file) — files:', filesArr);
          handleFiles(filesArr);
          // clear value so same file can be selected again if needed
          (e.target as HTMLInputElement).value = '';
        }}
        multiple
      />

      {/* hidden folder input (attributes set via setAttribute) */}
      <input
        ref={folderInputRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const filesArr = e.target.files ? Array.from(e.target.files) : [];
          console.log('DEBUG input onChange (folder) — files:', filesArr);
          handleFiles(filesArr);
          (e.target as HTMLInputElement).value = '';
        }}
        multiple
      />


      {/* persistent small drop hint */}
      <div className="fixed right-6 bottom-6 z-50 pointer-events-none">
        <div className="pointer-events-auto text-xs px-3 py-2 bg-[rgba(255,255,255,0.03)] rounded shadow">
          Drag files here to upload
        </div>
      </div>

      {/* Overlay that appears while dragging over window */}
      {isDropping && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center"
          aria-hidden
          style={{ backdropFilter: 'blur(4px)' }}
        >
          <div className="w-11/12 max-w-2xl p-8 rounded-lg text-center border border-[rgba(255,255,255,0.06)] bg-[rgba(15,13,20,0.8)]">
            <div className="text-2xl font-semibold mb-2" style={{ color: 'var(--lm-violet)' }}>
              Drop files to upload
            </div>
            <div className="text-sm text-muted mb-4">Release to upload files to Labmentix Drive</div>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-2 rounded bg-[linear-gradient(90deg,var(--lm-violet),var(--lm-violet-600))] text-white"
              >
                Choose file
              </button>
              <button
                onClick={() => folderInputRef.current?.click()}
                className="px-3 py-2 rounded border border-[rgba(255,255,255,0.06)] text-white"
              >
                Choose folder
              </button>
            </div>
            <div className="mt-3 text-xs text-muted">Tip: you can drop folders in Chromium-based browsers</div>
          </div>
        </div>
      )}
    </>
  );
}
