'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  LayoutDashboard,
  Calendar,
  Users,
  UserCog,
  Stethoscope,
  FileText,
  Menu,
  Search,
  Moon,
  Bell,
  ChevronDown,
  LogOut,
  User,
  ClipboardCheck,
  Recycle,
  Package,
  ClipboardList,
  UserCheck,
  Scale,
  Sparkles,
  Car,
  Brush,
  Droplets,
  Truck,
} from 'lucide-react';

const navigation = [
  // { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  // { name: 'Appointments', href: '/dashboard/appointments', icon: Calendar },
  // { name: 'Patients', href: '/dashboard/patients', icon: Users },
  { name: 'User Management', href: '/dashboard/user-management', icon: UserCog, roles: ['admin', 'manager'] },
  // { name: 'Consultation', href: '/dashboard/consultation', icon: Stethoscope },
  { name: 'Machine Production Sheet', href: '/dashboard/form-submission', icon: FileText, roles: ['admin', 'manager', 'user'] },
  { name: 'Supplier Inspection', href: '/dashboard/supplier-inspection', icon: ClipboardCheck, roles: ['admin', 'manager', 'user'] },
  { name: 'Waste Removal', href: '/dashboard/waste-removal', icon: Recycle, roles: ['admin', 'manager', 'user'] },
  { name: 'Cork Received', href: '/dashboard/cork-received', icon: Package, roles: ['admin', 'manager', 'user'] },
  { name: 'Daily Logging', href: '/dashboard/daily-logging', icon: ClipboardList, roles: ['admin', 'manager', 'user'] },
  { name: 'Overall Register', href: '/dashboard/overall-register', icon: UserCheck, roles: ['admin', 'manager', 'user'] },
  { name: 'Klipdrift Register', href: '/dashboard/klipdrift-register', icon: Scale, roles: ['admin', 'manager', 'user'] },
  { name: 'Container Cleaning', href: '/dashboard/container-cleaning', icon: Sparkles, roles: ['admin', 'manager', 'user'] },
  { name: 'Vehicle Inspection', href: '/dashboard/vehicle-inspection', icon: Car, roles: ['admin', 'manager', 'user'] },
  { name: 'Cleaning Record', href: '/dashboard/cleaning-record', icon: Brush, roles: ['admin', 'manager', 'user'] },
  { name: 'Oil & Water Trap', href: '/dashboard/oil-water-trap', icon: Droplets, roles: ['admin', 'manager', 'user'] },
  { name: 'Delivery Notes', href: '/dashboard/delivery-notes', icon: Truck, roles: ['admin', 'manager', 'user'] },
  { name: 'Reports', href: '/dashboard/reports', icon: LayoutDashboard, roles: ['admin', 'manager'] },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false); // Default closed on mobile
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Set sidebar open by default on desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSignOut = () => {
    signOut({ callbackUrl: '/auth/signin' });
  };

  // Show loading state while session is being fetched
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden bg-black bg-opacity-50"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed lg:relative lg:translate-x-0 z-50 lg:z-auto w-64 lg:w-${sidebarOpen ? '64' : '20'} bg-white border-r border-gray-200 transition-all duration-300 flex flex-col h-full`}
      >
        <div className="p-4 lg:p-6 flex items-center gap-3">
          <div className="w-8 h-8 lg:w-10 lg:h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg lg:text-xl">
            O
          </div>
          {(sidebarOpen || window.innerWidth >= 1024) && (
            <span className="font-bold text-lg lg:text-xl text-gray-900">OPTOPLAST CC.</span>
          )}
        </div>

        <nav className="flex-1 px-3 lg:px-4 space-y-2">
          <div className="text-xs font-semibold text-gray-400 uppercase mb-3 px-3">
            Menu
          </div>
          {navigation
            .filter((item) => {
              // Filter navigation items based on user role
              const userRole = (session?.user as any)?.role || 'user';
              return !item.roles || item.roles.includes(userRole);
            })
            .map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => {
                  // Close sidebar on mobile after navigation
                  if (window.innerWidth < 1024) {
                    setSidebarOpen(false);
                  }
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {(sidebarOpen || window.innerWidth >= 1024) && (
                  <span className="font-medium">{item.name}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 lg:gap-4 flex-1">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <Menu className="w-5 h-5 text-gray-600" />
              </button>

              <div className="relative flex-1 max-w-xl hidden sm:block">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search or type command..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <kbd className="absolute right-3 top-1/2 transform -translate-y-1/2 px-2 py-1 text-xs font-semibold text-gray-600 bg-gray-100 border border-gray-200 rounded hidden lg:block">
                  ⌘K
                </kbd>
              </div>
            </div>

            <div className="flex items-center gap-2 lg:gap-4">
              <button className="p-2 hover:bg-gray-100 rounded-lg hidden sm:block">
                <Moon className="w-5 h-5 text-gray-600" />
              </button>

              <button className="p-2 hover:bg-gray-100 rounded-lg relative hidden sm:block">
                <Bell className="w-5 h-5 text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full"></span>
              </button>

              <div className="relative pl-2 lg:pl-4 border-l border-gray-200" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 lg:gap-3 hover:bg-gray-50 rounded-lg p-2 transition-colors"
                >
                  {session?.user?.image ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || 'User'}
                      className="w-8 h-8 lg:w-9 lg:h-9 rounded-full"
                    />
                  ) : (
                    <div className="w-8 h-8 lg:w-9 lg:h-9 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {session?.user?.name?.charAt(0) || 'U'}
                    </div>
                  )}
                  <div className="text-sm text-left hidden sm:block">
                    <div className="font-semibold text-gray-900">
                      {session?.user?.name || 'User'}
                    </div>
                    <div className="text-gray-500 text-xs">
                      {session?.user?.email}
                    </div>
                    <div className="text-blue-600 text-xs font-medium capitalize">
                      {(session?.user as any)?.role || 'user'}
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-600 hidden sm:block" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-100 sm:hidden">
                      <div className="font-semibold text-gray-900 text-sm">
                        {session?.user?.name || 'User'}
                      </div>
                      <div className="text-gray-500 text-xs">
                        {session?.user?.email}
                      </div>
                      <div className="text-blue-600 text-xs font-medium capitalize">
                        {(session?.user as any)?.role || 'user'}
                      </div>
                    </div>
                    <button
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <User className="w-4 h-4" />
                      Profile
                    </button>
                    <hr className="my-1" />
                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
