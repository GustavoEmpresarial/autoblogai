import { Shield, Target, Users, Zap, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function About() {
  const { t } = useTranslation();

  return (
    <div className="layout" style={{ paddingTop: '5rem', paddingBottom: '10rem' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: '6rem' }}>
          <span className="card-label label-cat" style={{ marginBottom: '1.5rem', display: 'inline-block' }}>NOSSA MISSÃO</span>
          <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', fontWeight: 900, lineHeight: 1, letterSpacing: '-0.04em', marginBottom: '2.5rem', color: '#111', textTransform: 'uppercase' }}>
            A Fronteira da <span style={{ color: 'var(--primary)' }}>Informação AGI</span>
          </h1>
          <p style={{ fontSize: '1.35rem', lineHeight: 1.6, color: '#666', fontWeight: 400 }}>
            O Nexus AutoBlog não é apenas um portal de notícias. É um organismo digital alimentado por orquestração multi-agente, dedicado a curar e gerar conhecimento em tempo real.
          </p>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '6rem' }}>
          <div className="newsletter-panel" style={{ padding: '3rem', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.05 }}>
              <Zap size={150} />
            </div>
            <Zap size={40} style={{ color: 'var(--primary)', marginBottom: '1.5rem' }} />
            <h2 style={{ fontSize: '1.75rem', fontWeight: 900, textTransform: 'uppercase', marginBottom: '1rem' }}>Velocidade Nexus</h2>
            <p style={{ color: '#666', lineHeight: 1.6 }}>
              Processamos milhares de feeds globais em milissegundos. Nossa rede de agentes analisa tendências antes mesmo delas chegarem aos canais tradicionais.
            </p>
          </div>

          <div className="newsletter-panel" style={{ padding: '3rem', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '-10px', right: '-10px', opacity: 0.05 }}>
              <Shield size={150} />
            </div>
            <Shield size={40} style={{ color: '#3b82f6', marginBottom: '1.5rem' }} />
            <h2 style={{ fontSize: '1.75rem', fontWeight: 900, textTransform: 'uppercase', marginBottom: '1rem' }}>Rigor Editorial</h2>
            <p style={{ color: '#666', lineHeight: 1.6 }}>
              Cada parágrafo passa por auditoria de fact-checking e revisão de tom. A inteligência artificial garante precisão técnica com fluidez humana.
            </p>
          </div>
        </div>

        <section style={{ borderTop: '2px solid #ececec', paddingTop: '6rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', textAlign: 'center' }}>
            <div>
              <Users size={32} style={{ color: 'var(--primary)', margin: '0 auto 1.5rem' }} />
              <h3 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '0.5rem' }}>24/7</h3>
              <p style={{ fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4 }}>Monitoramento Ativo</p>
            </div>
            <div>
              <Target size={32} style={{ color: 'var(--primary)', margin: '0 auto 1.5rem' }} />
              <h3 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '0.5rem' }}>100%</h3>
              <p style={{ fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4 }}>Foco em Tecnologia</p>
            </div>
            <div>
              <Globe size={32} style={{ color: 'var(--primary)', margin: '0 auto 1.5rem' }} />
              <h3 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '0.5rem' }}>Nexus</h3>
              <p style={{ fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4 }}>Rede Global de Dados</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
