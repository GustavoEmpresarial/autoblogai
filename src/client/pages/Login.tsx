import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (data.success) {
        navigate("/admin");
      } else {
        setError(data.error || "Senha inválida.");
      }
    } catch (err) {
      setError("Erro ao tentar fazer login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '20px' }} className="admin-shell">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '40px 32px',
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          boxShadow: 'var(--shadow)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <span className="admin-eyebrow" style={{ display: 'inline-block', marginBottom: '12px' }}>Acesso Restrito</span>
          <h1 style={{ fontSize: '28px', fontWeight: 900, color: 'var(--foreground)' }}>
            Área do <span style={{ color: 'var(--primary)' }}>Admin</span>
          </h1>
        </div>

        <form onSubmit={handleLogin} className="generate-form" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label htmlFor="password" style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 600, color: 'var(--muted-foreground)' }}>Senha de Acesso</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--input)', color: 'var(--foreground)' }}
              placeholder="Digite a senha mestra..."
              autoFocus
            />
          </div>

          {error && (
            <div style={{ padding: '12px', background: 'rgba(198, 40, 40, 0.1)', border: '1px solid rgba(198, 40, 40, 0.5)', borderRadius: '8px', color: '#ff4d3d', fontSize: '14px' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '14px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '8px' }}
          >
            {loading ? "Entrando..." : "Entrar no Painel"}
          </button>
        </form>

        <p style={{ marginTop: '32px', textAlign: 'center', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--muted-foreground)' }}>
          Sistema de Administração Auto-Blog AI
        </p>
      </motion.div>
    </div>
  );
}
