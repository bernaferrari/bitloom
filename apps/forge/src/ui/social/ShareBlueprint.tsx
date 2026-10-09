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
  title: T("Share a blueprint", "Compartilhar blueprint", "Partager un plan"),
  chip: T("Chip", "Chip", "Puce"),
  name: T("Title", "Título", "Titre"),
  desc: T("Description (optional)", "Descrição (opcional)", "Description (facultatif)"),
  descPh: T(
    "What does it do? Any trick worth knowing?",
    "O que ele faz? Algum truque?",
    "Que fait-elle ? Une astuce à connaître ?",
  ),
  publish: T("Publish", "Publicar", "Publier"),
  publishing: T("Publishing…", "Publicando…", "Publication…"),
  cancel: T("Cancel", "Cancelar", "Annuler"),
  done: T(
    "Published! Other players can now find it in the gallery.",
    "Publicado! Outros jogadores já podem encontrá-lo na galeria.",
    "Publié ! Les autres joueurs peuvent le trouver dans la galerie.",
  ),
  noChips: T(
    "You have no chips yet. Turn a selection into a chip first.",
    "Você ainda não tem chips. Transforme uma seleção em chip primeiro.",
    "Tu n'as pas encore de puce. Transforme d'abord une sélection en puce.",
  ),
  tooMany: T(
    `Too big to share: at most ${MAX_BLUEPRINT_PARTS} parts in total.`,
    `Grande demais: no máximo ${MAX_BLUEPRINT_PARTS} peças no total.`,
    `Trop gros : ${MAX_BLUEPRINT_PARTS} pièces au maximum.`,
  ),
  tooLarge: T(
    `Too big to share (over ${MAX_BLUEPRINT_BYTES / 1000} KB).`,
    `Grande demais (mais de ${MAX_BLUEPRINT_BYTES / 1000} KB).`,
    `Trop gros (plus de ${MAX_BLUEPRINT_BYTES / 1000} Ko).`,
  ),
  missing: T(
    "A chip used inside this one is missing from your project.",
    "Um chip usado dentro deste está faltando no projeto.",
    "Une puce utilisée à l'intérieur manque dans ton projet.",
  ),
  public: T(
    "Blueprints are public. Your display name is shown as the author.",
    "Blueprints são públicos. Seu nome aparece como autor.",
    "Les plans sont publics. Ton nom est affiché comme auteur.",
  ),
  parts: T("parts", "peças", "pièces"),
  nested: T("nested chips", "chips internos", "puces imbriquées"),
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
