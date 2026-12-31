CREATE DATABASE IF NOT EXISTS mdesk;
USE mdesk;

CREATE TABLE contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  type ENUM('customer','vendor','both') NOT NULL DEFAULT 'customer',
  email VARCHAR(120), mobile VARCHAR(20),
  city VARCHAR(60), state VARCHAR(60), pincode VARCHAR(10)
) ENGINE=InnoDB;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  role ENUM('internal','portal') NOT NULL DEFAULT 'portal',
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  mobile VARCHAR(20), city VARCHAR(60), state VARCHAR(60), pincode VARCHAR(10),
  contact_id INT NOT NULL,
  FOREIGN KEY (contact_id) REFERENCES contacts(id)
) ENGINE=InnoDB;

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(150) NOT NULL,
  product_category VARCHAR(30) NOT NULL,   -- men/women/children
  product_type VARCHAR(40) NOT NULL,       -- shirt/pant/kurta...
  material VARCHAR(40),
  colors JSON, images JSON,
  current_stock INT NOT NULL DEFAULT 0,
  sales_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  sales_tax DECIMAL(5,2) NOT NULL DEFAULT 0,
  purchase_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  purchase_tax DECIMAL(5,2) NOT NULL DEFAULT 0,
  published TINYINT(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE payment_terms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  due_days INT NOT NULL DEFAULT 0,
  early_payment_discount TINYINT(1) NOT NULL DEFAULT 0,
  discount_percentage DECIMAL(5,2),
  discount_days INT,
  early_pay_discount_computation ENUM('base_amount','total_amount')
) ENGINE=InnoDB;

CREATE TABLE discount_offers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  discount_percentage DECIMAL(5,2) NOT NULL,
  start_date DATE NOT NULL, end_date DATE NOT NULL,
  available_on ENUM('sales','website') NOT NULL
) ENGINE=InnoDB;

CREATE TABLE coupons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  offer_id INT NOT NULL,
  code VARCHAR(40) NOT NULL UNIQUE,
  expiration_date DATE NOT NULL,
  status ENUM('unused','used') NOT NULL DEFAULT 'unused',
  contact_id INT NULL,
  FOREIGN KEY (offer_id) REFERENCES discount_offers(id) ON DELETE CASCADE,
  FOREIGN KEY (contact_id) REFERENCES contacts(id)
) ENGINE=InnoDB;

CREATE TABLE sale_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  number VARCHAR(20),
  contact_id INT NOT NULL,
  payment_term_id INT NOT NULL,
  coupon_id INT NULL,
  order_date DATE NOT NULL,
  status ENUM('draft','confirmed','cancelled') NOT NULL DEFAULT 'draft',
  source ENUM('backend','website') NOT NULL DEFAULT 'backend',
  subtotal DECIMAL(12,2), discount_total DECIMAL(12,2), tax_total DECIMAL(12,2), total DECIMAL(12,2),
  FOREIGN KEY (contact_id) REFERENCES contacts(id),
  FOREIGN KEY (payment_term_id) REFERENCES payment_terms(id),
  FOREIGN KEY (coupon_id) REFERENCES coupons(id)
) ENGINE=InnoDB;

CREATE TABLE sale_order_lines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL, product_id INT NOT NULL, color VARCHAR(40) NULL,
  qty INT NOT NULL, unit_price DECIMAL(12,2) NOT NULL, tax_pct DECIMAL(5,2) NOT NULL,
  line_base DECIMAL(12,2), line_tax DECIMAL(12,2),
  FOREIGN KEY (order_id) REFERENCES sale_orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

CREATE TABLE purchase_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  number VARCHAR(20),
  contact_id INT NOT NULL,
  order_date DATE NOT NULL,
  status ENUM('draft','confirmed','cancelled') NOT NULL DEFAULT 'draft',
  subtotal DECIMAL(12,2), tax_total DECIMAL(12,2), total DECIMAL(12,2),
  FOREIGN KEY (contact_id) REFERENCES contacts(id)
) ENGINE=InnoDB;

CREATE TABLE purchase_order_lines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL, product_id INT NOT NULL, color VARCHAR(40) NULL,
  qty INT NOT NULL, unit_price DECIMAL(12,2) NOT NULL, tax_pct DECIMAL(5,2) NOT NULL,
  line_base DECIMAL(12,2), line_tax DECIMAL(12,2),
  FOREIGN KEY (order_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

CREATE TABLE invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  number VARCHAR(20),
  type ENUM('customer','vendor') NOT NULL,
  contact_id INT NOT NULL,
  so_id INT NULL, po_id INT NULL,
  payment_term_id INT NULL,
  invoice_date DATE NOT NULL, due_date DATE NOT NULL,
  subtotal DECIMAL(12,2), discount_total DECIMAL(12,2), tax_total DECIMAL(12,2), total DECIMAL(12,2),
  early_discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  amount_paid DECIMAL(12,2) NOT NULL DEFAULT 0,
  status ENUM('posted','partial','paid') NOT NULL DEFAULT 'posted',
  UNIQUE KEY uq_so (so_id), UNIQUE KEY uq_po (po_id),
  FOREIGN KEY (contact_id) REFERENCES contacts(id),
  FOREIGN KEY (so_id) REFERENCES sale_orders(id),
  FOREIGN KEY (po_id) REFERENCES purchase_orders(id)
) ENGINE=InnoDB;

CREATE TABLE invoice_lines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL, product_id INT NOT NULL, product_name VARCHAR(150), color VARCHAR(40) NULL,
  qty INT, unit_price DECIMAL(12,2), tax_pct DECIMAL(5,2), line_base DECIMAL(12,2), line_tax DECIMAL(12,2),
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL, contact_id INT NOT NULL,
  type ENUM('inbound','outbound') NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  method VARCHAR(30), payment_date DATE NOT NULL,
  gateway_ref VARCHAR(80) UNIQUE,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id)
) ENGINE=InnoDB;

-- website payment that arrives before an invoice exists (Automatic Invoicing = false)
CREATE TABLE website_payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  so_id INT NOT NULL, contact_id INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL, method VARCHAR(30),
  gateway_ref VARCHAR(80) UNIQUE, payment_date DATE NOT NULL,
  FOREIGN KEY (so_id) REFERENCES sale_orders(id)
) ENGINE=InnoDB;

CREATE TABLE stock_moves (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL, qty_change INT NOT NULL,
  ref_type VARCHAR(20), ref_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

CREATE TABLE settings (
  `key` VARCHAR(50) PRIMARY KEY, value VARCHAR(100)
) ENGINE=InnoDB;
INSERT INTO settings VALUES ('automatic_invoicing','true');
