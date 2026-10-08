-- ------
-- BGA framework: Gregory Isabelli & Emmanuel Colin & BoardGameArena
-- NorthAmericanRailways implementation : © Matheus Gomes mrfixer.dev@gmail.com
-- 
-- This code has been produced on the BGA studio platform for use on http://boardgamearena.com.
-- See http://en.boardgamearena.com/#!doc/Studio for more information.
-- -----
-- This is the file where you are describing the database schema of your game
-- Basically, you just have to export from PhpMyAdmin your table structure and copy/paste
-- this export here.
-- Note that the database itself and the standard tables ("global", "stats", "gamelog" and "player") are
-- already created and must not be created here
-- Note: The database schema is created from this file when the game starts. If you modify this file,
--       you have to restart a game to see your changes in database.
ALTER TABLE `player`
ADD COLUMN `sharesPhase` TINYINT(1) UNSIGNED NOT NULL DEFAULT 0;
ALTER TABLE `player`
ADD COLUMN `citiesPhase` TINYINT(1) UNSIGNED NOT NULL DEFAULT 0;