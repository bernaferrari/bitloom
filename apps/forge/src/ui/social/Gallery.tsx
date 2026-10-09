/*
 * Community blueprint gallery: browse (new / top, per order, mine), like, import, delete your own.
 * Import fetches the full blueprint, re-keys its circuit ids (no collisions with your chips) and
 * hands the circuits to `onImport` — the integrator merges them into the workshop.
 */
import { useState } from "react";
import { T, useTx } from "../../course/kit";
import type { Circuit } from "../../model/types";
import {
  deleteBlueprint,
  getBlueprint,
  likeBlueprint,
  listBlueprints,
  type BlueprintList,
  type BlueprintSummary,
} from "../../net/api";
import { rekeyBundle } from "../../net/blueprint";
import { OfflineNote, S, failureText, useApi, useTimeAgo } from "./common";

const G = {
  title: T("Blueprint gallery", "Galeria de blueprints", "Galerie de plans"),
  newest: T("New", "Novos", "Récents"),
  top: T("Top", "Melhores", "Populaires"),
  all: T("All orders", "Todos os pedidos", "Toutes les commandes"),
  mine: T("Mine", "Meus", "Les miens"),
  import: T("Import", "Importar", "Importer"),
  importing: T("Importing…", "Importando…", "Import…"),
  imported: T("Added to your chips", "Adicionado aos seus chips", "Ajouté à tes puces"),
  like: T("Like", "Curtir", "J'aime"),
  unlike: T("Unlike", "Descurtir", "Je n'aime plus"),
  remove: T("Delete", "Excluir", "Supprimer"),
  confirmRemove: T(
    "Delete this blueprint from the gallery?",
    "Excluir este blueprint da galeria?",
    "Supprimer ce plan de la galerie ?",
  ),
  empty: T(
    "No blueprints here yet. Share one of your chips!",
    "Nenhum blueprint aqui ainda. Compartilhe um dos seus chips!",
    "Aucun plan ici pour l'instant. Partage une de tes puces !",
  ),
  more: T("Load more", "Carregar mais", "Charger plus"),
  parts: T("parts", "peças", "pièces"),
  wires: T("wires", "fios", "fils"),
  chips: T("chips", "chips", "puces"),
  by: T("by", "por", "par"),
};

const PAGE = 24;

export interface ImportedBlueprint {
  /** Gallery id (for attribution / "imported from"). */
  id: string;
  title: string;
  author: string;
  order: string | null;
  /** Fresh id of the top-level chip inside `circuits`. */
  root: string;
  /** All circuits (root + nested chips), re-keyed with fresh ids and `isChip: true`. Merge into `Project.circuits`. */
  circuits: Record<string, Circuit>;
}

export interface GalleryProps {
  /** Show only blueprints for this order initially (the player can switch to "All"). */
  order?: string;
  /** Receives the circuits of an imported blueprint. May be async; the button shows progress. */
  onImport: (bp: ImportedBlueprint) => void | Promise<void>;
  onClose?: () => void;
}

type Sort = "new" | "top";

export function Gallery({ order, onImport, onClose }: GalleryProps) {
  const t = useTx();
  const ago = useTimeAgo();
  const [sort, setSort] = useState<Sort>("new");
  const [scope, setScope] = useState<"order" | "all" | "mine">(order ? "order" : "all");
  const [loadingMore, setLoadingMore] = useState(false);
  const [busy, setBusy] = useState<Record<string, "import" | "done" | undefined>>({});
  const [error, setError] = useState<string | null>(null);

  const query = {
    sort,
    limit: PAGE,
    ...(scope === "order" && order ? { order } : {}),
    ...(scope === "mine" ? { mine: true } : {}),
  };
  const [state, reload, mutate] = useApi<BlueprintList>(
    (signal) => listBlueprints(query, signal),
    [sort, scope, order],
  );

  const loadMore = async (offset: number) => {
    setLoadingMore(true);
    const r = await listBlueprints({ ...query, offset });
    setLoadingMore(false);
    if (!r.ok) return setError(t(failureText(r)));
    mutate((d) => {
      const seen = new Set(d.items.map((i) => i.id));
      return {
        ...r.data,
        offset: 0,
        items: [...d.items, ...r.data.items.filter((i) => !seen.has(i.id))],
      };
    });
  };

  const patchItem = (id: string, p: Partial<BlueprintSummary>) =>
    mutate((d) => ({ ...d, items: d.items.map((i) => (i.id === id ? { ...i, ...p } : i)) }));

  const toggleLike = async (bp: BlueprintSummary) => {
    const like = !bp.liked;
    patchItem(bp.id, { liked: like, likes: bp.likes + (like ? 1 : -1) }); // optimistic
    const r = await likeBlueprint(bp.id, like);
    if (r.ok) patchItem(bp.id, { liked: r.data.liked, likes: r.data.likes });
    else {
      patchItem(bp.id, { liked: bp.liked, likes: bp.likes });
      setError(t(failureText(r)));
    }
  };

  const doImport = async (bp: BlueprintSummary) => {
    setError(null);
    setBusy((b) => ({ ...b, [bp.id]: "import" }));
    const r = await getBlueprint(bp.id);
    if (!r.ok) {
      setBusy((b) => ({ ...b, [bp.id]: undefined }));
      setError(t(failureText(r)));
      return;
    }
    const bundle = rekeyBundle({ root: r.data.root, circuits: r.data.circuits });
    try {
      await onImport({
        id: r.data.id,
        title: r.data.title,
        author: r.data.author,
        order: r.data.order,
        ...bundle,
      });
      setBusy((b) => ({ ...b, [bp.id]: "done" }));
    } catch (e) {
      setBusy((b) => ({ ...b, [bp.id]: undefined }));
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const remove = async (bp: BlueprintSummary) => {
    if (!window.confirm(t(G.confirmRemove))) return;
    const r = await deleteBlueprint(bp.id);
    if (r.ok)
      mutate((d) => ({ ...d, total: d.total - 1, items: d.items.filter((i) => i.id !== bp.id) }));
    else setError(t(failureText(r)));
  };

  const data = state.status === "done" ? state.data : null;

  return (
    <section className="soc-gallery" aria-label={t(G.title)}>
      <header className="soc-head">
        <h3>{t(G.title)}</h3>
        {onClose && (
          <button className="btn ghost sm" onClick={onClose}>
            {t(S.close)}
          </button>
        )}
      </header>

      <div className="w-row">
        <div className="seg">
          {(
            [
              ["new", G.newest],
              ["top", G.top],
            ] as const
          ).map(([k, label]) => (
            <button key={k} className={sort === k ? "on" : ""} onClick={() => setSort(k)}>
              {t(label)}
            </button>
          ))}
        </div>
        <div className="seg">
          {order && (
            <button className={scope === "order" ? "on" : ""} onClick={() => setScope("order")}>
              {order}
            </button>
          )}
          <button className={scope === "all" ? "on" : ""} onClick={() => setScope("all")}>
            {t(G.all)}
          </button>
          <button className={scope === "mine" ? "on" : ""} onClick={() => setScope("mine")}>
            {t(G.mine)}
          </button>
        </div>
      </div>

      {error && (
        <p className="w-note bad-text" role="alert">
          {error}
        </p>
      )}
      {state.status === "failed" && <OfflineNote failure={state.failure} onRetry={reload} />}
      {state.status === "loading" && <div className="soc-skeleton">{t(S.loading)}</div>}
      {data && data.items.length === 0 && <p className="w-note">{t(G.empty)}</p>}

      {data && data.items.length > 0 && (
        <ul className="soc-cards">
          {data.items.map((bp) => (
            <li key={bp.id} className="soc-card">
              <div className="soc-card-top">
                <b className="soc-card-title">{bp.title}</b>
                {bp.order && <span className="pill">{bp.order}</span>}
              </div>
              <div className="w-note">
                {t(G.by)} {bp.author || t(S.anonymous)} · {ago(bp.createdAt)}
              </div>
              {bp.description && <p className="soc-desc">{bp.description}</p>}
              <div className="soc-stats">
                <span>
                  <b>{bp.stats.parts}</b> {t(G.parts)}
                </span>
                <span>
                  <b>{bp.stats.wires}</b> {t(G.wires)}
                </span>
                {bp.stats.circuits > 1 && (
                  <span>
                    <b>{bp.stats.circuits}</b> {t(G.chips)}
                  </span>
                )}
              </div>
              <div className="soc-card-actions">
                <button
                  className={`btn sm soc-like${bp.liked ? " on" : ""}`}
                  aria-pressed={bp.liked}
                  title={t(bp.liked ? G.unlike : G.like)}
                  onClick={() => void toggleLike(bp)}
                >
                  <span aria-hidden>{bp.liked ? "♥" : "♡"}</span> {bp.likes}
                </button>
                {bp.mine && (
                  <button className="btn sm ghost danger" onClick={() => void remove(bp)}>
                    {t(G.remove)}
                  </button>
                )}
                <span className="soc-grow" />
                <button
                  className={`btn sm ${busy[bp.id] === "done" ? "go" : "primary"}`}
                  disabled={busy[bp.id] === "import"}
                  onClick={() => void doImport(bp)}
                >
                  {busy[bp.id] === "import"
                    ? t(G.importing)
                    : busy[bp.id] === "done"
                      ? `✓ ${t(G.imported)}`
                      : t(G.import)}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {data && data.items.length < data.total && (
        <button
          className="btn ghost"
          disabled={loadingMore}
          onClick={() => void loadMore(data.items.length)}
        >
          {t(G.more)}
        </button>
      )}
    </section>
  );
}
