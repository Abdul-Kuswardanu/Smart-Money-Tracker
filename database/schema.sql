-- Smart Money Tracker MySQL DDL Schema
-- Simpan file ini di folder database/schema.sql

CREATE DATABASE IF NOT EXISTS `smart_money_tracker`;
USE `smart_money_tracker`;

CREATE TABLE `transactions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL DEFAULT '1', -- Default 1 untuk simulasi single-user
  `amount` int(11) NOT NULL,
  `category` varchar(100) NOT NULL,
  `description` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
