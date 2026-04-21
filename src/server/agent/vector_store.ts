import { ChromaClient, Collection } from "chromadb";
import { DefaultEmbeddingFunction } from "@chroma-core/default-embed";
import { config } from "./config";
import { Document } from "./models";
import fs from "fs";
import crypto from "crypto";

export class VectorStoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "VectorStoreError";
  }
}

export class VectorStore {
  public collectionName: string;
  public persistDirectory: string;
  public client: ChromaClient;
  public collection: Collection | null = null;
  public embeddingFunction = new DefaultEmbeddingFunction({
    modelName: config.embeddingModel,
  });
  private initializationPromise: Promise<void>;

  constructor(collectionName?: string, persistDirectory?: string) {
    this.collectionName = collectionName || config.collectionName;
    this.persistDirectory = persistDirectory || config.vectorDbDir;
    const chromaUrl = new URL(config.chromaUrl);

    if (!fs.existsSync(this.persistDirectory)) {
      fs.mkdirSync(this.persistDirectory, { recursive: true });
    }

    this.client = new ChromaClient({
      host: chromaUrl.hostname,
      port: Number(chromaUrl.port || (chromaUrl.protocol === 'https:' ? 443 : 80)),
      ssl: chromaUrl.protocol === 'https:',
    });

    this.initializationPromise = this.initCollection();
  }

  private async initCollection() {
    try {
      this.collection = await this.client.getCollection({
        name: this.collectionName,
        embeddingFunction: this.embeddingFunction,
      });
    } catch (e) {
      try {
        this.collection = await this.client.createCollection({
          name: this.collectionName,
          embeddingFunction: this.embeddingFunction,
        });
      } catch (err: any) {
        console.warn(`Could not create collection ${this.collectionName}: ${err.message}`);
        this.collection = null;
      }
    }
  }

  public async ensureInitialized() {
    await this.initializationPromise;
  }

  async addDocuments(
    texts: string[],
    embeddings: number[][] | undefined,
    metadata: Record<string, any>[],
    ids?: string[]
  ): Promise<void> {
    await this.ensureInitialized();
    if (!this.collection) throw new VectorStoreError("Collection is not initialized");

    if (!ids) {
      ids = texts.map((text) => crypto.createHash("md5").update(text).digest("hex"));
    }

    if (texts.length !== metadata.length) {
      throw new Error("texts and metadata must have the same length");
    }

    if (embeddings && texts.length !== embeddings.length) {
      throw new Error("texts and embeddings must have the same length");
    }

    try {
      await this.collection.add({
        ids: ids,
        documents: texts,
        embeddings: embeddings,
        metadatas: metadata,
      });
      console.log(`Added ${texts.length} documents to vector store`);
    } catch (err: any) {
      throw new VectorStoreError(`Failed to add documents: ${err.message}`);
    }
  }

  async similaritySearch(
    query: string,
    topK?: number,
    filters?: Record<string, any>
  ): Promise<Document[]> {
    await this.ensureInitialized();
    if (!this.collection) throw new VectorStoreError("Collection is not initialized");

    const k = topK || config.topKRetrieval;

    try {
      const results = await this.collection.query({
        queryTexts: [query],
        nResults: k,
        where: filters,
        include: ["documents", "metadatas", "distances"] as any,
      });

      const documents: Document[] = [];
      const resDocs = results.documents[0] || [];
      const resMetas = results.metadatas[0] || [];
      const resDists = results.distances?.[0] || [];

      for (let i = 0; i < resDocs.length; i++) {
        const docText = resDocs[i] as string;
        const meta = resMetas[i] || {};
        const distance = resDists[i] || 0.0;
        const relevanceScore = 1.0 / (1.0 + distance);

        documents.push({
          page_content: docText,
          metadata: {
            ...meta,
            relevance_score: relevanceScore,
            distance: distance,
          },
        });
      }

      return documents;
    } catch (err: any) {
      throw new VectorStoreError(`Similarity search failed: ${err.message}`);
    }
  }

  async hybridSearch(query: string, keywords: string[], topK?: number): Promise<Document[]> {
    const k = topK || config.topKRetrieval;
    const semanticResults = await this.similaritySearch(query, k * 2);

    for (const doc of semanticResults) {
      let keywordMatches = 0;
      for (const keyword of keywords) {
        if (doc.page_content.toLowerCase().includes(keyword.toLowerCase())) {
          keywordMatches++;
        }
      }
      const keywordBoost = Math.min(keywordMatches * 0.1, 0.5);
      doc.metadata["keyword_boost"] = keywordBoost;
      doc.metadata["hybrid_score"] = (Number(doc.metadata["relevance_score"]) || 0) + keywordBoost;
    }

    semanticResults.sort((a, b) => (Number(b.metadata["hybrid_score"]) || 0) - (Number(a.metadata["hybrid_score"]) || 0));
    return semanticResults.slice(0, k);
  }

  async deleteDocuments(ids: string[]): Promise<void> {
    await this.ensureInitialized();
    if (!this.collection) throw new VectorStoreError("Collection is not initialized");

    try {
      await this.collection.delete({ ids });
      console.log(`Deleted ${ids.length} documents from vector store`);
    } catch (err: any) {
      throw new VectorStoreError(`Failed to delete documents: ${err.message}`);
    }
  }

  async updateDocument(
    documentId: string,
    text: string,
    embedding: number[],
    metadata: Record<string, any>
  ): Promise<void> {
    await this.ensureInitialized();
    if (!this.collection) throw new VectorStoreError("Collection is not initialized");

    try {
      await this.collection.delete({ ids: [documentId] });
      await this.collection.add({
        ids: [documentId],
        documents: [text],
        embeddings: [embedding],
        metadatas: [metadata],
      });
      console.log(`Updated document ${documentId}`);
    } catch (err: any) {
      throw new VectorStoreError(`Failed to update document: ${err.message}`);
    }
  }

  async getCollectionStats(): Promise<Record<string, any>> {
    await this.ensureInitialized();
    if (!this.collection) throw new VectorStoreError("Collection is not initialized");

    try {
      const count = await this.collection.count();
      return {
        total_documents: count,
        collection_name: this.collectionName,
        provider: "chromadb",
      };
    } catch (err: any) {
      throw new VectorStoreError(`Failed to get collection stats: ${err.message}`);
    }
  }

  async listCollections(): Promise<string[]> {
    try {
      const collections = await this.client.listCollections();
      return collections.map((col: any) => col.name);
    } catch (err: any) {
      throw new VectorStoreError(`Failed to list collections: ${err.message}`);
    }
  }

  async resetCollection(): Promise<void> {
    await this.ensureInitialized();
    try {
      await this.client.deleteCollection({ name: this.collectionName });
      this.collection = await this.client.createCollection({
        name: this.collectionName,
        embeddingFunction: this.embeddingFunction,
      });
      console.log(`Reset collection: ${this.collectionName}`);
    } catch (err: any) {
      throw new VectorStoreError(`Failed to reset collection: ${err.message}`);
    }
  }
}

export const vectorStore = new VectorStore();
