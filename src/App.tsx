// import React, { useEffect, useState } from 'react';
// import { supabase } from './lib/supabaseClient';
// import Login from './pages/Login';
// import Dashboard from './pages/Dashboard';

// export default function App() {
//   const [session, setSession] = useState<any>(null);

//   useEffect(() => {
//     const s = supabase.auth.getSession().then(res => {
//       setSession(res.data.session);
//     });
//     const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
//       setSession(session);
//     });
//     return () => sub?.subscription?.unsubscribe();
//   }, []);

//   return (
//     <div className="body">
//       {session ? <Dashboard /> : <Login />}
//     </div>
//   );
// }


// // src/App.tsx (temporary test)
// // import React from 'react';

// // export default function App() {
// //   return (
// //     <div style={{padding:20}}>
// //       <h1>SMOKE TEST — React is rendering 🎉</h1>
// //       <p>If you see this, React + Vite are working.</p>
// //       <p>Now check the console for any runtime errors.</p>
// //     </div>
// //   );
// // }



// src/App.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabaseClient';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';

export default function App() {
  const [session, setSession] = useState<any | undefined>(undefined);

  useEffect(() => {
    // fetch initial session
    (async () => {
      try {
        const res = await supabase.auth.getSession();
        setSession(res?.data?.session ?? null);
      } catch (e) {
        console.error('getSession error', e);
        setSession(null);
      }
    })();

    const sub = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session ?? null);
    });

    return () => {
      // cleanup subscription safely
      try {
        sub.data.subscription.unsubscribe();
      } catch (err) {
        // ignore
      }
    };
  }, []);

  // while session is being determined, show a loader
  if (session === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="loader mb-4" />
          <div className="text-muted">Checking session…</div>
        </div>
      </div>
    );
  }

  // not signed in -> show full-login page
  if (!session) {
    return <Login />;
  }

  // signed in
  return <Dashboard />;
}
