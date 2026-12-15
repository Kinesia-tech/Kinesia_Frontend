export function App() {
  const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-center text-slate-100">
      <div className="max-w-xl rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
        <span className="inline-block rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
          React + TypeScript + Tailwind CSS
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-white">
          Kinesia Frontend
        </h1>
        <p className="mt-3 text-slate-400">
          Proyecto inicial listo con CI/CD en GitHub Actions y despliegue configurado para AWS Amplify.
        </p>
        <p className="mt-6 text-xs text-slate-500">
          API URL configurada: <code className="text-slate-300">{apiUrl}</code>
        </p>
      </div>
    </main>
  )
}

export default App
