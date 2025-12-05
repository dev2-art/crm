'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api';
import { Toaster } from '@/components/ui/toaster';
import { PermissionsProvider, usePermissions } from '@/contexts/PermissionsContext';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          router.push('/login');
          return;
        }
        const profile = await apiClient.getProfile();
        setUser(profile);
      } catch (error: any) {
        if (error?.status === 401 || error?.status === 403) {
          router.push('/login');
        } else {
          console.error('Error fetching profile:', error);
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const handleLogout = () => {
    apiClient.logout();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <PermissionsProvider>
      <DashboardContent 
        user={user} 
        pathname={pathname} 
        handleLogout={handleLogout}
      >
        {children}
      </DashboardContent>
    </PermissionsProvider>
  );
}

function DashboardContent({ 
  user, 
  pathname, 
  handleLogout, 
  children 
}: { 
  user: any; 
  pathname: string; 
  handleLogout: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <DashboardSidebar user={user} pathname={pathname} handleLogout={handleLogout} />
      <main className="flex-1 p-8">{children}</main>
      <Toaster />
    </div>
  );
}

function DashboardSidebar({ 
  user, 
  pathname, 
  handleLogout 
}: { 
  user: any; 
  pathname: string; 
  handleLogout: () => void;
}) {
  return (
    <aside className="w-64 border-r bg-gray-50 p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">CRM System</h1>
        <p className="text-sm text-gray-600">{user?.name}</p>
        <p className="text-xs text-gray-500">{user?.role}</p>
      </div>
      <DashboardNav pathname={pathname} />

      {(user?.isSystemOwner || user?.isTenantAdmin) && (
        <div className="mt-8">
          <div className="px-2 mb-2 text-xs uppercase tracking-wide text-gray-500 font-semibold">
            System Administration
          </div>
          <nav className="space-y-2">
            {user?.isSystemOwner && (
              <Link href="/dashboard/system-administration/system-owner">
                <Button 
                  variant="ghost" 
                  className={`w-full justify-start text-sm ${pathname?.startsWith('/dashboard/system-administration/system-owner') ? 'bg-gray-200' : ''}`}
                >
                  Super Admin (System Owner)
                </Button>
              </Link>
            )}
            {(user?.isTenantAdmin || user?.isSystemOwner) && (
              <Link href="/dashboard/tenant-admin/roles">
                <Button 
                  variant="ghost" 
                  className={`w-full justify-start text-sm ${pathname?.startsWith('/dashboard/tenant-admin') ? 'bg-gray-200' : ''}`}
                >
                  Tenant Admin
                </Button>
              </Link>
            )}
          </nav>
        </div>
      )}

      <div className="mt-8">
        <Button variant="outline" className="w-full" onClick={handleLogout}>
          Logout
        </Button>
      </div>
    </aside>
  );
}

function DashboardNav({ pathname }: { pathname: string }) {
  return (
    <nav className="space-y-2">
      <Link href="/dashboard">
        <Button 
          variant="ghost" 
          className={`w-full justify-start ${pathname === '/dashboard' ? 'bg-gray-200' : ''}`}
        >
          Dashboard
        </Button>
      </Link>
      <ModuleLink moduleKey="vendors" pathname={pathname} label="Vendors" />
      <ModuleLink moduleKey="activities" pathname={pathname} label="Activities" />
      <ModuleLink moduleKey="leads" pathname={pathname} label="Leads" />
      <ModuleLink moduleKey="quotes" pathname={pathname} label="Quotes" />
      <ModuleLink moduleKey="hr" pathname={pathname} label="HR" />
    </nav>
  );
}

function ModuleLink({ 
  moduleKey, 
  pathname, 
  label 
}: { 
  moduleKey: string; 
  pathname: string; 
  label: string;
}) {
  const { hasModuleAccess, loading } = usePermissions();
  
  if (loading) return null;
  if (!hasModuleAccess(moduleKey)) return null;

  return (
    <Link href={`/dashboard/${moduleKey}`}>
      <Button 
        variant="ghost" 
        className={`w-full justify-start ${pathname?.startsWith(`/dashboard/${moduleKey}`) ? 'bg-gray-200' : ''}`}
      >
        {label}
      </Button>
    </Link>
  );
}
