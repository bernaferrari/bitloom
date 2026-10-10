/*
 * Dialog to publish one of the player's chips (with any chips nested inside it) to the gallery.
 */
import { useEffect, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { T, useTx } from "../../course/kit";
import type { Project } from "../../model/types";
import { publishBlueprint } from "../../net/api";
import {
  MAX_BLUEPRINT_BYTES,
  MAX_BLUEPRINT_PARTS,
  checkBundle,
  collectChip,
} from "../../net/blueprint";
import { NameField, S, failureText } from "./common";

const SB = {
  title: T("Share a blueprint", "Compartilhar blueprint", "Partager un plan", "ब्लूप्रिंट शेयर करो", "分享藍圖", "分享蓝图"),
  chip: T("Chip", "Chip", "Puce", "चिप", "晶片", "芯片"),
  name: T("Title", "Título", "Titre", "शीर्षक", "標題", "标题"),
  desc: T("Description (optional)", "Descrição (opcional)", "Description (facultatif)", "विवरण (वैकल्पिक)", "說明（選填）", "说明（选填）"),
  descPh: T(
    "What does it do? Any trick worth knowing?",
    "O que ele faz? Algum truque?",
    "Que fait-elle ? Une astuce à connaître ?",
    "यह क्या करता है? कोई काम की ट्रिक?",
    "它能做什麼？有什麼值得知道的小技巧嗎？",
    "它能做什么？有什么值得知道的小技巧吗？",
  ),
  publish: T("Publish", "Publicar", "Publier", "पब्लिश करो", "發布", "发布"),
  publishing: T("Publishing…", "Publicando…", "Publication…", "पब्लिश हो रहा है…", "發布中…", "发布中…"),
  cancel: T("Cancel", "Cancelar", "Annuler", "रद्द करो", "取消", "取消"),
  done: T(
    "Published! Other players can now find it in the gallery.",
    "Publicado! Outros jogadores já podem encontrá-lo na galeria.",
    "Publié ! Les autres joueurs peuvent le trouver dans la galerie.",
    "पब्लिश हो गया! अब बाकी खिलाड़ी इसे गैलरी में ढूँढ सकते हैं।",
    "發布成功！其他玩家現在可以在藝廊裡找到它了。",
    "发布成功！其他玩家现在可以在蓝图广场里找到它了。",
  ),
  noChips: T(
    "You have no chips yet. Turn a selection into a chip first.",
    "Você ainda não tem chips. Transforme uma seleção em chip primeiro.",
    "Tu n'as pas encore de puce. Transforme d'abord une sélection en puce.",
    "अभी तुम्हारे पास कोई चिप नहीं है। पहले किसी सिलेक्शन को चिप बनाओ।",
    "你還沒有任何晶片。先把選取的部分做成晶片吧。",
    "你还没有任何芯片。先把选中的部分做成芯片吧。",
  ),
  tooMany: T(
    `Too big to share: at most ${MAX_BLUEPRINT_PARTS} parts in total.`,
    `Grande demais: no máximo ${MAX_BLUEPRINT_PARTS} peças no total.`,
    `Trop gros : ${MAX_BLUEPRINT_PARTS} pièces au maximum.`,
    `शेयर करने के लिए बहुत बड़ा है: कुल ज़्यादा से ज़्यादा ${MAX_BLUEPRINT_PARTS} पुर्ज़े।`,
    `太大了，無法分享：總共最多 ${MAX_BLUEPRINT_PARTS} 個零件。`,
    `太大了，无法分享：总共最多 ${MAX_BLUEPRINT_PARTS} 个元件。`,
  ),
  tooLarge: T(
    `Too big to share (over ${MAX_BLUEPRINT_BYTES / 1000} KB).`,
    `Grande demais (mais de ${MAX_BLUEPRINT_BYTES / 1000} KB).`,
    `Trop gros (plus de ${MAX_BLUEPRINT_BYTES / 1000} Ko).`,
    `शेयर करने के लिए बहुत बड़ा है (${MAX_BLUEPRINT_BYTES / 1000} KB से ज़्यादा)।`,
    `太大了，無法分享（超過 ${MAX_BLUEPRINT_BYTES / 1000} KB）。`,
    `太大了，无法分享（超过 ${MAX_BLUEPRINT_BYTES / 1000} KB）。`,
  ),
  missing: T(
    "A chip used inside this one is missing from your project.",
    "Um chip usado dentro deste está faltando no projeto.",
    "Une puce utilisée à l'intérieur manque dans ton projet.",
    "इसके अंदर इस्तेमाल हुई एक चिप तुम्हारे प्रोजेक्ट में नहीं है।",
    "這個晶片內部用到的某個晶片不在你的專案裡。",
    "这个芯片内部用到的某个芯片不在你的项目里。",
  ),
  public: T(
    "Blueprints are public. Your display name is shown as the author.",
    "Blueprints são públicos. Seu nome aparece como autor.",
    "Les plans sont publics. Ton nom est affiché comme auteur.",
    "ब्लूप्रिंट सबके लिए पब्लिक होते हैं। लेखक के तौर पर तुम्हारा नाम दिखेगा।",
    "藍圖是公開的，作者欄會顯示你的名稱。",
    "蓝图是公开的，作者栏会显示你的名字。",
  ),
  parts: T("parts", "peças", "pièces", "पुर्ज़े", "個零件", "个元件"),
  nested: T("nested chips", "chips internos", "puces imbriquées", "अंदर की चिप्स", "個內嵌晶片", "个内嵌芯片"),
};

export interface ShareBlueprintProps {
  /** The project holding the chip (usually the workshop project). */
  project: Pick<Project, "circuits">;
  /** Chip to preselect. When omitted the player picks from all `isChip` circuits. */
  chipId?: string;
  /** Tag the blueprint with a hub order (so it shows under that order in the gallery). */
  order?: string;
  onClose: () => void;
  onPublished?: (id: string) => void;
}

export function ShareBlueprint({
  project,
  chipId,
  order,
  onClose,
  onPublished,
}: ShareBlueprintProps) {
  const t = useTx();
  const chips = useMemo(() => Object.values(project.circuits).filter((c) => c.isChip), [project]);
  const [selected, setSelected] = useState(chipId ?? chips[0]?.id ?? "");
  const chip = project.circuits[selected];
  const [title, setTitle] = useState(chip?.name ?? "");
  const [description, setDescription] = useState("");
  const [phase, setPhase] = useState<"edit" | "busy" | "done">("edit");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const bundle = useMemo(
    () => (selected ? collectChip(project, selected) : null),
    [project, selected],
  );
  const check = useMemo(() => (bundle ? checkBundle(bundle) : null), [bundle]);
  const problem = !check
    ? null
    : check.missing.length
      ? SB.missing
      : check.tooManyParts
        ? SB.tooMany
        : check.tooLarge
          ? SB.tooLarge
          : null;
  const canPublish = phase === "edit" && !!bundle && !problem && title.trim().length > 0;

  const publish = async () => {
    if (!bundle || !canPublish) return;
    setPhase("busy");
    setError(null);
    const r = await publishBlueprint({
      title: title.trim(),
      ...(description.trim() ? { description: description.trim() } : {}),
      circuits: bundle.circuits,
      root: bundle.root,
      ...(order ? { order } : {}),
    });
    if (r.ok) {
      setPhase("done");
      onPublished?.(r.data.id);
    } else {
      setPhase("edit");
      setError(t(failureText(r)));
    }
  };

  const stop = (e: ReactKeyboardEvent) => e.key !== "Escape" && e.stopPropagation();

  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="dialog soc-share"
        role="dialog"
        aria-modal="true"
        aria-labelledby="soc-share-title"
        onKeyDown={stop}
      >
        <h3 id="soc-share-title">{t(SB.title)}</h3>
        {chips.length === 0 ? (
          <p className="w-note">{t(SB.noChips)}</p>
        ) : phase === "done" ? (
          <p className="good">✓ {t(SB.done)}</p>
        ) : (
          <>
            {chips.length > 1 && (
              <label className="soc-field">
                <span className="w-note">{t(SB.chip)}</span>
                <select
                  className="field"
                  value={selected}
                  onChange={(e) => {
                    const prevName = chip?.name ?? "";
                    setSelected(e.target.value);
                    if (!title || title === prevName)
                      setTitle(project.circuits[e.target.value]?.name ?? "");
                  }}
                >
                  {chips.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.glyph ? `${c.glyph} · ` : ""}
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="soc-field">
              <span className="w-note">{t(SB.name)}</span>
              <input
                className="field"
                value={title}
                maxLength={60}
                autoFocus
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="soc-field">
              <span className="w-note">{t(SB.desc)}</span>
              <textarea
                className="field soc-textarea"
                value={description}
                maxLength={400}
                placeholder={t(SB.descPh)}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
            {check && (
              <div className="soc-stats">
                <span>
                  <b>{check.parts}</b> {t(SB.parts)}
                </span>
                {check.circuits > 1 && (
                  <span>
                    <b>{check.circuits - 1}</b> {t(SB.nested)}
                  </span>
                )}
              </div>
            )}
            {problem && <p className="w-note bad-text">{t(problem)}</p>}
            <NameField />
            <p className="w-note">{t(SB.public)}</p>
            {error && (
              <p className="w-note bad-text" role="alert">
                {error}
              </p>
            )}
          </>
        )}
        <div className="w-row actions">
          <button className="btn ghost" onClick={onClose}>
            {t(phase === "done" ? S.close : SB.cancel)}
          </button>
          {phase !== "done" && chips.length > 0 && (
            <button className="btn primary" disabled={!canPublish} onClick={() => void publish()}>
              {t(phase === "busy" ? SB.publishing : SB.publish)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
