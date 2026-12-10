import { useEffect, useState } from "react";

interface HealthResponse {
  status: "ok";
  message: string;
  timestamp: string;
}

export default function App() {
  const [data, setData] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<HealthResponse>;
      })
      .then(setData)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : String(err)),
      );
  }, []);

  return (
    <main>
      <h1>React + NestJS</h1>
      <p>
        Backend response from <code>/api/health</code>:
      </p>
      {error && <p className="error">Error: {error}</p>}
      {!error && !data && <p>Loading…</p>}
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </main>
  );
}
