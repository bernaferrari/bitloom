import { useEffect, useState } from "react";
import { tx, type Locale } from "../../i18n";
import { ACHIEVEMENTS, achievementBus, progressAchievements, readAchievements, unlockAchievements, type Achievement } from "../../game/achievements";
import { isAssisted } from "../../game/help";
import { getProgress } from "../../state/storage";
import { useStore } from "../../state/store";
import { SectionHead } from "../screenKit";
import { scoreText } from "./scoreCopy";
import "./achievements.css";

/** The Progress page's achievements: chip-package badges, lit when earned, dashed while not yet. */
export function AchievementsSection({ locale }: { locale: Locale }) {
  useStore(achievementBus, (s) => s.v);
  // Anything your saved progress already proves (from before achievements existed) is granted once.
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    unlockAchievements(progressAchievements(getProgress(), isAssisted));
    setChecked(true);
  }, []);
  const got = readAchievements();
  const count = ACHIEVEMENTS.filter((a) => got[a.id]).length;
  const s = (key: Parameters<typeof scoreText>[1], vars?: Record<string, string | number>) => scoreText(locale, key, vars);
  const date = (at: number) => new Date(at).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
  return (
    <section className="cs-kit-section" aria-labelledby="pr-achievements" data-ready={checked || undefined}>
      <SectionHead id="pr-achievements" title={s("achievements")} sub={s("achievementsSub")}>
        <span className="cs-ach-tally">
          {count}/{ACHIEVEMENTS.length}
        </span>
      </SectionHead>
      <ul className="cs-ach-grid">
        {ACHIEVEMENTS.map((a) => {
          const at = got[a.id];
          return (
            <li key={a.id} className="cs-ach" data-got={at ? true : undefined}>
              <AchievementBadge a={a} got={!!at} />
              <span className="cs-ach-text">
                <b>{tx(a.title, locale)}</b>
                <span>{tx(a.detail, locale)}</span>
                <small>{at ? s("unlockedOn", { date: date(at) }) : s("notYet")}</small>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The same id plate as the chapter badges, with the achievement's mark printed on it in mono. */
export function AchievementBadge({ a, got }: { a: Achievement; got: boolean }) {
  const len = [...a.mark].length;
  return (
    <svg className="cs-kit-chipbadge cs-ach-badge" data-locked={got ? undefined : true} data-done={got || undefined} viewBox="0 0 56 56" width={40} height={40} aria-hidden="true" focusable="false">
      <rect className="cs-kit-badge-body" x={4.75} y={4.75} width={46.5} height={46.5} rx={6} />
      <text className="cs-kit-badge-label cs-ach-mark" data-len={len >= 4 ? "long" : len === 3 ? "mid" : undefined} x={28} y={28} textAnchor="middle" dominantBaseline="central">
        {a.mark}
      </text>
    </svg>
  );
}
