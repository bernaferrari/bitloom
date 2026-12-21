import { editor, emptyProject, loadProject } from "../../state/editor";
import { useStore } from "../../state/store";
import { isConfigured } from "../../net/api";
import { AppHeader } from "../AppNav";
import { openForgeFile } from "../share/ShareNotice";
import { ShareButton } from "../share/SharePopover";
import ClassroomPanel from "../../classroom/ClassroomPanel";
import { LiveBoard } from "../LiveBoard";
import "../help/docs.css";
import "./teach.css";

export function Teach() {
  const locale = useStore(editor, (state) => state.locale),
    project = useStore(editor, (state) => state.project);
  const pt = locale === "pt",
    configured = isConfigured();
  return (
    <div className="cs-doc-page">
      <AppHeader current="teach" />
      <main className="cs-doc-main cs-teach">
        <header className="cs-teach-start">
          <div className="cs-doc-hero">
            <p className="cs-doc-eyebrow">{pt ? "Para quem ensina" : "For teachers"}</p>
            <h1>{pt ? "Crie uma atividade de lógica" : "Create a circuit activity"}</h1>
            <p>
              {pt
                ? "Peça à turma que preveja as saídas. Alterne A e B para testar cada resposta."
                : "Ask students to predict when Carry will light up. Flip A and B to test their answers."}
            </p>
            <div className="cs-doc-actions">
              <button className="btn primary" onClick={openForgeFile}>
                {pt ? "Abrir um arquivo do Logisim" : "Open a Logisim file"}
              </button>
              <button className="btn" onClick={() => loadProject(emptyProject())}>
                {pt ? "Criar uma atividade" : "Build an activity"}
              </button>
            </div>
          </div>
          <LiveBoard locale={locale} />
        </header>
        <section className="cs-doc-section">
          <h2>{pt ? "Sua turma" : "Your classroom"}</h2>
          {!configured && (
            <div className="cs-doc-note">
              <strong>
                {pt ? "Este navegador está no modo local" : "This browser is in local mode"}
              </strong>
              <p>
                {pt
                  ? "Turmas, entregas e sessões ao vivo precisam de um servidor Forge configurado. Você pode ensinar agora com arquivos e links de desafio, sem conta de aluno."
                  : "Share the current circuit as a file or challenge link. Connect a Forge server for class rosters, submissions and live sessions."}
              </p>
              {!!project.circuits[project.main]?.parts.length && (
                <div className="cs-doc-actions">
                  <ShareButton />
                  <span>
                    {pt ? "Placa atual" : "Current board"} · {project.name}
                  </span>
                </div>
              )}
            </div>
          )}
          {configured && <ClassroomPanel />}
        </section>

        <section className="cs-doc-section">
          <h2>{pt ? "Prepare a aula" : "Prepare your lesson"}</h2>
          <ol className="cs-doc-steps">
            <li>
              <strong>{pt ? "Prepare a placa" : "Prepare the board"}</strong>
              {pt
                ? "Crie um exemplo ou importe um .circ. Confira os avisos, os pinos e a largura dos barramentos."
                : "Build an example or import a .circ file. Check the conversion notes, pins and bus widths."}
            </li>
            <li>
              <strong>{pt ? "Teste a solução" : "Test your solution"}</strong>
              {pt
                ? "Escolha entradas e saídas esperadas. Verifique se a solução de referência passa em cada caso."
                : "Choose input values and expected outputs. Run each case against your reference solution."}
            </li>
            <li>
              <strong>{pt ? "Compartilhe e acompanhe" : "Share and review"}</strong>
              {pt
                ? "Envie o desafio e peça que cada aluno explique uma saída."
                : "Send the challenge and ask each student to explain one output."}
            </li>
          </ol>
        </section>
        <section className="cs-doc-section">
          <h2>{pt ? "Ferramentas que ajudam a explicar" : "Tools that help explain"}</h2>
          <div className="cs-doc-cards">
            <article className="cs-doc-card">
              <h3>{pt ? "Correção com feedback claro" : "Grading with clear feedback"}</h3>
              <p>
                {pt
                  ? "O corretor testa o circuito real contra vetores de entrada e saída. Uma falha mostra o caso que não passou, para o aluno investigar. O corretor de linha de comando inclui um modelo para Gradescope; execução local e entregas por arquivo não dependem de uma turma conectada."
                  : "The grader tests the real circuit against input/output vectors. A failure shows the case that did not pass, giving the student something concrete to investigate. The command-line grader includes a Gradescope template; local runs and file submissions do not require a connected class."}
              </p>
            </article>
            <article className="cs-doc-card">
              <h3>{pt ? "Do Logisim, com revisão" : "From Logisim, with review"}</h3>
              <p>
                {pt
                  ? "A importação transforma componentes compatíveis em peças do Forge. Pinos viram controles ou saídas visíveis; subcircuitos viram chips. Recursos não suportados e diferenças aparecem no relatório. Guarde o original: importar não é uma promessa de compatibilidade perfeita."
                  : "Import maps supported components to Forge parts. Pins become controls or visible outputs; subcircuits become chips. Unsupported features and differences appear in the report. Keep the original: importing is not a promise of perfect compatibility."}
              </p>
            </article>
            <article className="cs-doc-card">
              <h3>{pt ? "Demonstre ao vivo" : "Demonstrate live"}</h3>
              <p>
                {pt
                  ? "Use uma sessão compartilhada quando um servidor de colaboração estiver disponível. Diferencie o link de visualização do link de edição. Para uma aula sem servidor, projete a placa, pause o clock e avance um passo por vez."
                  : "Use a shared session when a collaboration server is available. Distinguish view links from edit links. For a server-free lesson, project the board, pause the clock and step through one change at a time."}
              </p>
            </article>
            <article className="cs-doc-card">
              <h3>{pt ? "Privacidade e armazenamento" : "Privacy and storage"}</h3>
              <p>
                {pt
                  ? "Placas locais ficam no armazenamento do navegador. Um link de compartilhamento contém uma cópia da placa: trate-o como acesso ao conteúdo. Um servidor conectado armazena os dados enviados, incluindo nomes de exibição e entregas. Use identificadores de aluno em vez de dados pessoais e siga a política da sua instituição."
                  : "Local boards live in browser storage. A share link contains a copy of the board: treat it as access to the content. A connected server stores submitted data, including display names and submissions. Use student identifiers instead of personal information and follow your institution’s policy."}
              </p>
            </article>
          </div>
        </section>
        <section className="cs-doc-section cs-doc-note">
          <h2>
            {pt ? "Aprender sem uma corrida por pontos" : "Learning without a race for points"}
          </h2>
          <p>
            {pt
              ? "Peça primeiro um circuito correto e uma explicação. Depois ofereça reduzir portas, encurtar o caminho crítico ou transformar uma ideia em chip como explorações opcionais. Uma solução simples e compreendida já é uma conquista."
              : "Ask first for a correct circuit and an explanation. Then offer fewer gates, a shorter critical path, or a reusable chip as optional explorations. A simple solution the student understands is already an achievement."}
          </p>
          <button className="btn" onClick={() => editor.set({ screen: "help" })}>
            {pt ? "Abrir conceitos e atalhos" : "Open concepts and shortcuts"}
          </button>
        </section>
      </main>
    </div>
  );
}
