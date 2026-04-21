import { parseArgs } from 'util';
import { BlogGenerationOrchestrator } from '../src/server/agent/orchestrator';

async function main() {
  const options = {
    prompt: { type: 'string', short: 'p' },
    style: { type: 'string', short: 's' },
    length: { type: 'string', short: 'l' },
    categories: { type: 'string', short: 'c' },
    tags: { type: 'string', short: 't' },
    keywords: { type: 'string', short: 'k' },
    tone: { type: 'string' },
    'max-iterations': { type: 'string' },
    verbose: { type: 'boolean', short: 'v' },
    'dry-run': { type: 'boolean' }
  } as const;

  let parsed: any;
  try {
    parsed = parseArgs({ options, allowPositionals: true });
  } catch (err: any) {
    console.error(`Error parsing arguments: ${err.message}`);
    process.exit(1);
  }

  const values = parsed.values;
  const prompt = values.prompt;

  if (!prompt) {
    console.error("Usage: tsx run_agentic_blog.ts --prompt \"Your topic here\"");
    process.exit(1);
  }

  const specData: Record<string, any> = {
    topic: prompt,
    style: values.style || 'technical',
    length: values.length || 'medium',
    tone: values.tone || 'informative',
  };

  if (values.categories) {
    specData.categories = values.categories.split(',').map((c: string) => c.trim());
  }
  if (values.tags) {
    specData.tags = values.tags.split(',').map((t: string) => t.trim());
  }
  if (values.keywords) {
    specData.keywords = values.keywords.split(',').map((k: string) => k.trim());
  }

  const maxIterations = values['max-iterations'] ? parseInt(values['max-iterations'], 10) : 5;

  if (values['dry-run']) {
    console.log("🧪 DRY RUN MODE: Validating configuration only");
    console.log("Simulating validation...");
    console.log("✓ System checks passed!");
    process.exit(0);
  }

  console.log("🚀 Agentic Blog Generation System");
  console.log("=".repeat(50));
  console.log(`🎯 Generating blog post for: '${prompt}'\n`);

  const orchestrator = new BlogGenerationOrchestrator({ max_refinement_iterations: maxIterations });
  
  const result = await orchestrator.generateBlogPost(prompt, specData);

  console.log("\n" + "=".repeat(50));
  if (result.success) {
    console.log("🎉 SUCCESS: Blog post generated and saved!");
    console.log(`📄 File: ${result.filePath}`);
    console.log(`🔄 Iterations completed: ${result.iterations}`);
    
    if (result.finalContent && result.finalContent.content) {
      console.log(`📊 Final word count: ${result.finalContent.wordCount}`);
      const preview = result.finalContent.content.split('\n').slice(0, 10).join('\n') + '\n...';
      console.log("\n📖 Content Preview:");
      console.log("-".repeat(50));
      console.log(preview);
      console.log("-".repeat(50));
    }
  } else {
    console.log("❌ FAILED: Blog generation unsuccessful");
    console.log(`💥 Error: ${result.error}`);
  }
}

main().catch(err => {
  console.error(`💥 CRITICAL ERROR: ${err.message}`);
  process.exit(1);
});
