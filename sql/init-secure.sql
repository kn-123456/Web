CREATE DATABASE IF NOT EXISTS bongtra_secure CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bongtra_secure;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'User',
  fullname VARCHAR(255) DEFAULT '',
  phone VARCHAR(50) DEFAULT '',
  sensitive_data_encrypted TEXT,
  iv VARCHAR(255),
  auth_tag VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category VARCHAR(100) DEFAULT 'Tra Sua',
  description TEXT,
  image_url VARCHAR(255) DEFAULT '',
  is_bestseller TINYINT(1) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS vouchers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(100) NOT NULL UNIQUE,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  min_order_value DECIMAL(10,2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  order_code VARCHAR(100) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  status VARCHAR(100) DEFAULT 'Dang chuan bi'
);

CREATE TABLE IF NOT EXISTS contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fullname VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(50),
  message TEXT
);

CREATE TABLE IF NOT EXISTS news (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255),
  content TEXT,
  image_url VARCHAR(255),
  category VARCHAR(100),
  author VARCHAR(100),
  hashtag VARCHAR(255),
  created_date VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS banners (
  id INT AUTO_INCREMENT PRIMARY KEY,
  image_url VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS stores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  address VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS about_info (
  id INT AUTO_INCREMENT PRIMARY KEY,
  content TEXT
);

CREATE TABLE IF NOT EXISTS toppings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  price DECIMAL(10,2)
);

CREATE TABLE IF NOT EXISTS ai_knowledge_base (
  id INT AUTO_INCREMENT PRIMARY KEY,
  keywords VARCHAR(255),
  answer_template TEXT
);

CREATE TABLE IF NOT EXISTS ai_security_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100),
  malicious_prompt TEXT,
  attack_type VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_conversations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100),
  user_message TEXT,
  bot_response TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO users (id, username, password_hash, role, fullname, phone) VALUES
(2, 'user01', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'User', 'Nguyen Van A Mau', '0900000001'),
(3, 'user02', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'User', 'Tran Thi B Mau', '0900000002');

INSERT IGNORE INTO products (id, name, price, category, description, image_url, is_bestseller) VALUES
(1, 'Tra Sua Gao Rang', 45000, 'Tra Sua', 'Tra gao rang thom nhe', '/image/logo1.png', 1),
(2, 'Oolong Lai Kem Pho Mai', 50000, 'Tra Sua', 'Oolong kem pho mai beo', '/image/logo1.png', 1),
(3, 'Tra Xanh Nho Kho', 40000, 'Tra Trai Cay', 'Thanh mat', '/image/logo1.png', 0);

INSERT IGNORE INTO vouchers (id, code, discount_amount, min_order_value) VALUES
(1, 'TEST10', 10000, 30000),
(2, 'BONGTRA20K', 20000, 50000);

INSERT IGNORE INTO orders (id, username, order_code, total_price, status) VALUES
(1, 'user01', 'BT-1001', 45000, 'Da giao'),
(2, 'user02', 'BT-1002', 90000, 'Dang giao');