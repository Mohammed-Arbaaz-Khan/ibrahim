CREATE DATABASE IF NOT EXISTS fertilizer_db;
USE fertilizer_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  location VARCHAR(255),
  area DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS crops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  n_requirement INT,
  p_requirement INT,
  k_requirement INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recommendations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  crop_name VARCHAR(100),
  soil_ph DECIMAL(4,2),
  soil_n INT,
  soil_p INT,
  soil_k INT,
  growth_stage VARCHAR(50),
  fertilizer_type VARCHAR(100),
  quantity DECIMAL(10,2),
  timing VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  recommendation_id INT,
  feedback TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (recommendation_id) REFERENCES recommendations(id)
);

INSERT INTO crops (name, n_requirement, p_requirement, k_requirement) VALUES
('Wheat', 120, 60, 40),
('Rice', 100, 50, 50),
('Corn', 150, 70, 60),
('Tomato', 100, 80, 100),
('Potato', 110, 50, 80),
('Cotton', 140, 60, 50);

INSERT INTO users (username, password, role) VALUES
('admin', 'admin123', 'admin');
