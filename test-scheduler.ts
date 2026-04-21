import { scheduler } from './src/server/services/scheduler';
import db from './src/server/db/index';

async function test() {
  console.log("Forcing processFeeds...");
  await scheduler.processFeeds();
  const c = db.prepare("SELECT count(*) as count FROM captured_items").get() as any;
  console.log("Captured items count:", c.count);
  process.exit(0);
}
test();
