CREATE DATABASE IF NOT EXISTS casamento_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE casamento_db;

-- Tabela de Grupos / Famílias (Convites)
CREATE TABLE IF NOT EXISTS invites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    token VARCHAR(50) NOT NULL UNIQUE,
    group_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Tabela de Convidados Individuais
CREATE TABLE IF NOT EXISTS guests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invite_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    confirmed TINYINT DEFAULT NULL, -- NULL: Pendente, 1: Confirmado, 0: Ausente
    FOREIGN KEY (invite_id) REFERENCES invites(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- NOVA: Tabela de Mensagens
CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invite_id INT DEFAULT NULL,
    author VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (invite_id) REFERENCES invites(id) ON DELETE SET NULL
) ENGINE=InnoDB;