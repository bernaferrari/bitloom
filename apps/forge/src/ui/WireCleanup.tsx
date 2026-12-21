import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { cleanWireRoutes } from "../state/wireCleanup";
import type { Locale } from "../i18n";
const locales: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
const titles = ["Clean up wire paths", "Organizar caminhos dos fios", "Ranger les chemins des fils", "तारों के रास्ते व्यवस्थित करें", "整理導線路徑", "整理导线路径"];
const hints = ["Restore automatic routing. Connections stay the same. Undo restores your bends.", "Restaura as rotas automáticas. Mantém as conexões. Desfazer restaura suas curvas.", "Rétablit les trajets automatiques. Les connexions restent identiques. Annuler restaure tes coudes.", "स्वचालित रास्ते बहाल करें। कनेक्शन वही रहते हैं। पूर्ववत से आपके मोड़ वापस आते हैं।", "恢復自動佈線，保留連接。復原可還原手動轉折。", "恢复自动布线，保留连接。撤销可还原手动转折。"];
export function WireCleanup({ ids }: { ids?: readonly string[] }) {
  const project = useStore(editor, s => s.project), active = useStore(editor, s => s.active), locale = useStore(editor, s => s.locale);
  const wires = project.circuits[active]?.wires.filter(wire => wire.via && (!ids || ids.includes(wire.id))) ?? [];
  if (!wires.length) return null;
  const language = Math.max(0, locales.indexOf(locale));
  return <div className="insp-section">
    <button type="button" className="btn" onClick={() => cleanWireRoutes(wires.map(wire => wire.id))}>{titles[language]}</button>
    <p className="hint">{hints[language]}</p>
  </div>;
}
