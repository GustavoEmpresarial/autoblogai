interface DeleteButtonProps {
  slug: string;
  onSuccess: () => void;
}

export default function DeleteButton({ slug, onSuccess }: DeleteButtonProps) {
  const handleDelete = async () => {
    if (window.confirm('Tem certeza que deseja excluir esta notícia permanentemente?')) {
      try {
        const res = await fetch(`/api/admin/posts/${slug}`, { method: 'DELETE' });
        if (res.ok) {
          onSuccess();
        } else {
          const data = await res.json();
          alert(data.error || 'Erro ao excluir post.');
        }
      } catch (err) {
        alert('Erro de rede ao tentar excluir post.');
      }
    }
  };

  return (
    <button 
      onClick={handleDelete}
      className="text-xs font-bold text-red-500 hover:text-red-400 transition-colors uppercase tracking-widest"
    >
      Excluir
    </button>
  );
}
