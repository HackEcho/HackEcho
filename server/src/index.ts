import { createApp } from './app.js';
import { connect } from './db.js';
import { seed } from './seed.js';

const PORT = Number(process.env.PORT ?? 3001);

async function main() {
  await connect();
  await seed();

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[hackecho] API listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error('[hackecho] failed to start:', err?.message ?? err);
  process.exit(1);
});
