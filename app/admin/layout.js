"use client";

import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminPage({ children }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    // Redirect to home if not logged in or not an admin
    if (status === 'loading') return; // Wait for the session to be loaded

    if (!session || !session.user.isAdmin) {
      router.push('/'); // Redirect to home page
    }
  }, [session, status, router]);

  // Render nothing while redirecting
  if (status === 'loading' || !session || !session.user.isAdmin) {
    return null; 
  }

  return (
    <div>
        {children}
    </div>
  );
}
