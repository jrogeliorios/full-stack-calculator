import { Calculator } from "./components/Calculator";

export default function App() {
  return (
    <main className="page-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Calcular home">
          <span className="brand-mark" aria-hidden="true">
            C
          </span>
          <span>calcular</span>
        </a>
        <p>React interface · Go arithmetic engine</p>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <span className="section-label">Full-stack calculator</span>
          <h1>
            Clear inputs.
            <br />
            <em>Reliable answers.</em>
          </h1>
          <p>
            Basic and advanced arithmetic through a focused interface, backed by a validated Go API.
          </p>
        </div>

        <Calculator />
      </section>

      <footer>
        <span>Built for correctness.</span>
        <span>Keyboard friendly · Responsive · Tested</span>
      </footer>
    </main>
  );
}

