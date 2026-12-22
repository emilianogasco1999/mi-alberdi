import Link from 'next/link';
import { Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  ERROR_CATALOG,
  type ErrorAction,
  type ErrorContextBox,
  type ErrorQuickLink,
  type ErrorStatusCode,
  type ErrorTone,
  type ErrorVisual,
} from './error-catalog';
import { ErrorQuickLinks } from './ErrorQuickLinks';

export interface ErrorPageTemplateProps {
  code: ErrorStatusCode;
  tone?: ErrorTone;
  visual?: ErrorVisual;
  badgeLabel?: string;
  title?: string;
  description?: string;
  context?: ErrorContextBox;
  primaryAction?: ErrorAction;
  secondaryAction?: ErrorAction | null;
  quickLinksTitle?: string;
  quickLinks?: ErrorQuickLink[];
  showQuickLinks?: boolean;
}

function ActionButton({
  action,
  variant,
}: {
  action: ErrorAction;
  variant: 'default' | 'outline';
}) {
  const className = 'h-11 w-full sm:flex-1 sm:max-w-[270px]';

  if (action.href) {
    return (
      <Button asChild variant={variant} className={className}>
        <Link href={action.href}>{action.label}</Link>
      </Button>
    );
  }

  return (
    <Button type="button" variant={variant} className={className} onClick={action.onClick}>
      {action.label}
    </Button>
  );
}

export function ErrorPageTemplate({
  code,
  tone,
  visual,
  badgeLabel,
  title,
  description,
  context,
  primaryAction,
  secondaryAction,
  quickLinksTitle,
  quickLinks,
  showQuickLinks,
}: ErrorPageTemplateProps) {
  const preset = ERROR_CATALOG[code];
  const resolvedTone = tone ?? preset.tone;
  const resolvedVisual = visual ?? preset.visual;
  const resolvedBadge = badgeLabel ?? preset.badgeLabel;
  const resolvedTitle = title ?? preset.title;
  const resolvedDescription = description ?? preset.description;
  const resolvedPrimary = primaryAction ?? preset.primaryAction;
  const resolvedSecondary =
    secondaryAction === undefined ? preset.secondaryAction : secondaryAction;
  const resolvedQuickLinksTitle = quickLinksTitle ?? preset.quickLinksTitle;
  const shouldShowQuickLinks =
    showQuickLinks ?? Boolean(quickLinks?.length || preset.showDefaultQuickLinks);
  const isWide = preset.cardSize === 'wide';

  const isDanger = resolvedTone === 'danger';

  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-surface-faint px-4 py-11 sm:px-11 sm:py-[72px] sm:pb-20">
      <section
        className={cn(
          'flex w-full flex-col items-center gap-4 rounded-panel border border-hairline bg-white text-center shadow-[0_2px_12px_rgba(15,23,42,0.04)]',
          isWide ? 'max-w-[640px] px-4 py-8 sm:p-[44px]' : 'max-w-[560px] p-6 sm:p-[44px]',
        )}
        aria-labelledby="error-page-title"
      >
        <div
          className={cn(
            'flex items-center justify-center rounded-full',
            isDanger
              ? 'h-[68px] w-[68px] border-2 border-danger-border bg-danger-soft text-danger'
              : 'h-[84px] w-[84px] border border-emerald-200 bg-emerald-50 text-primary',
          )}
          aria-hidden="true"
        >
          {resolvedVisual === 'icon' ? (
            <Ban className="h-7 w-7" />
          ) : (
            <span
              className={cn(
                'font-display font-bold leading-none',
                isDanger ? 'text-[22px]' : 'text-[26px]',
              )}
            >
              {code}
            </span>
          )}
        </div>

        {resolvedBadge && (
          <span className="inline-flex items-center rounded-full border border-danger-border bg-danger-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-danger-dark">
            {resolvedBadge}
          </span>
        )}

        <h1
          id="error-page-title"
          className="font-display text-[32px] font-bold leading-[1.2] text-ink sm:text-[34px]"
        >
          {resolvedTitle}
        </h1>

        <p className="max-w-[472px] text-[15px] leading-relaxed text-slate-600">
          {resolvedDescription}
        </p>

        {context && (
          <div className="w-full rounded-card border border-hairline bg-surface-faint px-4 py-3 text-center">
            <p className="text-xs font-semibold text-slate-700">{context.title}</p>
            {context.subtitle && <p className="mt-1 text-xs text-muted">{context.subtitle}</p>}
          </div>
        )}

        <div className="flex w-full flex-col items-center justify-center gap-3 pt-1 sm:flex-row">
          <ActionButton action={resolvedPrimary} variant="default" />
          {resolvedSecondary && <ActionButton action={resolvedSecondary} variant="outline" />}
        </div>

        {shouldShowQuickLinks && (
          <div className="flex w-full flex-col items-center gap-4 pt-1">
            <div className="h-px w-full bg-hairline" aria-hidden="true" />
            {resolvedQuickLinksTitle && (
              <p className="text-xs font-semibold text-muted">{resolvedQuickLinksTitle}</p>
            )}
            <ErrorQuickLinks links={quickLinks} />
          </div>
        )}
      </section>
    </main>
  );
}
