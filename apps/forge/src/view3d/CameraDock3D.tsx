import { useEffect, useState } from "react";
import { tx, type Text } from "../i18n";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { I } from "../ui/icons";
import type { CameraAction, CameraAvailability } from "./cameraActions";
import "./cameraDock3d.css";
import { ChromeDisclosure } from "../ui/ChromeDisclosure";

const COPY = {
  camera: { en: "Camera", pt: "Câmera", fr: "Caméra", hi: "कैमरा", "zh-TW": "相機", "zh-CN": "相机" },
  fit: { en: "Fit", pt: "Enquadrar", fr: "Cadrer", hi: "फ़िट", "zh-TW": "全覽", "zh-CN": "全览" },
  circuit: { en: "Fit circuit", pt: "Enquadrar circuito", fr: "Cadrer le circuit", hi: "सर्किट फ़िट करें", "zh-TW": "顯示完整電路", "zh-CN": "显示完整电路" },
  selection: { en: "Fit selection", pt: "Enquadrar seleção", fr: "Cadrer la sélection", hi: "चयन फ़िट करें", "zh-TW": "聚焦選取項目", "zh-CN": "聚焦选中项目" },
  select: { en: "Select a part or wire to focus", pt: "Selecione uma peça ou fio", fr: "Sélectionnez un composant ou un fil", hi: "फ़ोकस के लिए भाग या तार चुनें", "zh-TW": "先選取元件或連線", "zh-CN": "先选择元件或连线" },
  in: { en: "Zoom in", pt: "Aproximar", fr: "Zoom avant", hi: "ज़ूम इन", "zh-TW": "放大", "zh-CN": "放大" },
  out: { en: "Zoom out", pt: "Afastar", fr: "Zoom arrière", hi: "ज़ूम आउट", "zh-TW": "縮小", "zh-CN": "缩小" },
  resetShort: { en: "Reset", pt: "Restaurar", fr: "Rétablir", hi: "रीसेट", "zh-TW": "重設", "zh-CN": "重置" },
  top: { en: "Top view", pt: "Vista de cima", fr: "Vue de dessus", hi: "ऊपर से दृश्य", "zh-TW": "俯視圖", "zh-CN": "俯视图" },
  topShort: { en: "Top", pt: "Cima", fr: "Dessus", hi: "ऊपर", "zh-TW": "俯視", "zh-CN": "俯视" },
  iso: { en: "Isometric view", pt: "Vista isométrica", fr: "Vue isométrique", hi: "आइसोमेट्रिक दृश्य", "zh-TW": "等角視圖", "zh-CN": "等轴视图" },
  isoShort: { en: "Iso", pt: "Iso", fr: "Iso", hi: "आइसो", "zh-TW": "等角", "zh-CN": "等轴" },
  left: { en: "Turn left", pt: "Girar à esquerda", fr: "Tourner à gauche", hi: "बाएँ घुमाएँ", "zh-TW": "向左轉", "zh-CN": "向左转" },
  right: { en: "Turn right", pt: "Girar à direita", fr: "Tourner à droite", hi: "दाएँ घुमाएँ", "zh-TW": "向右轉", "zh-CN": "向右转" },
  reset: { en: "Reset view angle", pt: "Restaurar ângulo", fr: "Rétablir l’angle de vue", hi: "दृश्य कोण रीसेट करें", "zh-TW": "重設檢視角度", "zh-CN": "重置视角" },
  gestures: { en: "Drag the floor to pan, right-drag to orbit, scroll to zoom.", pt: "Arraste o chão para mover, use o botão direito para orbitar e role para ampliar.", fr: "Glissez le sol pour déplacer, glissez avec le bouton droit pour tourner, défilez pour zoomer.", hi: "पैन के लिए फ़र्श खींचें, घूमने के लिए दायाँ बटन खींचें, ज़ूम के लिए स्क्रॉल करें।", "zh-TW": "拖曳地板可平移，按住右鍵拖曳可旋轉，捲動可縮放。", "zh-CN": "拖动地板可平移，按住右键拖动可旋转，滚动可缩放。" },
  touchGestures: { en: "Drag the floor to pan. Use two fingers to rotate or pinch to zoom.", pt: "Arraste o chão para mover. Use dois dedos para girar ou pinçar para ampliar.", fr: "Glissez le sol pour déplacer. Tournez avec deux doigts ou pincez pour zoomer.", hi: "पैन के लिए फ़र्श खींचें। दो उँगलियों से घुमाएँ या पिंच करके ज़ूम करें।", "zh-TW": "拖曳地板可平移。雙指旋轉或捏合縮放。", "zh-CN": "拖动地板可平移。双指旋转或捏合缩放。" },
  boardGestures: { en: "Drag to orbit, right-drag to pan, scroll to zoom.", pt: "Arraste para orbitar, use o botão direito para mover e role para ampliar.", fr: "Glissez pour tourner, glissez avec le bouton droit pour déplacer, défilez pour zoomer.", hi: "घूमने के लिए खींचें, पैन के लिए दायाँ बटन खींचें, ज़ूम के लिए स्क्रॉल करें।", "zh-TW": "拖曳可旋轉，按住右鍵拖曳可平移，捲動可縮放。", "zh-CN": "拖动可旋转，按住右键拖动可平移，滚动可缩放。" },
  boardTouchGestures: { en: "Drag to orbit. Use two fingers to pan or pinch to zoom.", pt: "Arraste para orbitar. Use dois dedos para mover ou pinçar para ampliar.", fr: "Glissez pour tourner. Déplacez avec deux doigts ou pincez pour zoomer.", hi: "घूमने के लिए खींचें। दो उँगलियों से पैन करें या पिंच करके ज़ूम करें।", "zh-TW": "拖曳可旋轉。雙指平移或捏合縮放。", "zh-CN": "拖动可旋转。双指平移或捏合缩放。" },
} satisfies Record<string, Text>;

export function useTouchCamera() {
  const [touch, setTouch] = useState(() => typeof navigator !== "undefined" && navigator.maxTouchPoints > 0);
  useEffect(() => {
    const media = matchMedia("(pointer: coarse)");
    const update = () => setTouch(media.matches || navigator.maxTouchPoints > 0);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return touch;
}

/** Turning is done in steps, so its menu stays open between clicks. */
const stayOpen = () => {};

export function CameraDock3D({ availability, onAction, mode = "3d" }: { availability: CameraAvailability; onAction: (action: CameraAction) => void; mode?: "iso" | "3d" | "pcb" }) {
  const locale = useStore(editor, (s) => s.locale);
  const touch = useTouchCamera();
  const mod = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
  const label = (key: keyof typeof COPY) => tx(COPY[key], locale);
  const button = (action: CameraAction, name: string, enabled: boolean, icon: React.ReactNode, shortcut?: string, visible = name, hint = name, close?: () => void) => (
    <button type="button" className={close ? "cs-chrome-option" : "cs-camera-action"} aria-label={name} disabled={!availability.ready || !enabled}
      data-tip={`${hint}${shortcut && !touch ? ` · ${shortcut}` : ""}`} title={hint}
      onClick={() => { onAction(action); close?.(); }}>
      {icon}{visible && <span>{visible}</span>}
    </button>
  );
  return (
    <div className="cs-camera-dock" role="group" aria-label={label("camera")}>
      {button("fit", label("circuit"), availability.content, <I.fit size={17} aria-hidden />, "Shift+1", label("fit"))}
      {mode !== "pcb" && <>
        {button("reset", label("reset"), availability.content, <I.reset size={17} aria-hidden />, undefined, label("resetShort"))}
        {button("top", label("top"), availability.content, <I.grid size={17} aria-hidden />, undefined, label("topShort"))}
        {button("iso", label("iso"), availability.content, <I.iso size={17} aria-hidden />, undefined, label("isoShort"))}
      </>}
      <ChromeDisclosure label={label("camera")} triggerClassName="cs-camera-trigger" trigger={<span>{label("camera")}</span>}>
        {(close) => <>
          {button("selection", label("selection"), availability.selection, <I.select size={17} aria-hidden />, "Shift+2", undefined, availability.selection ? label("selection") : label("select"), close)}
          {mode !== "pcb" && <>
            {button("left", label("left"), availability.content, <I.undo size={17} aria-hidden />, undefined, undefined, undefined, stayOpen)}
            {button("right", label("right"), availability.content, <I.redo size={17} aria-hidden />, undefined, undefined, undefined, stayOpen)}
          </>}
          {button("out", label("out"), availability.zoomOut, <I.minus size={17} aria-hidden />, `${mod}−`, undefined, undefined, close)}
          {button("in", label("in"), availability.zoomIn, <I.plus size={17} aria-hidden />, `${mod}+`, undefined, undefined, close)}
          {mode === "pcb" && button("reset", label("reset"), availability.content, <I.reset size={17} aria-hidden />, undefined, undefined, undefined, close)}
          <p className="cs-camera-gestures">{label(mode === "pcb" ? touch ? "boardTouchGestures" : "boardGestures" : touch ? "touchGestures" : "gestures")}</p>
        </>}
      </ChromeDisclosure>
    </div>
  );
}
