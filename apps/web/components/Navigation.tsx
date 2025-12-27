'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import { useCredits } from '@/lib/hooks/useCredits';
import { formatCredits } from '@churchdox/utils';

export function Navigation() {
  const pathname = usePathname();
  const { user, profile } = useAuth();
  const { credits } = useCredits(user?.id);

  const isActive = (path: string) => pathname === path || pathname?.startsWith(path);

  return (
    <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 safe-top">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-xl font-bold text-blue-600">ChurchDox</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <NavLink href="/" active={isActive('/')} exact>
              Case
            </NavLink>
            <NavLink href="/read" active={isActive('/read')}>
              Read
            </NavLink>
            <NavLink href="/magazine" active={isActive('/magazine')}>
              Magazine
            </NavLink>
            {user && (
              <>
                <NavLink href="/saved" active={isActive('/saved')}>
                  Saved
                </NavLink>
                <NavLink href="/publish" active={isActive('/publish')}>
                  Publish
                </NavLink>
              </>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {credits && (
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {formatCredits(credits.balance)}
                  </span>
                )}
                {profile?.tier === 'free' && (
                  <Link
                    href="/pricing"
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Upgrade
                  </Link>
                )}
                <Link
                  href="/account/settings"
                  className="text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900"
                >
                  Account
                </Link>
              </>
            ) : (
              <Link
                href="/auth"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-gray-200 dark:border-gray-700">
          <MobileNavLink href="/" active={isActive('/')} exact>
            Case
          </MobileNavLink>
          <MobileNavLink href="/read" active={isActive('/read')}>
            Read
          </MobileNavLink>
          <MobileNavLink href="/magazine" active={isActive('/magazine')}>
            Magazine
          </MobileNavLink>
          {user && (
            <MobileNavLink href="/saved" active={isActive('/saved')}>
              Saved
            </MobileNavLink>
          )}
        </div>
      </div>
    </nav>
  );
}

function NavLink({
  href,
  active,
  exact = false,
  children,
}: {
  href: string;
  active: boolean;
  exact?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`text-sm font-medium transition-colors ${
        active
          ? 'text-blue-600 dark:text-blue-400'
          : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100'
      }`}
    >
      {children}
    </Link>
  );
}

function MobileNavLink({
  href,
  active,
  exact = false,
  children,
}: {
  href: string;
  active: boolean;
  exact?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`text-xs font-medium py-2 px-3 rounded-lg transition-colors ${
        active
          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
          : 'text-gray-700 dark:text-gray-300'
      }`}
    >
      {children}
    </Link>
  );
}
