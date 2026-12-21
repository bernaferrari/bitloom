import { useSyncExternalStore } from "react";
import { levelById } from "../game/levels";
import { editor, engine } from "../state/editor";
import { setUserInput } from "../state/inputInteraction";
import { useStore } from "../state/store";
import { Handheld } from "./Handheld";
import { machineText } from "./machineText";
import { sfx } from "./sound";
import "./liveHandheld.css";

export function LiveHandheld() {
  const level = levelById(useStore(editor, (s) => s.project.levelId));

  if (!level || !["wire", "not", "and", "or", "anotb", "xor"].includes(level.id)) return null;
  return <Preview level={level} />;
}
function Preview({ level }: { level: NonNullable<ReturnType<typeof levelById>> }) {
  const locale = useStore(editor, (s) => s.locale);
  const t = machineText(locale);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const wire = level.id === "wire";
  const out = engine.value(engine.netAt("io_Y", "i", "in"), 1);
  const values = level.inputs.map(({ label }) => engine.getInput("io_" + label));
  const target = level.fn!(values)[0];
  const lit = !out.u && out.v === 1;
  const flip = (key: string) => {
    const pin = "io_" + key.toUpperCase();
    const value = 1 - engine.getInput(pin);
    setUserInput(pin, value);
    sfx(value ? "on" : "off");
  };
  return (
    <aside data-live-device="" aria-label={t.device}>
      <Handheld
        previewInputs={values.length}
        powered={!wire || lit}
        onPower={wire ? () => flip("a") : undefined}
        powerLabel={t.power}
        onKey={flip}
      >
        <div data-monitor="" data-match={!out.u && target === out.v}>
          <span>{level.inputs.map(({ label }, i) => label + "=" + values[i]).join(" ")}</span>
          <strong>Y={out.u ? "?" : out.v}</strong>
          <span>
            {wire
              ? t.power + " " + (lit ? "✓" : "○")
              : (level.unlock?.glyph ?? level.id.toUpperCase()) + " → " + target}
          </span>
        </div>
      </Handheld>
      {level.id === "not" && (
        <p>
          {
            {
              en: "Build NOT to flip the bit in Pixel Run. Try A to test it here.",
              pt: "Monte NOT para inverter o bit no Pixel Run. Aperte A para testar aqui.",
              fr: "Construis NOT pour inverser le bit dans Pixel Run. Teste avec A.",
              hi: "Pixel Run में बिट बदलने के लिए NOT बनाओ। यहाँ A से जाँचो।",
              "zh-CN": "制作 NOT 来翻转 Pixel Run 中的位。按 A 测试。",
              "zh-TW": "製作 NOT 來反轉 Pixel Run 中的位元。按 A 測試。",
            }[locale]
          }
        </p>
      )}
    </aside>
  );
}
