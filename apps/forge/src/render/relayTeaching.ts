import { tx, type Locale, type Text } from "../i18n";
export type RelayKind = "and" | "or" | "not";
export const relayGateSupported = (kind: string, bits: number): kind is RelayKind => bits === 1 && ["and", "or", "not"].includes(kind);
const title: Text = { en: "Relay mechanism", pt: "Mecanismo de relé", fr: "Mécanisme à relais", hi: "रिले तंत्र", "zh-TW": "繼電器機構", "zh-CN": "继电器机构" };
const ideal: Text = {
  en: "Coils pull the armature; springs return it. Motion is slowed to show the mechanism; logic values update immediately. This is a relay teaching model. Modern chips use transistors, without moving contacts.",
  pt: "As bobinas atraem a armadura; as molas a retornam. O movimento é lento para mostrar o mecanismo; os valores lógicos mudam imediatamente. Este é um modelo didático de relés. Chips modernos usam transistores, sem contatos móveis.",
  fr: "Les bobines attirent l’armature ; les ressorts la ramènent. Le mouvement est ralenti pour montrer le mécanisme ; les valeurs logiques changent immédiatement. Ce modèle pédagogique utilise des relais. Les puces modernes utilisent des transistors sans contacts mobiles.",
  hi: "कॉइल आर्मेचर खींचती हैं; स्प्रिंग उसे वापस लाती हैं। तंत्र समझाने के लिए गति धीमी है; लॉजिक मान तुरंत बदलते हैं। यह रिले का शिक्षण मॉडल है। आधुनिक चिप में बिना चल संपर्क वाले ट्रांजिस्टर होते हैं।",
  "zh-TW": "線圈吸引銜鐵，彈簧使其復位。動作放慢以展示機構；邏輯值立即更新。這是繼電器教學模型。現代晶片使用電晶體，沒有移動接點。",
  "zh-CN": "线圈吸引衔铁，弹簧使其复位。动作放慢以展示机构；逻辑值立即更新。这是继电器教学模型。现代芯片使用晶体管，没有移动触点。",
};
const descriptions: Record<RelayKind, Text> = {
  and: { en: "Input coils close contacts in series. Every contact must close to power the output from +5 V.", pt: "As bobinas de entrada fecham contatos em série. Todos os contatos devem fechar para alimentar a saída com +5 V.", fr: "Les bobines d’entrée ferment des contacts en série. Tous doivent se fermer pour alimenter la sortie en +5 V.", hi: "इनपुट कॉइल श्रेणीक्रम में संपर्क बंद करती हैं। आउटपुट को +5 V देने के लिए हर संपर्क का बंद होना ज़रूरी है।", "zh-TW": "輸入線圈控制串聯接點。所有接點都閉合時，+5 V 才能供電給輸出。", "zh-CN": "输入线圈控制串联触点。所有触点都闭合时，+5 V 才能为输出供电。" },
  or: { en: "The input coils control parallel contacts. Either closed contact can power the output from +5 V.", pt: "As bobinas de entrada controlam contatos em paralelo. Qualquer contato fechado pode alimentar a saída com +5 V.", fr: "Les bobines d’entrée contrôlent des contacts en parallèle. Un seul contact fermé suffit à alimenter la sortie en +5 V.", hi: "इनपुट कॉइल समानांतर संपर्क नियंत्रित करती हैं। कोई भी बंद संपर्क आउटपुट को +5 V दे सकता है।", "zh-TW": "輸入線圈控制並聯接點。任一接點閉合，+5 V 就能供電給輸出。", "zh-CN": "输入线圈控制并联触点。任一触点闭合，+5 V 就能为输出供电。" },
  not: { en: "The contact is normally closed. A high input energizes the coil and opens it; the resistor pulls the output to 0 V.", pt: "O contato é normalmente fechado. Uma entrada alta energiza a bobina e o abre; o resistor leva a saída a 0 V.", fr: "Le contact est normalement fermé. Une entrée haute active la bobine et l’ouvre ; la résistance ramène la sortie à 0 V.", hi: "संपर्क सामान्यतः बंद रहता है। उच्च इनपुट कॉइल को सक्रिय करके इसे खोलता है; प्रतिरोधक आउटपुट को 0 V पर लाता है।", "zh-TW": "接點平時閉合。高電位輸入使線圈通電並打開接點；電阻將輸出拉至 0 V。", "zh-CN": "触点通常闭合。高电平输入使线圈通电并打开触点；电阻将输出拉至 0 V。" },
};
export const relayTeaching = (kind: RelayKind, locale: Locale) => ({ title: tx(title, locale), description: tx(descriptions[kind], locale), ideal: tx(ideal, locale) });
