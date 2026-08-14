import { Calculator } from "./components/Calculator";

export default function App() {
  return (
    <main className="page-shell">
      <header className="masthead">
        <a className="brand" href="#workspace" aria-label="Operand calculator home">
          <span>OPERAND</span>
          <span className="brand-index">/07</span>
        </a>
        <div className="masthead-meta" aria-label="Application technology">
          <span>CALCULATION SERVICE</span>
          <span>REACT / GO</span>
        </div>
      </header>

      <section className="workspace" id="workspace">
        <aside className="editorial-intro">
          <div className="coordinate" aria-hidden="true">
            00—07
          </div>
          <span className="section-label">Arithmetic utility / web edition</span>
          <h1>
            An arithmetic instrument
            <span>for the browser.</span>
          </h1>
          <p>
            Seven operations routed through one deliberately small Go service. Inputs stay visible;
            errors stay specific.
          </p>

          <dl className="system-notes">
            <div>
              <dt>Transport</dt>
              <dd>HTTP / JSON</dd>
            </div>
            <div>
              <dt>Numeric model</dt>
              <dd>IEEE 754</dd>
            </div>
            <div>
              <dt>Input modes</dt>
              <dd>01—07</dd>
            </div>
          </dl>
        </aside>

        <Calculator />
      </section>

      <footer className="page-footer">
        <span>CLIENT / REACT + TYPESCRIPT</span>
        <span>ENGINE / GO STANDARD LIBRARY</span>
        <span>STATUS / TESTED</span>
      </footer>
    </main>
  );
}
