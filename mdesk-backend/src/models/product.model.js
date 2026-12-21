const BaseModel = require('./base.model');
const { pool } = require('../config/db');
const { toList } = require('../utils/json');

const LIST_COLUMNS = ['colors', 'images']; // stored as JSON arrays

/** Makes sure colors/images always leave the model as real arrays, whatever the database driver returned. */
const normalise = row => (row ? { ...row, ...Object.fromEntries(LIST_COLUMNS.filter(k => k in row).map(k => [k, toList(row[k])])) } : null);

class ProductModel extends BaseModel {
  constructor() {
    super('products', ['product_name', 'product_category', 'product_type', 'material', 'colors', 'images', 'current_stock',
      'sales_price', 'sales_tax', 'purchase_price', 'purchase_tax', 'published'], LIST_COLUMNS);
  }

  /** Always saves colors/images as ONE JSON array (never a string inside a string). */
  _values(data) {
    return this.columns.map(k => (LIST_COLUMNS.includes(k) ? JSON.stringify(toList(data[k])) : data[k] ?? null));
  }

  async findAll(c) { return (await super.findAll(c)).map(normalise); }
  async findById(id, c) { return normalise(await super.findById(id, c)); }

  /** Storefront listing: published products only, with optional filters. */
  async listPublished({ category, type, material, color, min, max } = {}) {
    let sql = `SELECT id,product_name,product_category,product_type,material,colors,images,sales_price,sales_tax,current_stock
               FROM products WHERE published = 1`;
    const args = [];
    if (category) { sql += ' AND product_category = ?'; args.push(category); }
    if (type) { sql += ' AND product_type = ?'; args.push(type); }
    if (material) { sql += ' AND material = ?'; args.push(material); }
    if (color && color.trim()) {
      sql += ' AND JSON_CONTAINS(LOWER(CAST(colors AS CHAR)), JSON_QUOTE(LOWER(?)))';
      args.push(color.trim());
    }
    if (min) { sql += ' AND sales_price >= ?'; args.push(min); }
    if (max) { sql += ' AND sales_price <= ?'; args.push(max); }
    const [rows] = await pool.query(sql, args);
    return rows.map(normalise);
  }

  // async findPublishedById(id) {
  //   const [[row]] = await pool.query('SELECT * FROM products WHERE id = ? AND published = 1', [id]);
  //   return normalise(row);
  // }
  async findPublishedById(id) {
    // Public endpoint: only storefront columns. Never expose purchase_price / purchase_tax to customers.
    const [[row]] = await pool.query(
      `SELECT id,product_name,product_category,product_type,material,colors,images,sales_price,sales_tax,current_stock
       FROM products WHERE id = ? AND published = 1`, [id]);
    return normalise(row);
  }

  /** Row lock, used while changing stock inside a transaction. */
  async lockById(id, c) {
    const [[row]] = await c.query('SELECT * FROM products WHERE id = ? FOR UPDATE', [id]);
    return row || null;
  }

  async adjustStock(id, delta, c) {
    await c.query('UPDATE products SET current_stock = current_stock + ? WHERE id = ?', [delta, id]);
  }

  async setPublished(id, published) {
    await pool.query('UPDATE products SET published = ? WHERE id = ?', [published ? 1 : 0, id]);
  }
}

module.exports = new ProductModel();