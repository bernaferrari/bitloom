import { useEffect, useState } from "react";
import { tx, type Text } from "../i18n";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { I } from "../ui/icons";
import type { CameraAction, CameraAvailability } from "./cameraActions";
import "./cameraDock3d.css";

const COPY = {
  camera: { en: "Camera", pt: "Câmera", fr: "Caméra", hi: "कैमरा", "zh-TW": "相機", "zh-CN": "相机" },
  fit: { en: "Fit", pt: "Enquadrar", fr: "Cadrer", hi: "फ़िट", "zh-TW": "全覽", "zh-CN": "全览" },
  circuit: { en: "Fit circuit", pt: "Enquadrar circuito", fr: "Cadrer le circuit", hi: "सर्किट फ़िट करें", "zh-TW": "顯示完整電路", "zh-CN": "显示完整电路" },
  selection: { en: "Fit selection", pt: "Enquadrar seleção", fr: "Cadrer la sélection", hi: "चयन फ़िट करें", "zh-TW": "聚焦選取項目", "zh-CN": "聚焦选中项目" },
  select: { en: "Select a part or wire to focus", pt: "Selecione uma peça ou fio", fr: "Sélectionnez un composant ou un fil", hi: "फ़ोकस के लिए भाग या तार चुनें", "zh-TW": "先選取元件或連線", "zh-CN": "先选择元件或连线" },
  in: { en: "Zoom in", pt: "Aproximar", fr: "Zoom avant", hi: "ज़ूम इन", "zh-TW": "放大", "zh-CN": "放大" },
  out: { en: "Zoom out", pt: "Afastar", fr: "Zoom arrière", hi: "ज़ूम आउट", "zh-TW": "縮小", "zh-CN": "缩小" },
  reset: { en: "Reset view angle", pt: "Restaurar ângulo", fr: "Rétablir l’angle de vue", hi: "दृश्य कोण रीसेट करें", "zh-TW": "重設檢視角度", "zh-CN": "重置视角" },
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

export function CameraDock3D({ availability, onAction }: { availability: CameraAvailability; onAction: (action: CameraAction) => void }) {
  const locale = useStore(editor, (s) => s.locale);
  const touch = useTouchCamera();
  const mod = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
  const label = (key: keyof typeof COPY) => tx(COPY[key], locale);
  const button = (action: CameraAction, name: string, enabled: boolean, icon: React.ReactNode, shortcut?: string, visible?: string, hint = name) => (
    <button type="button" className="cs-camera-action" aria-label={name} disabled={!availability.ready || !enabled}
      data-tip={`${hint}${shortcut && !touch ? ` · ${shortcut}` : ""}`} title={hint}
      onClick={() => onAction(action)}>
      {icon}{visible && <span>{visible}</span>}
    </button>
  );
  return (
    <div className="cs-camera-dock" role="group" aria-label={label("camera")}>
      {button("fit", label("circuit"), availability.content, <I.fit size={17} aria-hidden />, "Shift+1", label("fit"))}
      {button("selection", label("selection"), availability.selection, <I.select size={17} aria-hidden />, "Shift+2", undefined, availability.selection ? label("selection") : label("select"))}
      <span className="cs-camera-divider" aria-hidden />
      {button("out", label("out"), availability.zoomOut, <I.minus size={17} aria-hidden />, `${mod}−`)}
      {button("in", label("in"), availability.zoomIn, <I.plus size={17} aria-hidden />, `${mod}+`)}
      <span className="cs-camera-divider" aria-hidden />
      {button("reset", label("reset"), availability.content, <I.reset size={17} aria-hidden />)}
    </div>
  );
}
