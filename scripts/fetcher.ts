import fs from 'fs';
import yaml from 'yaml';
import Parser from 'rss-parser';
import { llmClient } from '../src/server/agent/llm_client';
import { BlogGenerationOrchestrator } from '../src/server/agent/orchestrator';

interface ArticleData {
  title: string;
  content: string;
  url: string;
  source: string;
  published: Date;
}

class FeedFetcher {
  private feedsFile: string;
  private maxArticlesPerFeed = 10;
  private minArticleLength = 100;
  private parser = new Parser();

  constructor(feedsFile: string = 'feeds.yaml') {
    this.feedsFile = feedsFile;
  }

  async fetchFeeds(batchSize: number = 5): Promise<ArticleData[]> {
    console.log("Starting to fetch RSS feeds...");
    if (!fs.existsSync(this.feedsFile)) {
      console.warn(`Feeds file not found: ${this.feedsFile}`);
      return [];
    }

    const fileContent = fs.readFileSync(this.feedsFile, 'utf8');
    const feedsConfig = yaml.parse(fileContent);
    const feeds: string[] = feedsConfig.feeds || [];

    const articles: ArticleData[] = [];
    console.log(`Processing ${feeds.length} RSS feeds...`);

    for (let i = 0; i < feeds.length; i += batchSize) {
      const batch = feeds.slice(i, i + batchSize);
      const tasks = batch.map(url => this.fetchSingleFeed(url));
      const results = await Promise.allSettled(tasks);

      let batchArticles = 0;
      for (const result of results) {
        if (result.status === 'fulfilled') {
          articles.push(...result.value);
          batchArticles += result.value.length;
        }
      }

      console.log(`Batch ${Math.floor(i / batchSize) + 1}: Fetched ${batchArticles} articles from ${batch.length} feeds`);
      
      if (i + batchSize < feeds.length) {
        await new Promise(r => setTimeout(r, 500));
      }
    }

    console.log(`Total articles fetched: ${articles.length}`);
    return articles;
  }

  private async fetchSingleFeed(feedUrl: string): Promise<ArticleData[]> {
    try {
      const feed = await this.parser.parseURL(feedUrl.trim());
      const articles: ArticleData[] = [];
      let fetchedCount = 0;

      for (const entry of feed.items) {
        if (fetchedCount >= this.maxArticlesPerFeed) break;

        const content = this.extractContent(entry);
        if (content.length < this.minArticleLength) continue;

        articles.push({
          title: entry.title || 'No Title',
          content,
          url: entry.link || '',
          source: feed.title || feedUrl,
          published: entry.pubDate ? new Date(entry.pubDate) : new Date()
        });
        fetchedCount++;
      }

      return articles;
    } catch (e: any) {
      console.warn(`Error fetching ${feedUrl}: ${e.message}`);
      return [];
    }
  }

  private extractContent(entry: any): string {
    const rawContent = entry.content || entry.contentSnippet || entry.summary || '';
    return rawContent.replace(/<[^>]+>/g, '').trim();
  }
}

class BlogTopicGenerator {
  async summarizeToTopic(articles: ArticleData[]): Promise<string> {
    if (!articles.length) return "News Summary and Blog Topic";

    const articlesText = articles.slice(0, 20).map((a, i) => 
      `Article ${i + 1}:\nTitle: ${a.title}\nContent: ${a.content.substring(0, 500)}...\nSource: ${a.source}\n`
    );

    const prompt = `
Based on the following collection of recent news articles, please:

1. Summarize the key themes and topics covered in these articles.
2. Identify any connecting patterns or trends across the stories.
3. Suggest a compelling blog post topic that weaves together these themes.
4. Provide a detailed prompt for a blog writer to create an engaging article on this topic.

Articles:
${articlesText.join('\n')}

Please respond EXACTLY in this format:
SUMMARY: (your brief summary)
TOPIC: (a short, catchy blog post title, max 10 words)
PROMPT: (the detailed writing prompt)
`;

    console.log("Sending articles summary to LLM for topic generation...");
    try {
      const result = await llmClient.generate(
        prompt,
        "You are a creative blog topic strategist who identifies connections in news and suggests compelling writing prompts.",
        0.7
      );
      
      // Tentar extrair apenas o tópico se possível para ser mais limpo
      if (result.includes('TOPIC:')) {
          const match = result.match(/TOPIC:\s*(.*?)(\n|$)/);
          if (match && match[1]) {
              return match[1].trim();
          }
      }
      
      return result || "News Summary and Blog Topic";
    } catch (e: any) {
      console.error(`Error generating topic with LLM: ${e.message}`);
      return "News Summary and Blog Topic";
    }
  }
}

class AgentBlogGenerator {
  async generateBlog(topicPrompt: string): Promise<boolean> {
    console.log("Starting blog generation with agent system...");
    try {
      const orchestrator = new BlogGenerationOrchestrator();
      const specData = {
        topic: topicPrompt,
        style: 'technical',
        length: 'long',
        tone: 'informative',
        min_words: 1500,
        max_words: 2500,
        categories: ['News', 'Social Impact', 'Technology'],
        tags: ['news', 'trends', 'analysis']
      };

      console.log(`Generating blog post for topic: ${topicPrompt.substring(0, 100)}...`);
      const result = await orchestrator.generateBlogPost(topicPrompt, specData);

      if (result.success) {
        console.log(`Blog post generated successfully: ${result.filePath}`);
        return true;
      } else {
        console.error(`Blog generation failed: ${result.error}`);
        return false;
      }
    } catch (e: any) {
      console.error(`Error in agent blog generation: ${e.message}`);
      return false;
    }
  }
}

async function main() {
  console.log("🚀 Starting RSS Feed Fetcher and Blog Generator");
  
  const fetcher = new FeedFetcher('feeds.yaml');
  const articles = await fetcher.fetchFeeds(5);

  if (!articles.length) {
    console.error("No articles fetched. Cannot proceed.");
    process.exit(1);
  }

  const topicGenerator = new BlogTopicGenerator();
  const blogTopic = await topicGenerator.summarizeToTopic(articles);

  console.log(`Generated blog topic: ${blogTopic}`);

  const blogGenerator = new AgentBlogGenerator();
  const success = await blogGenerator.generateBlog(blogTopic);

  if (success) {
    console.log("🎉 Blog generation workflow completed successfully!");
    process.exit(0);
  } else {
    console.error("❌ Blog generation workflow failed.");
    process.exit(1);
  }
}

main();
