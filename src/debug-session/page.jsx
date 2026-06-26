// src/app/debug-session/page.jsx
'use client';
import { useSession } from 'next-auth/react';

export default function DebugSession() {
  const { data: session, status } = useSession();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debug Session</h1>
      
      <div className="bg-gray-100 p-4 rounded">
        <p><strong>Status:</strong> {status}</p>
        <p><strong>Session exists:</strong> {session ? 'Yes' : 'No'}</p>
        
        {session && (
          <>
            <p><strong>Email:</strong> {session.user?.email || 'N/A'}</p>
            <p><strong>Name:</strong> {session.user?.name || 'N/A'}</p>
            <p><strong>Role:</strong> {session.user?.role || 'N/A'}</p>
          </>
        )}
        
        <details className="mt-4">
          <summary className="cursor-pointer font-semibold">Full Session Object</summary>
          <pre className="mt-2 text-xs overflow-auto">
            {JSON.stringify(session, null, 2)}
          </pre>
        </details>
      </div>
    </div>
  );
}
