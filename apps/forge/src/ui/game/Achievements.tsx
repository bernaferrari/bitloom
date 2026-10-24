import { useEffect, useState } from "react";
import { tx, type Locale } from "../../i18n";
import { ACHIEVEMENTS, achievementBus, progressAchievements, readAchievements, unlockAchievements, type Achievement } from "../../game/achievements";
import { isAssisted } from "../../game/help";
import { getProgress } from "../../state/storage";
import { useStore } from "../../state/store";
import { Glyph, SectionHead } from "../screenKit";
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
      <SectionHead id="pr-achievements" glyph={<Glyph kind="chip" lit={count > 0} />} title={s("achievements")} sub={s("achievementsSub")}>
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

/** The same chip package as the chapter badges, with the achievement's mark printed on it. */
export function AchievementBadge({ a, got }: { a: Achievement; got: boolean }) {
  const ys = [16, 24, 32, 40];
  const pins = [...ys.map((y) => ({ x: 4, y })), ...ys.map((y) => ({ x: 44, y }))];
  const len = [...a.mark].length;
  return (
    <svg className="cs-kit-chipbadge cs-ach-badge" data-locked={got ? undefined : true} viewBox="0 0 56 56" width={48} height={48} aria-hidden="true" focusable="false">
      {pins.map((p, i) => (
        <rect key={i} className="cs-kit-badge-pin" data-lit={got || undefined} x={p.x} y={p.y - 1.5} width={8} height={3} rx={1} />
      ))}
      <rect className="cs-kit-badge-body" x={12} y={7} width={32} height={42} rx={4} />
      <path className="cs-kit-badge-notch" d="M23.5 7a4.5 4.5 0 0 0 9 0" />
      <circle className="cs-kit-badge-dot" cx={17} cy={13} r={1.6} />
      <text className="cs-kit-badge-label cs-ach-mark" data-len={len >= 4 ? "long" : len === 3 ? "mid" : undefined} x={28} y={30} textAnchor="middle" dominantBaseline="central">
        {a.mark}
      </text>
    </svg>
  );
}
