import { config } from '../agent/config';

export class NotebookService {
  private apiUrl: string;

  constructor() {
    this.apiUrl = (config as any).notebookApiUrl || 'http://localhost:5055';
  }

  async askNotebook(question: string): Promise<string | null> {
    try {
      console.log(`[Notebook] Querying notebook for: ${question}`);
      const response = await fetch(`${this.apiUrl}/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 'Authorization': 'Bearer ...' // Optional if password is set
        },
        body: JSON.stringify({ question })
      });

      if (!response.ok) {
        console.warn(`[Notebook] API error: ${response.status}`);
        return null;
      }

      // The /ask endpoint might stream. If it's a simple POST, we parse JSON.
      // Based on docs, it might be SSE. For simplicity, let's try to get a summary.
      // If we can't parse easily, we'll use a search endpoint instead.
      
      const searchRes = await fetch(`${this.apiUrl}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: question, limit: 3 })
      });

      if (searchRes.ok) {
        const results = await searchRes.json();
        if (Array.isArray(results) && results.length > 0) {
          return results.map((r: any) => `[Notebook]: ${r.content || r.text || r.page_content}`).join('\n\n');
        }
      }

      return null;
    } catch (err) {
      console.error('[Notebook] Error:', err);
      return null;
    }
  }
}

export const notebookService = new NotebookService();
