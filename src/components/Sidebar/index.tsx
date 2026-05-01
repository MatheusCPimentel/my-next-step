import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  X,
  LogOut,
  User,
  Home,
  Kanban,
  FileText,
  Briefcase,
  TrendingUp,
} from "lucide-react";
import { SidebarItem } from "./SidebarItem";
import { CollapsibleLabel } from "./CollapsibleLabel";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useT } from "@/i18n/hooks";

const NAV_ITEMS = [
  { labelKey: "nav.dashboard", path: "/", icon: Home },
  { labelKey: "nav.board", path: "/board", icon: Kanban },
  { labelKey: "nav.resume", path: "/resume", icon: FileText },
  { labelKey: "nav.jobMatch", path: "/job-match", icon: Briefcase },
  { labelKey: "nav.levelUp", path: "/levelup", icon: TrendingUp },
] as const;

interface SidebarProps {
  isMobileDrawer?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({
  isMobileDrawer = false,
  onMobileClose,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const effectivelyCollapsed = isMobileDrawer ? false : collapsed;
  const { t } = useT();

  return (
    <motion.aside
      initial={{ width: 220 }}
      animate={{ width: effectivelyCollapsed ? 64 : 220 }}
      transition={{ type: "tween", duration: 0.22, ease: "easeInOut" }}
      className="flex flex-col h-full overflow-hidden shrink-0 bg-surface border-r border-border-hover"
    >
      <header className="flex items-center shrink-0 h-14 border-b border-border">
        <AnimatePresence initial={false}>
          {!effectivelyCollapsed && (
            <motion.div
              key="brand"
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                transition: { delay: 0.1, duration: 0.15 },
              }}
              exit={{ opacity: 0, transition: { duration: 0.05 } }}
              className="flex items-center gap-2 flex-1 pl-4 overflow-hidden min-w-0"
            >
              <div className="flex items-center justify-center w-6 h-6 rounded-md shrink-0 bg-linear-to-br from-purple to-purple-mid">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              </div>

              <span className="font-bold text-[15px] whitespace-nowrap tracking-tight text-primary">
                {t("app.brand")}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="w-16 h-14 flex items-center justify-center shrink-0 ml-auto">
          <button
            onClick={
              isMobileDrawer ? onMobileClose : () => setCollapsed(!collapsed)
            }
            className="w-10 h-10 flex items-center justify-center rounded bg-transparent border-0 cursor-pointer transition-colors hover:bg-overlay text-muted"
          >
            {isMobileDrawer ? (
              <X size={18} />
            ) : effectivelyCollapsed ? (
              <ChevronRight size={18} />
            ) : (
              <ChevronLeft size={18} />
            )}
          </button>
        </div>
      </header>

      <nav className="flex-1 flex flex-col gap-1 px-1 py-4 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <SidebarItem
            key={item.path}
            label={t(item.labelKey)}
            path={item.path}
            icon={item.icon}
            collapsed={effectivelyCollapsed}
          />
        ))}
      </nav>

      <footer className="flex flex-col gap-1 px-2 py-4 shrink-0 border-t border-border">
        <div className="flex items-center h-10 rounded">
          <div className="w-10 h-10 flex items-center justify-center shrink-0 mx-auto">
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-purple/30 border border-purple/40">
              <User size={14} className="text-purple-soft" />
            </div>
          </div>
          <CollapsibleLabel
            collapsed={effectivelyCollapsed}
            className="whitespace-nowrap overflow-hidden flex-1 text-[13px] text-muted"
          >
            John Doe
          </CollapsibleLabel>
        </div>

        {effectivelyCollapsed ? (
          <>
            <LanguageSwitcher collapsed />
            <button
              type="button"
              aria-label={t("action.logout")}
              className="w-full bg-transparent border-0 cursor-pointer p-0"
            >
              <div className="flex items-center h-10 rounded transition-colors hover:bg-overlay text-[13px] font-medium text-muted">
                <div className="w-10 h-10 flex items-center justify-center shrink-0 mx-auto">
                  <LogOut size={16} />
                </div>
              </div>
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2 pt-2 mt-1 border-t border-border">
            <LanguageSwitcher collapsed={false} />
            <button
              type="button"
              className="flex-1 flex items-center justify-end h-10 rounded px-2 transition-colors hover:bg-overlay text-[13px] font-medium text-muted bg-transparent border-0 cursor-pointer"
            >
              <span className="mr-2">{t("action.logout")}</span>
              <LogOut size={16} />
            </button>
          </div>
        )}
      </footer>
    </motion.aside>
  );
}
