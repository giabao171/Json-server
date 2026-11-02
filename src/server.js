import { createApp } from './app.js';
import { client, connectDatabase } from './db.js';

try {
  const db = await connectDatabase();
  const port = Number(process.env.PORT || 3000);
  const server = createApp(db).listen(port, () => {
    console.log(`API đang chạy: http://localhost:${port}`);
  });
  server.on('error', async (error) => {
    console.error('Không thể khởi động HTTP server:', error.code);
    await client.close();
    process.exitCode = 1;
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      server.close(async () => {
        await client.close();
        process.exit(0);
      });
    });
  }
} catch (error) {
  console.error('Không thể kết nối MongoDB. Kiểm tra .env và MongoDB đang chạy.', error.name);
  await client.close();
  process.exitCode = 1;
}
