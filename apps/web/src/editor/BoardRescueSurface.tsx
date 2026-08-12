import type { LocaleId } from "../lib/i18n";
import { BoardEmptyState, type BoardEmptyStateProps } from "./BoardEmptyState";
import { BoardProgressToasts, type BoardProgressToastsProps } from "./BoardProgressToasts";
import { BuildRescueToast, type BuildRescueToastProps } from "./BuildRescueToast";

type WithoutLocale<T extends { locale: LocaleId }> = Omit<T, "locale">;

export type BoardRescueSurfaceProps = Readonly<{
  locale: LocaleId;
  empty: WithoutLocale<BoardEmptyStateProps>;
  progress: BoardProgressToastsProps;
  rescue: WithoutLocale<BuildRescueToastProps>;
}>;

/** Composes first-hour empty-board, progress, and build-rescue surfaces. */
export function BoardRescueSurface(props: BoardRescueSurfaceProps) {
  return (
    <>
      <BoardEmptyState locale={props.locale} {...props.empty} />
      <BoardProgressToasts {...props.progress} />
      <BuildRescueToast locale={props.locale} {...props.rescue} />
    </>
  );
}
