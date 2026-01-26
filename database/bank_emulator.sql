/**
 * Script SQL para Sistema de Banco Emulado
 * Base de datos: bank_emulator
 * Motor: MySQL 5.7+
 * Ruta: database/bank_emulator.sql
 */

-- Crear base de datos (opcional, comentar si ya existe)
CREATE DATABASE IF NOT EXISTS bank_emulator;
USE bank_emulator;

-- ============================================
-- Tabla: users_bank
-- Descripción: Almacena usuarios bancarios
-- ============================================
CREATE TABLE IF NOT EXISTS users_bank (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID único del usuario',
    username VARCHAR(50) NOT NULL UNIQUE COMMENT 'Nombre de usuario único',
    password_hash VARCHAR(255) NOT NULL COMMENT 'Contraseña hasheada (bcrypt)',
    balance DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT 'Saldo disponible',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última actualización',
    is_active BOOLEAN DEFAULT TRUE COMMENT 'Usuario activo o desactivado',
    INDEX idx_username (username),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabla de usuarios bancarios';

-- ============================================
-- Tabla: transactions
-- Descripción: Registra todas las transacciones
-- ============================================
CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID único de transacción',
    user_id INT NOT NULL COMMENT 'ID del usuario que realizó la transacción',
    amount DECIMAL(10,2) NOT NULL COMMENT 'Monto de la transacción',
    description VARCHAR(255) NOT NULL COMMENT 'Descripción de la transacción',
    status ENUM('success', 'failed', 'pending') DEFAULT 'pending' COMMENT 'Estado de la transacción',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha y hora de transacción',
    FOREIGN KEY (user_id) REFERENCES users_bank(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabla de transacciones bancarias';

-- ============================================
-- Tabla: user_sessions (Opcional)
-- Descripción: Rastrear sesiones activas
-- ============================================
CREATE TABLE IF NOT EXISTS user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'ID único de sesión',
    user_id INT NOT NULL COMMENT 'ID del usuario',
    session_token VARCHAR(255) NOT NULL UNIQUE COMMENT 'Token de sesión',
    ip_address VARCHAR(45) COMMENT 'Dirección IP del cliente',
    user_agent VARCHAR(500) COMMENT 'User Agent del navegador',
    logged_in_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de inicio de sesión',
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última actividad',
    expires_at TIMESTAMP COMMENT 'Expiración de la sesión',
    FOREIGN KEY (user_id) REFERENCES users_bank(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_token (session_token),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabla de sesiones de usuario';

-- ============================================
-- INSERCIÓN DE DATOS DE PRUEBA
-- ============================================

-- Usuarios de prueba (password: 123456 con hash simulado bcrypt)
-- Nota: En producción, usar bcrypt o similares para hashear contraseñas
INSERT INTO users_bank (username, password_hash, balance, is_active) VALUES
('admin1', '$2b$10$simulatedhash123456789012345678901234567890123456', 5000.00, TRUE) COMMENT 'Usuario admin1 con $5000 de saldo',
('admin2', '$2b$10$simulatedhash234567890123456789012345678901234567', 2500.50, TRUE) COMMENT 'Usuario admin2 con $2500.50 de saldo',
('testuser', '$2b$10$simulatedhash345678901234567890123456789012345678', 1200.75, TRUE) COMMENT 'Usuario de prueba con $1200.75 de saldo';

-- Transacciones de ejemplo (opcional, para demostración)
INSERT INTO transactions (user_id, amount, description, status) VALUES
(1, 150.00, 'Pago de servicio web', 'success'),
(1, 75.50, 'Suscripción mensual', 'success'),
(2, 200.00, 'Compra de producto', 'success'),
(2, 50.00, 'Pago cancelado por fondos insuficientes', 'failed'),
(3, 100.00, 'Pago de factura', 'success');

-- ============================================
-- VISTAS ÚTILES
-- ============================================

-- Vista: Balance actualizado por usuario
CREATE OR REPLACE VIEW v_user_balance AS
SELECT 
    u.id,
    u.username,
    u.balance,
    COALESCE(SUM(CASE WHEN t.status = 'success' THEN t.amount ELSE 0 END), 0) AS total_transactions,
    COUNT(CASE WHEN t.status = 'success' THEN 1 END) AS transaction_count,
    u.is_active,
    u.created_at
FROM users_bank u
LEFT JOIN transactions t ON u.id = t.user_id
GROUP BY u.id, u.username, u.balance, u.is_active, u.created_at;

-- Vista: Historial de transacciones con usuario
CREATE OR REPLACE VIEW v_transaction_history AS
SELECT 
    t.id,
    u.username,
    t.amount,
    t.description,
    t.status,
    t.created_at,
    u.balance
FROM transactions t
INNER JOIN users_bank u ON t.user_id = u.id
ORDER BY t.created_at DESC;

-- ============================================
-- PROCEDIMIENTOS ALMACENADOS
-- ============================================

-- Procedimiento: Procesar pago (simula transacción)
DELIMITER $$

CREATE PROCEDURE sp_process_payment(
    IN p_user_id INT,
    IN p_amount DECIMAL(10,2),
    IN p_description VARCHAR(255),
    OUT p_success BOOLEAN,
    OUT p_message VARCHAR(255)
)
BEGIN
    DECLARE v_balance DECIMAL(10,2);
    DECLARE v_user_exists BOOLEAN;
    
    -- Verificar que el usuario existe
    SELECT EXISTS(SELECT 1 FROM users_bank WHERE id = p_user_id) INTO v_user_exists;
    
    IF NOT v_user_exists THEN
        SET p_success = FALSE;
        SET p_message = 'Usuario no encontrado';
        LEAVE;
    END IF;
    
    -- Obtener balance actual
    SELECT balance INTO v_balance FROM users_bank WHERE id = p_user_id;
    
    -- Verificar fondos suficientes
    IF v_balance < p_amount THEN
        SET p_success = FALSE;
        SET p_message = CONCAT('Saldo insuficiente. Balance: $', v_balance);
        
        -- Registrar transacción fallida
        INSERT INTO transactions (user_id, amount, description, status)
        VALUES (p_user_id, p_amount, p_description, 'failed');
        LEAVE;
    END IF;
    
    -- Restar del balance
    UPDATE users_bank 
    SET balance = balance - p_amount 
    WHERE id = p_user_id;
    
    -- Registrar transacción exitosa
    INSERT INTO transactions (user_id, amount, description, status)
    VALUES (p_user_id, p_amount, p_description, 'success');
    
    SET p_success = TRUE;
    SET p_message = CONCAT('Pago de $', p_amount, ' procesado exitosamente');
END$$

DELIMITER ;

-- ============================================
-- ÍNDICES ADICIONALES PARA OPTIMIZACIÓN
-- ============================================

-- Índices para búsquedas comunes
ALTER TABLE users_bank ADD UNIQUE INDEX idx_username_unique (username);
ALTER TABLE transactions ADD INDEX idx_user_created (user_id, created_at DESC);
ALTER TABLE user_sessions ADD INDEX idx_user_expires (user_id, expires_at);

-- ============================================
-- CONFIGURACIÓN PARA INTEGRIDAD REFERENCIAL
-- ============================================

SET FOREIGN_KEY_CHECKS = 1;

-- Comentario final
-- Para conectarse desde Node.js, usa la siguiente cadena:
-- mysql://user:password@localhost/bank_emulator
-- O con pool de conexiones:
-- mysql2/promise con pool de conexiones recomendado para aplicaciones web
