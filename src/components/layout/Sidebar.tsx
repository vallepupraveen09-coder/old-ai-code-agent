import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Sparkles,
  FolderOpen,
  LayoutTemplate,
  BookOpen,
  Bookmark,
  History,
  FileText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { SIDEBAR_ITEMS } from '../../constants';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Home,
  Sparkles,
  FolderOpen,
  LayoutTemplate,
  BookOpen,
  Bookmark,
  History,
  FileText,
};

interface SidebarProps {
  collapsed: boolean;
  onToggle: (collapsed: boolean) => void;
}

export const Sidebar = ({ collapsed, onToggle }: SidebarProps) => {
  const location = useLocation();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300 z-40',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-sidebar-foreground">AI Code Gen</span>
          </div>
        )}
        <button
          onClick={() => onToggle(!collapsed)}
          className="p-1 rounded-lg hover:bg-sidebar-accent text-sidebar-foreground transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <ChevronLeft className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="p-3 space-y-1">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = ('exact' in item && item.exact)
            ? location.pathname === item.path
            : location.pathname.startsWith(item.path);

          return (
            <Link
              key={item.id}
              to={item.path}
              className={cn(
                'sidebar-item',
                isActive && 'active bg-sidebar-accent text-sidebar-foreground',
                collapsed && 'justify-center'
              )}
              title={collapsed ? item.label : undefined}
            >
              {Icon && <Icon className="h-5 w-5 flex-shrink-0" />}
              {!collapsed && (
                <>
                  <span className="flex-1">{item.label}</span>
                  {'badge' in item && item.badge && (
                    <span className="badge badge-default text-xs px-1.5 py-0.5">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};
