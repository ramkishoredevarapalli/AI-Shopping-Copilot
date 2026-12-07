CREATE DATABASE IF NOT EXISTS ai_mobile_store CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE ai_mobile_store;
CREATE TABLE products (id BIGINT PRIMARY KEY AUTO_INCREMENT, brand VARCHAR(60) NOT NULL, model_name VARCHAR(120) NOT NULL, description TEXT, processor VARCHAR(120), gpu VARCHAR(120), display_type VARCHAR(80), display_size DECIMAL(3,1), refresh_rate SMALLINT, rear_camera VARCHAR(255), front_camera VARCHAR(255), battery_mah INT, charging_watts INT, operating_system VARCHAR(80), software_support VARCHAR(255), image_url VARCHAR(500), spec_source_url VARCHAR(500) NOT NULL, last_verified_date DATE NOT NULL, gaming_benchmark DECIMAL(6,2), camera_benchmark DECIMAL(6,2), battery_benchmark DECIMAL(6,2), UNIQUE KEY uq_product (brand, model_name), INDEX idx_brand (brand));
CREATE TABLE product_variants (id BIGINT PRIMARY KEY AUTO_INCREMENT, product_id BIGINT NOT NULL, ram_gb SMALLINT, storage_gb INT NOT NULL, current_price DECIMAL(12,2) NOT NULL, original_price DECIMAL(12,2), currency CHAR(3) NOT NULL DEFAULT 'INR', availability VARCHAR(30) NOT NULL DEFAULT 'unknown', price_source_url VARCHAR(500) NOT NULL, price_verified_at TIMESTAMP NOT NULL, CONSTRAINT fk_variant_product FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE, CONSTRAINT ck_positive_price CHECK(current_price > 0), CONSTRAINT ck_positive_memory CHECK((ram_gb IS NULL OR ram_gb > 0) AND storage_gb > 0), UNIQUE KEY uq_variant(product_id, ram_gb, storage_gb), INDEX idx_price(current_price), INDEX idx_variant_product(product_id));

CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE user_sessions (
  token_hash CHAR(64) PRIMARY KEY,
  user_id BIGINT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_session_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_session_expiry(expires_at),
  INDEX idx_session_user(user_id)
);
