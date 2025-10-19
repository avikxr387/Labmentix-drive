

// import React, { useEffect, useState, useRef } from 'react';
// import { supabase } from '../lib/supabaseClient';
// import UploadDropzone from '../components/UploadDropzone';
// import FileList from '../components/Filelist';
// import FolderBreadcrumbs from '../components/FolderBreadCrumbs';
// import type { FileMeta } from '../types';

// export default function Dashboard() {
//   const [files, setFiles] = useState<FileMeta[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [search, setSearch] = useState('');
//   const [currentFolder, setCurrentFolder] = useState<string | null>(null);
//   const inputRef = useRef<HTMLInputElement | null>(null);

//   async function fetchFiles(folderId: string | null = null, q = '') {
//     setLoading(true);
//     try {
//       let builder = supabase
//         .from('files')
//         .select('*')
//         .eq('is_deleted', false)
//         .order('created_at', { ascending: false }) as any;

//       if (folderId) builder = builder.eq('folder_id', folderId);
//       if (q?.trim()) builder = builder.ilike('filename', `%${q.trim()}%`);

//       const { data, error } = await builder;
//       if (error) throw error;
//       setFiles(data ?? []);
//     } catch (err: any) {
//       console.error('fetchFiles', err);
//       alert(err.message ?? 'Failed to fetch files');
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     fetchFiles(currentFolder, search);
//     // subscribe to changes (optional)
//     const subscription = supabase
//       .channel('public:files')
//       .on(
//         'postgres_changes',
//         { event: '*', schema: 'public', table: 'files' },
//         (payload) => {
//           // simple strategy: refetch on change
//           fetchFiles(currentFolder, search);
//         }
//       )
//       .subscribe();

//     return () => {
//       subscription.unsubscribe();
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [currentFolder, search]);

//   function onUploaded() {
//     fetchFiles(currentFolder, search);
//   }

//   async function signOut() {
//     await supabase.auth.signOut();
//     location.reload();
//   }

//   return (
//     <div className="min-h-screen bg-slate-50">
//       <header className="bg-white shadow-sm">
//         <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
//           <div className="flex items-center gap-4">
//             <h1 className="text-xl font-semibold">Drive Clone</h1>
//             <FolderBreadcrumbs folderId={currentFolder} onNavigate={setCurrentFolder} />
//           </div>

//           <div className="flex-1 max-w-lg">
//             <input
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               placeholder="Search files..."
//               className="w-full border rounded px-3 py-2 text-sm"
//             />
//           </div>

//           <div className="flex items-center gap-2">
//             <UploadDropzone folderId={currentFolder} onUploaded={onUploaded}>
//               {/* children: custom New button */}
//               <button className="px-3 py-2 bg-blue-600 text-white rounded">New ▾</button>
//             </UploadDropzone>

//             <button onClick={signOut} className="px-3 py-2 border rounded text-sm">Logout</button>
//           </div>
//         </div>
//       </header>

//       <main className="max-w-6xl mx-auto p-4">
//         {loading ? (
//           <div className="py-20">
//             <div className="text-center text-gray-500">Loading files…</div>
//           </div>
//         ) : (
//           <FileList files={files} refresh={() => fetchFiles(currentFolder, search)} />
//         )}
//       </main>
//     </div>
//   );
// }



// src/pages/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Sidebar from '../components/Sidebar';
import UploadDropzone from '../components/UploadDropzone';
import FileList from '../components/Filelist';
import TrashList from '../components/TrashList';
import type { FileMeta } from '../types';


function UserEmailDisplay() {
  const [email, setEmail] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await supabase.auth.getUser();
        if (!mounted) return;
        setEmail(res?.data?.user?.email ?? null);
      } catch (e) {
        console.warn('getUser error', e);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return <span className="text-sm text-muted">{email ?? ''}</span>;
}



export default function Dashboard() {
  const [active, setActive] = useState<'drive'|'trash'>('drive');
  const [files, setFiles] = useState<FileMeta[]>([]);
  const [trashFiles, setTrashFiles] = useState<FileMeta[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');


  async function fetchFiles() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('files')
        .select('*')
        .eq('is_deleted', false)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setFiles(data ?? []);
    } catch (err: any) {
      console.error('fetchFiles', err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchTrash() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('files')
        .select('*')
        .eq('is_deleted', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setTrashFiles(data ?? []);
    } catch (err: any) {
      console.error('fetchTrash', err);
    } finally {
      setLoading(false);
    }
  }

  async function signOut() {
  try {
    await supabase.auth.signOut();
    // reload to let the top-level App detect no session and show login
    window.location.reload();
  } catch (err: any) {
    console.error('signOut error', err);
    alert(err?.message ?? 'Sign out failed');
  }
}


  useEffect(() => {
    // call async functions inside the effect (do NOT make the effect callback async)
    fetchFiles();
    fetchTrash();

    // create a realtime channel subscription
    const channel = supabase
      .channel('public:files')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'files' },
        () => {
          // refetch lists (fire-and-forget)
          fetchFiles();
          fetchTrash();
        }
      )
      .subscribe();


//       // simple filter for file name or mime type
// const filteredFiles = files.filter(f =>
//   f.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
//   (f.mime_type ?? '').toLowerCase().includes(searchQuery.toLowerCase())
// );

// const filteredTrash = trashFiles.filter(f =>
//   f.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
//   (f.mime_type ?? '').toLowerCase().includes(searchQuery.toLowerCase())
// );



    // cleanup: unsubscribes safely without being async
    return () => {
      try {
        // subscription might be:
        // - an object with unsubscribe()
        // - an object with data.subscription.unsubscribe()
        // - a Promise that resolves to the above (subscribe() sometimes returns a Promise)
        if ((channel as any)?.unsubscribe) {
          // direct unsubscribe available
          (channel as any).unsubscribe();
        } else if ((channel as any)?.data?.subscription?.unsubscribe) {
          (channel as any).data.subscription.unsubscribe();
        } else if ((channel as any)?.then) {
          // if it's a Promise, try to resolve and then unsubscribe (do not await)
          (channel as any)
            .then((res: any) => res?.data?.subscription?.unsubscribe?.())
            .catch(() => { /* ignore errors during cleanup */ });
        }
      } catch (err) {
        // ignore cleanup errors
        console.warn('cleanup subscribe error', err);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onNewClick(opt: 'file'|'folder') {
    if (opt === 'file') {
      (window as any).__lm_open_file?.();
    } else {
      (window as any).__lm_open_folder?.();
    }
  }

        // simple filter for file name or mime type
const filteredFiles = files.filter(f =>
  f.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
  (f.mime_type ?? '').toLowerCase().includes(searchQuery.toLowerCase())
);

const filteredTrash = trashFiles.filter(f =>
  f.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
  (f.mime_type ?? '').toLowerCase().includes(searchQuery.toLowerCase())
);


  return (
    <div className="min-h-screen flex">
      <Sidebar active={active} setActive={setActive} onNewClick={onNewClick} />

      <div className="flex-1">
       <header className="px-6 py-4 border-b border-[rgba(255,255,255,0.03)] bg-[rgba(0,0,0,0.04)]">
  <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
    <div className="flex items-center gap-3 flex-1 min-w-[200px]">
      <div className="text-muted text-sm whitespace-nowrap">
        Welcome to <span className="font-semibold">Labmentix Drive</span>
      </div>

      {/* 🔍 Search bar */}
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search files..."
        className="ml-4 flex-1 min-w-[180px] px-3 py-2 rounded-md bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.05)] text-sm text-white placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-[rgba(124,58,237,0.35)]"
      />
    </div>

    <div className="flex items-center gap-3">
      <div className="text-sm text-muted mr-4 hidden sm:block">{status ?? ''}</div>
      <div className="text-sm text-muted mr-2 hidden md:block">
        <UserEmailDisplay />
      </div>
      <button
        onClick={signOut}
        className="px-3 py-1 rounded bg-[linear-gradient(90deg,var(--lm-violet),var(--lm-violet-600))] text-white text-sm shadow-sm"
      >
        Sign out
      </button>
    </div>
  </div>
</header>



        <main className="max-w-6xl mx-auto p-6">
          {/* invisible UploadDropzone to provide hidden inputs and global helpers */}
          <UploadDropzone onUploaded={() => { fetchFiles(); fetchTrash(); setStatus(''); }} onStatus={(s)=>setStatus(s)} />

          {active === 'drive' ? (
            <>
              <div className="mb-4">
                <h2 className="text-xl font-semibold">My Drive</h2>
                <div className="text-sm text-muted">All your active files</div>
              </div>

              {loading ? <div className="text-muted">Loading…</div> : <FileList files={filteredFiles} refresh={fetchFiles} />}
            </>
          ) : (
            <>
              <div className="mb-4">
                <h2 className="text-xl font-semibold">Trash</h2>
                <div className="text-sm text-muted">Files in trash — you can restore or delete forever</div>
              </div>

              {loading ? <div className="text-muted">Loading…</div> : <TrashList files={filteredTrash} refresh={() => { fetchTrash(); fetchFiles(); }} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
