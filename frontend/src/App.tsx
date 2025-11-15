import './App.css'

function App() {
  return (
    <main className="app">
      <section className="hero">
        <h1>ChuckLine Frontend</h1>
        <p>
          This React + Vite app will host both the public chat widget and the
          internal employee portal. Wiring to the backend API and Codex MCP
          stack is pending while third-party services are provisioned.
        </p>
      </section>

      <section className="status">
        <h2>Next Steps</h2>
        <ol>
          <li>Implement `/api/chat` calls once backend + Codex endpoints are live.</li>
          <li>Add authentication gate for the employee portal route.</li>
          <li>Embed widget shell that can be dropped onto Chuck&apos;s website.</li>
        </ol>
      </section>
    </main>
  )
}

export default App
