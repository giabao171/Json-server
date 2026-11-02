import express from 'express';
import { ObjectId } from 'mongodb';

export function createApp(db) {
  const app = express();
  app.disable('x-powered-by');

  app.get('/', (req, res) => {
    res.json({ message: 'MongoDB API', endpoints: ['/api/products'] });
  });

  app.get('/catalog/graphql', async (req, res) => {
    const products = await db.collection('magento_products').find({}).limit(100).toArray();
    res.json({ data: products });
  });

  app.use((req, res) => res.status(404).json({ message: 'API không tồn tại.' }));
  app.use((error, req, res, next) => {
    console.error('Lỗi xử lý yêu cầu:', error.name);
    res.status(500).json({ message: 'Không thể lấy dữ liệu. Vui lòng thử lại sau.' });
  });
  return app;
}
