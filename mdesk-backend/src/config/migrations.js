const { pool } = require('./db');

const COLOR_COLUMNS = [
  ['sale_order_lines', 'color'],
  ['purchase_order_lines', 'color'],
  ['invoice_lines', 'color'],
];

/** Add optional colour snapshots to existing databases before the API starts serving requests. */
async function migrate() {
  for (const [table, column] of COLOR_COLUMNS) {
    const [rows] = await pool.query(
      `SELECT 1 FROM information_schema.columns
       WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ? LIMIT 1`,
      [table, column],
    );
    if (!rows.length) await pool.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` VARCHAR(40) NULL`);
  }
}

module.exports = { migrate };
