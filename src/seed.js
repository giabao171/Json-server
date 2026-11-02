import { client, connectDatabase } from './db.js';

try {
  const db = await connectDatabase();
  const products = db.collection('products');
  for (const product of [
    { sku: 'KB001', name: 'Bàn phím', price: 350000 },
    { sku: 'MS001', name: 'Chuột', price: 150000 },
    { sku: 'MN001', name: 'Màn hình', price: 2500000 },
  ]) {
    await products.updateOne({ sku: product.sku }, { $setOnInsert: product }, { upsert: true });
  }
  console.log('Đã thêm dữ liệu mẫu vào collection products.');
} catch (error) {
  console.error('Không thể thêm dữ liệu mẫu:', error.name);
  process.exitCode = 1;
} finally {
  await client.close();
}
