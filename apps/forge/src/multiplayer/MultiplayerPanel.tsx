import { useLabText } from "../ui/labText";
import "./multiplayer.css";
import { useEffect, useId, useRef, useState } from "react";
import type { Project } from "../model/types";
import { ForgeLiveSession } from "./session";
import { setActiveLiveSession } from "./active";
import type { AwarenessCamera } from "@signal-foundry/collab";

export interface MultiplayerPanelProps {
  project: Project;
  onProject(project: Project): void;
  selection: string[];
  circuitId: string;
  viewport?: AwarenessCamera;
  onFollow?(camera: AwarenessCamera): void;
}
/** Small, opt-in live-room surface; offline work does not depend on a collaboration server. */
export function MultiplayerPanel(props: MultiplayerPanelProps) {
  const { say } = useLabText();
  const latest = useRef(props); latest.current = props;
  const region = useRef<HTMLElement>(null), trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const [session] = useState(() => new ForgeLiveSession(project => latest.current.onProject(project)));
  const [, redraw] = useState(0);
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const [name, setName] = useState(""), [baseUrl, setBaseUrl] = useState(""), [websocketUrl, setWebsocketUrl] = useState("");
  const [inviteToken, setInviteToken] = useState(""), [link, setLink] = useState(""), [text, setText] = useState("");
  const [following, setFollowing] = useState<number | null>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    const outside = (event: PointerEvent) => { if (!region.current?.contains(event.target as Node)) setOpen(false); };
    window.addEventListener("keydown", onKey); window.addEventListener("pointerdown", outside);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", outside); };
  }, [open]);
  useEffect(() => {
    setActiveLiveSession(session);
    const unsubscribe = session.subscribe(() => redraw(value => value + 1));
    const params = new URLSearchParams(location.hash.slice(1));
    if (params.has("liveInvite")) {
      setInviteToken(params.get("liveInvite")!);
      setBaseUrl(params.get("liveServer") ?? "");
      setWebsocketUrl(params.get("liveSocket") ?? "");
      setOpen(true);
      history.replaceState(null, "", location.pathname + location.search + "#/build");
    }
    return () => { unsubscribe(); setActiveLiveSession(null); session.leave(); };
  }, [session]);
  useEffect(() => session.sync(props.project), [session, props.project]);
  useEffect(() => { session.awareness.setLocalFields({ selection: props.selection, viewport: props.viewport ?? null, circuit: props.circuitId }); }, [session, props.selection, props.viewport, props.circuitId]);
  const peers = [...session.awareness.getStates()].filter(([id]) => id !== session.awareness.clientID);
  useEffect(() => {
    if (following === null) return;
    const follow = () => {
      const peer = session.awareness.getStates().get(following), camera = peer?.viewport as AwarenessCamera | undefined;
      if (peer?.circuit === latest.current.circuitId && camera && [camera.x, camera.y, camera.zoom].every(Number.isFinite) && camera.zoom > 0) latest.current.onFollow?.(camera);
    };
    session.awareness.on("change", follow); follow();
    return () => session.awareness.off("change", follow);
  }, [session, following]);
  const action = async (run: () => Promise<void>) => { setBusy(true); setError(""); try { await run(); } catch (cause) { setError(cause instanceof Error ? cause.message : say("Could not connect. Check the server address and link.")); } finally { setBusy(false); } };
  const comments = session.document.listComments().filter(comment => comment.circuit === props.circuitId && (!props.selection.length || props.selection.includes(comment.part)));
  return <section ref={region} className="cs-live-room" aria-label={say("Live collaboration")}>
    <button ref={trigger} type="button" className="btn cs-live-room-trigger" aria-label={say("Live room")} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={panelId}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M21 20v-2a6 6 0 0 0-4-5" /></svg>
      <span>{say("Live room{n}", { n: session.connected ? ` · ${peers.length + 1}` : "" })}</span>
    </button>
    {open && <div id={panelId} className="insp-section" role="dialog" aria-label="Build together">
      <h3>{say("Build together")}</h3>
      {!session.connected ? <form onSubmit={event => { event.preventDefault(); void action(async () => {
        const http = new URL(baseUrl), socket = new URL(websocketUrl);
        if (!["http:", "https:"].includes(http.protocol) || !["ws:", "wss:"].includes(socket.protocol)) throw new Error("Use an HTTP server address and a WebSocket address.");
        await session.start({ baseUrl: http.href, websocketUrl: socket.href, name: name.trim() || "Guest", project: props.project, ...(inviteToken ? { invite: inviteToken } : {}) });
      }); }}>
        <p className="hint">{say("Use a Forge server with guest rooms enabled. Room links expire after 24 hours.")}</p>
        <label>{say("Your name")}<input required maxLength={80} value={name} onChange={event => setName(event.target.value)} autoComplete="nickname" /></label>
        <label>{say("Server address")}<input required type="url" placeholder="https://collab.example.org" value={baseUrl} onChange={event => setBaseUrl(event.target.value)} /></label>
        <label>{say("WebSocket address")}<input required type="url" placeholder="wss://collab.example.org" value={websocketUrl} onChange={event => setWebsocketUrl(event.target.value)} /></label>
        <label>{say("Invite token (optional)")}<input value={inviteToken} onChange={event => setInviteToken(event.target.value)} /></label>
        <button type="submit" className="btn" disabled={busy}>{busy ? say("Connecting…") : inviteToken ? say("Join room") : say("Start a live room")}</button>
      </form> : <>
        <p role="status">{session.status} · {session.role === "viewer" ? say("View only") : say("Can edit")}</p>
        {!session.writable && <p className="hint">You can look around and follow people. Editing is disabled.</p>}
        {session.role === "owner" && <div>
          {(["viewer", "editor"] as const).map(role => <button type="button" className="btn" disabled={busy} key={role} onClick={() => void action(async () => {
            const invite = await session.invite(role), url = new URL(location.href);
            url.hash = new URLSearchParams({ liveInvite: invite.token, liveServer: baseUrl, liveSocket: websocketUrl }).toString(); setLink(url.href);
          })}>{say(role === "viewer" ? "Create view link" : "Create edit link")}</button>)}
          {link && <label>{say("Invite link")}<input readOnly value={link} onFocus={event => event.target.select()} /><span className="hint">{say("Anyone with this link can join with the chosen permission.")}</span></label>}
        </div>}
        <p className="hint">{say("Follow someone’s schematic view. Free 3D cameras stay independent.")}</p>
        <ul>{peers.map(([id, peer]) => <li key={id}>{(peer.user as { name?: string } | undefined)?.name ?? say("Guest")} <button className="btn" type="button" onClick={() => setFollowing(following === id ? null : id)}>{following === id ? say("Stop following") : say("Follow")}</button></li>)}</ul>
        <p className="hint">{say("Undo changes only your edits, keeping other people's work.")}</p>
        <button className="btn" type="button" disabled={!session.writable || !session.document.undoManager.undoStack.length} onClick={() => session.undo()}>{say("Undo my edit")}</button>
        <button className="btn" type="button" disabled={!session.writable || !session.document.undoManager.redoStack.length} onClick={() => session.redo()}>{say("Redo my edit")}</button>
        <button className="btn" type="button" onClick={() => { session.leave(); setFollowing(null); setLink(""); }}>{say("Leave room")}</button>
        <h4>{say(props.selection.length ? "Comments on the selection" : "Comments on this circuit")}</h4>
        {comments.map(comment => <article key={comment.id}><strong>{comment.author}</strong><p>{comment.text}</p><p className="hint">{say("Part: {n}{n2}", { n: props.project.circuits[comment.circuit]?.parts.find(part => part.id === comment.part)?.label || comment.part, n2: comment.resolved ? " " + say("· Resolved") : "" })}</p>{session.writable && <button type="button" className="btn" onClick={() => session.document.resolve(comment.id)}>{comment.resolved ? say("Reopen") : say("Resolve")}</button>}</article>)}
        {session.writable && <form onSubmit={event => { event.preventDefault(); const part = props.selection[0]; if (!part || !text.trim()) return;
          session.document.comment({ id: crypto.randomUUID(), circuit: props.circuitId, part, author: name.trim() || "Guest", text: text.trim(), resolved: false, at: Date.now() }); setText("");
        }}><label>{say("Comment on selected part")}<textarea maxLength={2000} value={text} onChange={event => setText(event.target.value)} disabled={!props.selection.length} /></label><button className="btn" type="submit" disabled={!props.selection.length || !text.trim()}>{say("Pin comment")}</button></form>}
      </>}
      {error && <p role="alert">{error}</p>}
    </div>}
  </section>;
}
