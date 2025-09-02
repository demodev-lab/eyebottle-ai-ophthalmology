'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const navigation = [
  { name: '대시보드', href: '/eyeshot/dashboard' },
  { name: '환자관리', href: '/eyeshot/patients' },
  { name: '설정', href: '/eyeshot/settings' },
];

export function EyeShotTabNavigation() {
  const pathname = usePathname();

  return (
    <nav className="flex space-x-2">
      {navigation.map((item) => {
        const isActive = pathname.startsWith(item.href);
        return (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              'px-5 py-2.5 rounded-lg text-base font-medium transition-all duration-200',
              isActive
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            )}
          >
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}
