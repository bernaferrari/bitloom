import { onCleanup, onMount } from "solid-js";
import { configuredLocale, type LocaleId } from "../lib/i18n";
import { getStudioSession } from "../lib/studioSession";
import { railPollMark, railPollMs, railSessionEvent } from "./missionRailModel";
import { mountMissionRail, type MissionRailHostProps } from "./missionRailHostMount";

export function MissionRailHost(props: MissionRailHostProps) {
  const localeId = () => configuredLocale() as LocaleId;
  let host!: HTMLDivElement;
  let dispose: (() => void) | undefined;

  const mount = () => {
    dispose = mountMissionRail({ host, localeId, props, dispose });
  };

  onMount(() => {
    mount();
    const onSession = () => mount();
    window.addEventListener(railSessionEvent(), onSession);
    const timer = window.setInterval(() => {
      const mark = railPollMark(
        document.documentElement.dataset.sessionMid || getStudioSession().missionId,
        document.documentElement.dataset.sessionOk,
        props.epoch,
        props.celebrateActive,
      );
      if (host.dataset.mark !== mark) {
        host.dataset.mark = mark;
        mount();
      }
    }, railPollMs());
    onCleanup(() => {
      window.clearInterval(timer);
      window.removeEventListener(railSessionEvent(), onSession);
      dispose?.();
      dispose = undefined;
    });
  });

  return (
    <div
      class="flex h-full min-h-0 flex-col"
      ref={(el) => {
        host = el;
      }}
      data-mission-rail="1"
    />
  );
}
