CREATE DATABASE IF NOT EXISTS ai_image_detector;
USE ai_image_detector;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS analysis_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    image_name VARCHAR(255) NOT NULL,
    classification_result ENUM('Real', 'AI-Generated') NOT NULL,
    confidence_score DECIMAL(5, 2) NOT NULL,
    model_version VARCHAR(50) DEFAULT 'ResNet-50-v1',
    analysis_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    preprocessing_time_ms DECIMAL(8, 2) DEFAULT 0.00,
    inference_time_ms DECIMAL(8, 2) DEFAULT 0.00,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_records (user_id, analysis_datetime DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;