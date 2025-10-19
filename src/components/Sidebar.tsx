// // src/components/Sidebar.tsx
// import React from 'react';

// export default function Sidebar({
//   active,
//   setActive,
//   onNewClick
// }: {
//   active: 'drive' | 'trash';
//   setActive: (v: 'drive'|'trash')=>void;
//   onNewClick: (opt: 'file'|'folder') => void;
// }) {
//   return (
//     <aside className="w-72 min-h-screen p-6 bg-[rgba(255,255,255,0.02)] border-r border-[rgba(255,255,255,0.03)]">
//       <div className="mb-6">
//         <div className="text-white header-brand text-2xl">Labmentix Drive</div>
//         <div className="text-sm text-muted mt-1">Your files in one place</div>
//       </div>

//       <div className="mb-6">
//         <button
//           onClick={() => onNewClick('file')}
//           className="w-full mb-2 flex items-center justify-center gap-2 px-3 py-2 rounded bg-[linear-gradient(90deg,var(--lm-violet),var(--lm-violet-600))] text-white text-sm shadow-sm"
//         >
//           Upload file
//         </button>

//         <button
//           onClick={() => onNewClick('folder')}
//           className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded border border-[rgba(255,255,255,0.06)] text-white text-sm"
//         >
//           Upload folder
//         </button>
//       </div>

//       <nav className="mt-6">
//         <ul className="space-y-1">
//           <li>
//             <button
//               onClick={() => setActive('drive')}
//               className={`w-full text-left px-3 py-2 rounded ${active==='drive' ? 'bg-[rgba(124,58,237,0.14)]' : 'hover:bg-[rgba(255,255,255,0.02)]'}`}
//             >
//               <div className="flex items-center justify-between">
//                 <span className="font-medium">My Drive</span>
//                 <span className="text-xs text-muted">All files</span>
//               </div>
//             </button>
//           </li>

//           <li>
//             <button
//               onClick={() => setActive('trash')}
//               className={`w-full text-left px-3 py-2 rounded ${active==='trash' ? 'bg-[rgba(124,58,237,0.14)]' : 'hover:bg-[rgba(255,255,255,0.02)]'}`}
//             >
//               <div className="flex items-center justify-between">
//                 <span className="font-medium">Trash</span>
//                 <span className="text-xs text-muted">Deleted</span>
//               </div>
//             </button>
//           </li>
//         </ul>
//       </nav>

//       <div className="mt-8 text-xs text-muted">
        
//         <div>Version: 1.0.0</div>
//       </div>
//     </aside>
//   );
// }


// src/components/Sidebar.tsx
import React from 'react';

export default function Sidebar({
  active,
  setActive,
  onNewClick
}: {
  active: 'drive' | 'trash';
  setActive: (v: 'drive'|'trash')=>void;
  onNewClick?: (opt: 'file'|'folder') => void;
}) {
  // Try to find and click the existing hidden file input (non-folder)
  function openExistingFileInput(): boolean {
    const el = document.querySelector<HTMLInputElement>('input[type="file"]:not([webkitdirectory]):not([directory])');
    if (el) { el.click(); return true; }
    return false;
  }

  // Try to find and click an existing folder input (has webkitdirectory/directory)
  function openExistingFolderInput(): boolean {
    const el = document.querySelector<HTMLInputElement>('input[webkitdirectory], input[directory], input[mozdirectory]');
    if (el) { el.click(); return true; }
    return false;
  }

  // Create a temporary file input and click it (fallback)
  function openTempFilePicker() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.multiple = true;
    inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.addEventListener('change', () => {
      // We don't directly pass files to UploadDropzone here; this is only a fallback
      // to let the user pick files if hidden inputs aren't available.
      setTimeout(() => inp.remove(), 5000);
    });
    inp.click();
  }

  // Create a temporary folder input and click it (fallback if browser supports)
  function openTempFolderPicker() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.multiple = true;
    try {
      inp.setAttribute('webkitdirectory', '');
      inp.setAttribute('directory', '');
      inp.setAttribute('mozdirectory', '');
      inp.style.display = 'none';
      document.body.appendChild(inp);
      inp.addEventListener('change', () => {
        setTimeout(() => inp.remove(), 5000);
      });
      inp.click();
    } catch (e) {
      alert('Folder upload is not supported in this browser. Use Chrome/Edge for folder upload.');
    }
  }

  // function handleNewFile() {
  //   // 1) try to click the UploadDropzone's hidden file input
  //   if (openExistingFileInput()) {
  //     onNewClick?.('file');
  //     return;
  //   }

  //   // 2) fall back to global helper created by UploadDropzone (if any)
  //   if ((window as any).__lm_open_file) {
  //     try { (window as any).__lm_open_file(); onNewClick?.('file'); return; } catch {}
  //   }

  //   // 3) fallback: create a temporary input
  //   openTempFilePicker();
  //   onNewClick?.('file');
  // }

  // function handleNewFolder() {
  //   // 1) try to click the UploadDropzone's hidden folder input
  //   if (openExistingFolderInput()) {
  //     onNewClick?.('folder');
  //     return;
  //   }

  //   // 2) fall back to global helper created by UploadDropzone (if any)
  //   if ((window as any).__lm_open_folder) {
  //     try { (window as any).__lm_open_folder(); onNewClick?.('folder'); return; } catch {}
  //   }

  //   // 3) fallback: try to create a temporary folder picker (may not be supported)
  //   openTempFolderPicker();
  //   onNewClick?.('folder');
  // }
    function handleNewFile() {
    // 1) try to click the UploadDropzone's hidden file input
    if (openExistingFileInput()) {
      // already clicked the real hidden input -> do NOT call onNewClick to avoid double click
      return;
    }

    // 2) fall back to global helper created by UploadDropzone (if any)
    if ((window as any).__lm_open_file) {
      try {
        (window as any).__lm_open_file();
        return; // helper handled it, so don't call onNewClick
      } catch {}
    }

    // 3) fallback: create a temporary input (last resort) and call onNewClick so callers can react
    openTempFilePicker();
    onNewClick?.('file');
  }

  function handleNewFolder() {
    // 1) try to click the UploadDropzone's hidden folder input
    if (openExistingFolderInput()) {
      // already clicked the real hidden folder input -> do NOT call onNewClick
      return;
    }

    // 2) fall back to global helper created by UploadDropzone (if any)
    if ((window as any).__lm_open_folder) {
      try {
        (window as any).__lm_open_folder();
        return; // helper handled it
      } catch {}
    }

    // 3) fallback: try to create a temporary folder picker (may not be supported)
    openTempFolderPicker();
    onNewClick?.('folder');
  }


  return (
    <aside className="w-72 min-h-screen p-6 bg-[rgba(255,255,255,0.02)] border-r border-[rgba(255,255,255,0.03)]">
      <div className="mb-6">
        <div className="text-white header-brand text-2xl">Labmentix Drive</div>
        <div className="text-sm text-muted mt-1">Your files in one place</div>
      </div>

      <div className="mb-6">
        <button
          onClick={handleNewFile}
          className="w-full mb-2 flex items-center justify-center gap-2 px-3 py-2 rounded bg-[linear-gradient(90deg,var(--lm-violet),var(--lm-violet-600))] text-white text-sm shadow-sm"
        >
          Upload file
        </button>

        <button
          onClick={handleNewFolder}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded border border-[rgba(255,255,255,0.06)] text-white text-sm"
        >
          Upload folder
        </button>
      </div>

      <nav className="mt-6">
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => setActive('drive')}
              className={`w-full text-left px-3 py-2 rounded ${active==='drive' ? 'bg-[rgba(124,58,237,0.14)]' : 'hover:bg-[rgba(255,255,255,0.02)]'}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">My Drive</span>
                <span className="text-xs text-muted">All files</span>
              </div>
            </button>
          </li>

          <li>
            <button
              onClick={() => setActive('trash')}
              className={`w-full text-left px-3 py-2 rounded ${active==='trash' ? 'bg-[rgba(124,58,237,0.14)]' : 'hover:bg-[rgba(255,255,255,0.02)]'}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">Trash</span>
                <span className="text-xs text-muted">Deleted</span>
              </div>
            </button>
          </li>
        </ul>
      </nav>

      <div className="mt-8 text-xs text-muted">
        <div>Version: 1.0.0</div>
      </div>
    </aside>
  );
}
