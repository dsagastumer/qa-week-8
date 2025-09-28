import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { pool, query } from '../src/db';
import { createProduct, getProducts } from '../src/products';

describe('Products (DB real)', () => {
  const TEST_TAG = 'TEST-ONLY-';

  beforeAll(async () => {
    await query(`CREATE TABLE IF NOT EXISTS products(
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`);
  });

  afterAll(async () => {
    await query(`DELETE FROM products WHERE name LIKE $1`, [`${TEST_TAG}%`]);
    await pool.end();
  });

  it('createProduct inserta y devuelve el registro creado', async () => {
    const p = await createProduct(`${TEST_TAG}Mouse`, 199.99);
    expect(p).toBeDefined();
    expect(p.id).toBeGreaterThan(0);
    expect(p.name).toBe(`${TEST_TAG}Mouse`);
    expect(typeof p.price).toBe('number');
  });

  it('getProducts devuelve arreglo y contiene el creado', async () => {
    const created = await createProduct(`${TEST_TAG}Teclado`, 299.5);
    const list = await getProducts();
    expect(Array.isArray(list)).toBe(true);
    const found = list.find(x => x.id === created.id);
    expect(found?.name).toBe(`${TEST_TAG}Teclado`);
  });

  it('aumenta el total tras insertar (cambio real en DB)', async () => {
    const before = (await getProducts()).length;
    await createProduct(`${TEST_TAG}Audifonos`, 150);
    const after = (await getProducts()).length;
    expect(after).toBe(before + 1);
  });
});
