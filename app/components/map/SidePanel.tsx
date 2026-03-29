import { useTranslation } from '../../hooks/useTranslation';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';

interface SidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function SidePanel({ isOpen, onClose, title, children }: SidePanelProps) {
  const { t } = useTranslation();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-hidden={!isOpen}
        inert={!isOpen ? true : undefined}
        className={cn(
          'fixed z-40 bg-white shadow-xl transition-transform duration-300 ease-in-out',
          'inset-x-0 bottom-0 h-3/5 max-h-[80svh] rounded-t-xl',
          'md:inset-x-auto md:top-0 md:right-0 md:bottom-0 md:h-auto md:max-h-none md:rounded-none md:w-2/5 md:max-w-lg md:min-w-80',
          isOpen
            ? 'translate-y-0 md:translate-x-0'
            : 'translate-y-full md:translate-y-0 md:translate-x-full',
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 shrink-0">
            <h2 className="text-base font-semibold truncate pr-2">{title}</h2>
            <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label={t('common.close')}>
              &times;
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">{children}</div>
        </div>
      </aside>
    </>
  );
}
