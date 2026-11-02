import express from 'express';

export function createApp(db) {
  const app = express();
  app.disable('x-powered-by');

  app.get('/', (req, res) => {
    res.json({ message: 'MongoDB API', endpoints: ['/catalog/graphql'] });
  });

  app.get('/catalog/graphql', async (req, res) => {
    const database = typeof db === 'function' ? await db() : db;
    const products = await database.collection('magento_products').find({}).limit(100).toArray();
    res.json({ data: products });
  });

  app.use((req, res) => res.status(404).json({ message: 'API không tồn tại.' }));
  app.use((error, req, res, next) => {
    console.error('Lỗi xử lý yêu cầu:', error.name);
    res.status(500).json({ message: 'Không thể lấy dữ liệu. Vui lòng thử lại sau.' });
  });
  return app;
}
