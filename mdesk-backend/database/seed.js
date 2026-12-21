const bcrypt = require('bcryptjs');
const { tx, pool } = require('../src/config/db');
const contactModel = require('../src/models/contact.model');
const userModel = require('../src/models/user.model');
const paymentTermModel = require('../src/models/paymentTerm.model');
const productModel = require('../src/models/product.model');

(async () => {
  await tx(async (c) => {
    // 1. Admin Contact
    const [existingContacts] = await c.query(
      'SELECT id FROM contacts WHERE email = ? LIMIT 1',
      ['admin@mdesk.com']
    );

    let contactId;
    if (existingContacts.length > 0) {
      contactId = existingContacts[0].id;
      console.log('Admin contact already exists, skipping.');
    } else {
      contactId = await contactModel.create(
        { name: 'Admin', type: 'both', email: 'admin@mdesk.com' },
        c
      );
      console.log('Admin contact created.');
    }

    // 2. Admin User
    const [existingUsers] = await c.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      ['admin@mdesk.com']
    );

    if (existingUsers.length === 0) {
      await userModel.create(
        {
          name: 'Admin',
          role: 'internal',
          email: 'admin@mdesk.com',
          password_hash: await bcrypt.hash('admin123', 10),
          contact_id: contactId,
        },
        c
      );
      console.log('Admin user created.');
    } else {
      console.log('Admin user already exists, skipping.');
    }

    // 3. Payment Terms
    const defaultTerms = [
      {
        name: 'Immediate Payment',
        due_days: 0,
        early_payment_discount: 0,
      },
      {
        name: '15 days',
        due_days: 15,
        early_payment_discount: 1,
        discount_percentage: 2,
        discount_days: 10,
        early_pay_discount_computation: 'base_amount',
      },
    ];

    for (const term of defaultTerms) {
      const [existingTerms] = await c.query(
        'SELECT id FROM payment_terms WHERE name = ? LIMIT 1',
        [term.name]
      );

      if (existingTerms.length === 0) {
        await paymentTermModel.create(term, c);
        console.log(`Payment term "${term.name}" created.`);
      } else {
        console.log(`Payment term "${term.name}" already exists, skipping.`);
      }
    }

    // 4. Sample Products
    const shirtBase = {
      product_category: 'men',
      product_type: 'shirt',
      material: 'cotton',
      colors: ['white', 'blue'],
      images: [],
      current_stock: 50,
      sales_price: 999,
      sales_tax: 5,
      purchase_price: 600,
      purchase_tax: 5,
      published: 1,
    };

    const defaultProducts = [
      { ...shirtBase, product_name: 'Classic Cotton Shirt' },
      {
        ...shirtBase,
        product_name: 'Printed Kurta',
        product_category: 'women',
        product_type: 'kurta',
        colors: ['red'],
        current_stock: 30,
        sales_price: 1499,
        purchase_price: 900,
      },
    ];

    for (const product of defaultProducts) {
      const [existingProducts] = await c.query(
        'SELECT id FROM products WHERE product_name = ? LIMIT 1',
        [product.product_name]
      );

      if (existingProducts.length === 0) {
        await productModel.create(product, c);
        console.log(`Product "${product.product_name}" created.`);
      } else {
        console.log(`Product "${product.product_name}" already exists, skipping.`);
      }
    }
  });

  console.log('Seed finished. Login: admin@mdesk.com / admin123');
  await pool.end();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});