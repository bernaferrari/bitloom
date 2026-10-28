import { useId, useMemo, useState } from "react";
import { editor, emptyProject, loadProject } from "../../state/editor";
import { useStore } from "../../state/store";
import { openFirstPixel } from "../../state/firstPixelSession";
import { AppHeader } from "../AppNav";
import { I } from "../icons";
import { FREE_BUILD_SHORTCUTS, GAME_SHORTCUTS, shortcutText, type ShortcutKey } from "../shortcutsCopy";
import { enPt } from "./docCopy";
import "./docs.css";

const ARTICLES = [
  { title: enPt("Your first circuit", "Seu primeiro circuito"), body: enPt("Place a switch and a light. Drag from the switch’s output pad to the light’s input pad. Click the switch: the light shows the result. A hollow pad is open; a filled pad is connected.", "Coloque um interruptor e uma luz. Arraste do pino de saída do interruptor até o pino de entrada da luz. Clique no interruptor: a luz mostra o resultado. Um pino vazio está aberto; um pino preenchido está conectado.") },
  { title: enPt("Signals: 0, 1 and X", "Sinais: 0, 1 e X"), body: enPt("0 and 1 are logic levels, not little objects consumed by gates. X means the value is unknown: check for an open input, conflicting drivers, or feedback. The Signals menu reveals values and direction markers. Markers illustrate the connection; their travel time is not a physical measurement.", "0 e 1 são níveis lógicos, não objetos consumidos pelas portas. X indica um valor desconhecido: verifique entradas abertas, saídas em conflito ou realimentação. O menu Sinais mostra valores e marcadores de direção. O tempo de viagem dos marcadores não é uma medida física.") },
  { title: enPt("Wires, junctions and crossings", "Fios, junções e cruzamentos"), body: enPt("A wire may branch to several inputs. A junction joins branches of the same signal. A raised bridge crosses a different signal without connecting to it. Drag a wire segment to reroute it; double-click a wire to restore its automatic route.", "Um fio pode alimentar várias entradas. Uma junção une ramificações do mesmo sinal. Uma ponte cruza outro sinal sem conectá-lo. Arraste um trecho para mudar a rota; clique duas vezes no fio para restaurar a rota automática.") },
  { title: enPt("Buses and bit order", "Barramentos e ordem dos bits"), body: enPt("A bus carries several bits together. Match the bit width at both ends; use Splitter and Merger to break out or combine bits. Bit 0 is the least significant bit. Choose binary or hexadecimal in a probe when a decimal number hides what is happening.", "Um barramento carrega vários bits juntos. Use a mesma largura nas duas pontas; use Separador e Combinador para separar ou juntar bits. O bit 0 é o menos significativo. Escolha binário ou hexadecimal em uma sonda quando o decimal esconder o que acontece.") },
  { title: enPt("Reusable chips and looking inside", "Chips reutilizáveis e visão interna"), body: enPt("Select a working circuit and choose Make chip. Input switches or numbers become input pins; lights and probes become output pins. Double-click a chip to enter it, then use the breadcrumb to return. While inside a placed chip, its inputs are driven by the parent circuit.", "Selecione um circuito funcionando e escolha Criar chip. Interruptores e números viram pinos de entrada; luzes e sondas viram saídas. Clique duas vezes em um chip para entrar e use o caminho no topo para voltar. As entradas de uma instância são controladas pelo circuito pai.") },
  { title: enPt("Clock cycles and propagation", "Ciclos de clock e propagação"), body: enPt("Pause the clock to examine a state, or step to the next rising clock edge. Explain propagation reveals successive logic waves; several gates can update together. Moving signal markers do not measure electrical travel time. Registers and flip-flops remember values at their configured clock edge. Relay animations are a teaching model; modern integrated circuits use transistors.", "Pause o clock para examinar um estado ou avance até a próxima borda de subida. Explicar propagação revela ondas lógicas sucessivas; várias portas podem atualizar juntas. Marcadores em movimento não medem o tempo de propagação elétrica. Registradores e flip-flops guardam valores na borda de clock configurada. As animações de relés são um modelo didático; circuitos integrados modernos usam transistores.") },
  { title: enPt("Debug without starting over", "Depure sem começar de novo"), body: enPt("Select a component to inspect its live inputs and outputs. Pin a wire probe to keep a value on the canvas, or watch a signal in the timeline. Undo changes one step at a time. Optimizing is optional: get a correct circuit first, then explore a smaller or faster version.", "Selecione um componente para inspecionar entradas e saídas ao vivo. Fixe uma sonda em um fio ou acompanhe um sinal na linha do tempo. Desfaça uma mudança por vez. Otimizar é opcional: primeiro faça funcionar, depois explore uma versão menor ou mais rápida.") },
  { title: enPt("Saving, files and sharing", "Salvar, arquivos e compartilhar"), body: enPt("Your work is saved on this browser as you edit. Export a Forge file for a backup or another device. Share creates a link containing your board; anyone with that link can open it. A local browser save is not a cloud backup. Classroom and live sessions require a configured server.", "Seu trabalho é salvo neste navegador enquanto você edita. Exporte um arquivo Forge para backup ou outro aparelho. Compartilhar cria um link com a placa; qualquer pessoa com o link pode abri-la. Salvar no navegador não é um backup na nuvem. Turmas e sessões ao vivo exigem servidor configurado.") },
] as const;

const GLOSSARY = [
  ["Pin", "Switch / number → Light / probe", "A boundary input becomes a controllable source; an output becomes a visible result."],
  ["Tunnel", "Tag", "Named nets connect by name within their circuit, without a long drawn wire."],
  ["Subcircuit", "Chip", "A reusable circuit with named input and output pins. Double-click to look inside."],
  ["Splitter", "Splitter / Merger", "Separate a bus into bits or combine bits into a bus. Match widths and bit order."],
  ["Poke tool", "Click an input", "Switches toggle directly. Numbers have an editable value in Inspect."],
  ["Edit tool", "Select / Wire", "Drag components to move them; drag from a pad to connect."],
  ["Attributes", "Inspect", "Select a part to edit its bit width, label, direction and other supported properties."],
  ["Tick", "Step clock", "Advance to the next rising clock edge. Next wave advances pending logic propagation separately."],
  ["Chronogram", "Timeline", "Watch selected signals over clock samples."],
  ["Appearance", "Chip appearance", "A reusable chip has an editable name, glyph and port layout."],
] as const;

export function Help() {
  const locale = useStore(editor, state => state.locale);
  const [query, setQuery] = useState("");
  const searchId = useId();
  const pt = locale === "pt", q = query.trim().toLocaleLowerCase(locale);
  const matches = (...values: string[]) => !q || values.join(" ").toLocaleLowerCase(locale).includes(q);
  const articles = ARTICLES.filter(article => matches(article.title[locale], article.body[locale]));
  const glossary = GLOSSARY.filter(row => matches(...row));
  const groups = useMemo(() => [...FREE_BUILD_SHORTCUTS, GAME_SHORTCUTS], []);
  const shortcuts = groups.map(group => ({ ...group, rows: group.rows.filter(([label, keys]) => matches(shortcutText(locale, label), shortcutText(locale, group.title), ...keys)) })).filter(group => group.rows.length);
  const count = articles.length + glossary.length + shortcuts.reduce((sum, group) => sum + group.rows.length, 0);
  const keyLabel = (key: string) => ["drag", "dragPin", "dragWire", "dragEnd", "doubleClick", "scroll", "pinch"].includes(key) ? shortcutText(locale, key as ShortcutKey) : key;
  return <div className="cs-doc-page">
    <AppHeader current="help" />
    <main className="cs-doc-main">
      <header className="cs-doc-hero"><p className="cs-doc-eyebrow">{pt ? "Uma ideia por vez" : "One idea at a time"}</p><h1>{pt ? "Um pouco de ajuda. Muitas possibilidades." : "A little help. A lot to build."}</h1><p>{pt ? "Aprenda os conceitos, encontre um atalho ou traga seus hábitos do Logisim." : "Understand a concept, find a shortcut, or bring your Logisim habits with you."}</p>
        <div className="cs-doc-actions"><button className="btn primary" onClick={openFirstPixel}>{pt ? "Construir meu primeiro circuito" : "Build my first circuit"}<I.arrowRight size={16} /></button><button className="btn" onClick={() => loadProject(emptyProject())}>{pt ? "Abrir uma placa vazia" : "Open a blank board"}</button></div>
      </header>
      <div className="cs-doc-search"><label htmlFor={searchId}>{pt ? "Buscar na ajuda" : "Search help"}</label><div><I.search size={18} /><input id={searchId} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={pt ? "Tente ‘clock’, ‘bus’ ou ‘⌘Z’" : "Try ‘clock’, ‘bus’ or ‘⌘Z’"} /></div><p aria-live="polite">{q ? `${count} ${pt ? "resultados" : "results"}` : pt ? "Conceitos · atalhos · glossário do Logisim" : "Concepts · shortcuts · Logisim glossary"}</p></div>
      {!count && <section className="cs-doc-empty"><h2>{pt ? "Nenhum resultado ainda" : "No matches yet"}</h2><p>{pt ? "Tente uma palavra mais curta ou limpe a busca para ver todos os tópicos." : "Try a shorter word, or clear the search to see every topic."}</p><button className="btn" onClick={() => setQuery("")}>{pt ? "Limpar busca" : "Clear search"}</button></section>}
      {articles.length > 0 && <section className="cs-doc-section" aria-labelledby="help-concepts"><h2 id="help-concepts">{pt ? "Como as coisas funcionam" : "How things work"}</h2><div className="cs-doc-concepts">{articles.map(article => <details key={article.title.en} open={!!q}><summary>{article.title[locale]}</summary><p>{article.body[locale]}</p></details>)}</div></section>}
      {shortcuts.length > 0 && <section className="cs-doc-section" aria-labelledby="help-shortcuts"><h2 id="help-shortcuts">{pt ? "Referência do teclado" : "Keyboard reference"}</h2><p className="cs-doc-intro">{pt ? "A mesma referência do menu ? do editor. ⌘ significa Ctrl no Windows e Linux; ⌥ significa Alt. Campos de texto mantêm os atalhos de edição normais." : "The same reference as the editor’s ? menu. Use Ctrl for ⌘ on Windows and Linux, and Alt for ⌥. Text fields keep their normal editing shortcuts."}</p><div className="cs-doc-shortcuts">{shortcuts.map(group => <section key={group.title}><h3>{shortcutText(locale, group.title)}</h3><dl>{group.rows.map(([label, keys]) => <div key={label}><dt>{shortcutText(locale, label)}</dt><dd>{keys.map(key => <kbd key={key}>{keyLabel(key)}</kbd>)}</dd></div>)}</dl></section>)}</div></section>}
      {glossary.length > 0 && <section className="cs-doc-section" aria-labelledby="help-glossary"><h2 id="help-glossary">{pt ? "Do Logisim para o Forge" : "From Logisim to Forge"}</h2><p className="cs-doc-intro">{pt ? "Conceitos parecidos; alguns nomes e comportamentos mudam. O relatório de importação explica diferenças do seu arquivo." : "Familiar concepts, with some different names and behavior. The import report explains differences in your file."}</p><div className="cs-doc-table-wrap"><table className="cs-doc-table"><thead><tr><th scope="col">Logisim</th><th scope="col">Forge</th><th scope="col">{pt ? "O que significa" : "What it means"}</th></tr></thead><tbody>{glossary.map(([from, to, meaning]) => <tr key={from}><th scope="row">{from}</th><td>{to}</td><td>{meaning}</td></tr>)}</tbody></table></div></section>}
    </main>
  </div>;
}
