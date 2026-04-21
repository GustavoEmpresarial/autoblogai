import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { AlertTriangle, Home, MoveLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] p-6">
      <div className="max-w-lg w-full text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-10 inline-block p-6 rounded-full bg-red-500/10 border border-red-500/20"
        >
          <AlertTriangle className="w-16 h-16 text-red-500" />
        </motion.div>

        <h1 className="text-8xl font-black uppercase tracking-tighter mb-4 text-white/10 select-none">404</h1>
        <h2 className="text-3xl font-black uppercase tracking-tight mb-6">Página Não <span className="text-[var(--accent)]">Encontrada</span></h2>
        
        <p className="text-[var(--muted-foreground)] leading-relaxed mb-10">
          O link que você seguiu pode estar quebrado ou a página pode ter sido removida. Nossa rede de agentes não conseguiu localizar este recurso no Nexus.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/" className="btn btn-primary flex items-center gap-2 px-8 py-3">
            <Home className="w-4 h-4" />
            Voltar ao Início
          </Link>
          <button 
            onClick={() => window.history.back()}
            className="btn btn-secondary flex items-center gap-2 px-8 py-3"
          >
            <MoveLeft className="w-4 h-4" />
            Página Anterior
          </button>
        </div>
        
        <div className="mt-20 opacity-20 flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest font-bold">
          <div className="w-1 h-1 rounded-full bg-white animate-ping" />
          Nexus AI Scanning for alternatives...
        </div>
      </div>
    </div>
  );
}
