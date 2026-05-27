const pool = require("../services/db");

const bcrypt = require("bcrypt");
const saltRounds = 10;

const callback = (error, results, fields) => {
    if (error) {
        console.error("Error creating tables:", error);
    } else {
        console.log("Tables created successfully");
    }
    process.exit();
}

bcrypt.hash('1234', saltRounds, (error, hash) => {
    if (error) {
        console.error("Error hashing password:", error);
    } else {
        console.log("Hashed password:", hash);

        const SQLSTATEMENT = `

-- Drop tables in correct order (reverse of creation due to foreign keys)
DROP TABLE IF EXISTS RefreshToken;
DROP TABLE IF EXISTS Duel;
DROP TABLE IF EXISTS DailyStreak;
DROP TABLE IF EXISTS CrewMember;
DROP TABLE IF EXISTS Crew;
DROP TABLE IF EXISTS UserAchievement;
DROP TABLE IF EXISTS Achievement;
DROP TABLE IF EXISTS Transaction;
DROP TABLE IF EXISTS UserEquippedCyberware;
DROP TABLE IF EXISTS UserCyberware;
DROP TABLE IF EXISTS Cyberware;
DROP TABLE IF EXISTS CyberwareCategory;
DROP TABLE IF EXISTS UserCompletion;
DROP TABLE IF EXISTS WellnessChallenge;
DROP TABLE IF EXISTS GigDifficulty;
DROP TABLE IF EXISTS StreetCredLevel;
DROP TABLE IF EXISTS User;

-- ==================================================
-- CORE TABLES
-- ==================================================

-- ============================================
-- 1. USER TABLE (EDGERUNNER)
-- ============================================
CREATE TABLE User(
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password TEXT NOT NULL,
    points INT DEFAULT 0,
    total_points_earned INT DEFAULT 0,
    profile_picture VARCHAR(500) DEFAULT 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/david_1.png',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 2. REFRESH TOKEN TABLE (For Remember Me)
-- ============================================
CREATE TABLE RefreshToken (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    token TEXT NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 3. STREET CRED LEVEL TABLE (Ranking System)
-- ============================================
CREATE TABLE StreetCredLevel(
    id INT PRIMARY KEY AUTO_INCREMENT,
    level_name VARCHAR(100) NOT NULL, 
    min_points INT NOT NULL,
    max_points INT,
    level_description TEXT
);

-- ============================================
-- 4. GIG DIFFICULTY TABLE (Challenge Tiers)
-- ============================================
CREATE TABLE IF NOT EXISTS GigDifficulty (
    id INT PRIMARY KEY AUTO_INCREMENT,
    difficulty_name VARCHAR(50) NOT NULL,
    point_multiplier DECIMAL(3,2) DEFAULT 1.00,
    description TEXT
);

-- ============================================
-- 5. WELLNESS CHALLENGE TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS WellnessChallenge (
    id INT PRIMARY KEY AUTO_INCREMENT,
    description TEXT NOT NULL,
    creator_id INT NOT NULL,
    points INT NOT NULL,
    difficulty_id INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 6. USER COMPLETION TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS UserCompletion (
    id INT PRIMARY KEY AUTO_INCREMENT,
    challenge_id INT NOT NULL,
    user_id INT NOT NULL,
    details TEXT,
    completion_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 7. CYBERWARE CATEGORY TABLE (Equipment Slots)
-- ============================================
CREATE TABLE IF NOT EXISTS CyberwareCategory (
    id INT PRIMARY KEY AUTO_INCREMENT,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
);

-- ============================================
-- 8. CYBERWARE TABLE (Shop Items)
-- ============================================
CREATE TABLE IF NOT EXISTS Cyberware (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    cost INT NOT NULL,
    rarity ENUM('Common', 'Uncommon', 'Rare', 'Epic', 'Legendary') DEFAULT 'Common',
    effect TEXT,
    category_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 9. USER CYBERWARE TABLE (Inventory)
-- ============================================
CREATE TABLE IF NOT EXISTS UserCyberware (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    cyberware_id INT NOT NULL,
    purchased_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 10. USER EQUIPPED CYBERWARE TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS UserEquippedCyberware (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    cyberware_id INT NOT NULL,
    equipped_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 11. TRANSACTION TABLE (Purchase History)
-- ============================================
CREATE TABLE IF NOT EXISTS Transaction (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    cyberware_id INT NOT NULL,
    cost INT NOT NULL,
    transaction_type ENUM('PURCHASE', 'REFUND') DEFAULT 'PURCHASE',
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 12. DUEL TABLE (Battle History)
-- ============================================
CREATE TABLE IF NOT EXISTS Duel (
    id INT PRIMARY KEY AUTO_INCREMENT,
    player1_id INT NOT NULL,
    player2_id INT NOT NULL,
    winner_id INT NOT NULL,
    battle_log TEXT NOT NULL,
    points_awarded INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 13. ACHIEVEMENT TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS Achievement (
    id INT PRIMARY KEY AUTO_INCREMENT,
    achievement_name VARCHAR(255) NOT NULL,
    description TEXT,
    requirement_type VARCHAR(100),
    requirement_value INT,
    points_reward INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 14. USER ACHIEVEMENT TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS UserAchievement (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    achievement_id INT NOT NULL,
    unlocked_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 15. CREW TABLE (Gang System)
-- ============================================
CREATE TABLE IF NOT EXISTS Crew (
    id INT PRIMARY KEY AUTO_INCREMENT,
    crew_name VARCHAR(255) NOT NULL UNIQUE,
    leader_id INT NOT NULL,
    crew_description TEXT,
    total_crew_points INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 16. CREW MEMBER TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS CrewMember (
    id INT PRIMARY KEY AUTO_INCREMENT,
    crew_id INT NOT NULL,
    user_id INT NOT NULL,
    role ENUM('LEADER', 'MEMBER') DEFAULT 'MEMBER',
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    contribution_points INT DEFAULT 0
);

-- ============================================
-- 17. DAILY STREAK TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS DailyStreak (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL UNIQUE,
    current_streak INT DEFAULT 0,
    longest_streak INT DEFAULT 0,
    last_activity_date DATE
);

-- ============================================
-- ============================================
-- INSERT SAMPLE DATA
-- ============================================

-- Insert Users (WITH EMAIL AND PASSWORD NOW)
INSERT INTO User (id, username, email, password, points, total_points_earned, profile_picture) VALUES
(1, 'V', 'v@nightcity.net', '${hash}', 1000, 1000, 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/V.png'),
(2, 'Johnny_Silverhand', 'johnny@samurai.band', '${hash}', 750, 2500, 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/Johnny_Silverhand.png'),
(3, 'Panam_Palmer', 'panam@aldecaldos.nomad', '${hash}', 500, 1200, 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/Panam_Palmer.png'),
(4, 'Judy_Alvarez', 'judy@lizziebar.nc', '${hash}', 300, 800, 'https://raw.githubusercontent.com/austinleesj/BED-CA2-images/main/Judy_Alvarez.png');

-- Insert Street Cred Levels
INSERT INTO StreetCredLevel (id, level_name, min_points, max_points, level_description) VALUES
(1, 'Bronze Merc', 0, 99, 'Just starting out in Night City'),
(2, 'Silver Merc', 100, 499, 'Making a name for yourself'),
(3, 'Gold Merc', 500, 999, 'Recognized edgerunner'),
(4, 'Platinum Merc', 1000, 2499, 'Elite operator'),
(5, 'Diamond Merc', 2500, 4999, 'Legend of Night City'),
(6, 'Chrome God', 5000, NULL, 'Immortal in chrome and legend');

-- Insert Gig Difficulties
INSERT INTO GigDifficulty (id, difficulty_name, point_multiplier, description) VALUES
(1, 'Easy', 1.00, 'Beginner-friendly challenges'),
(2, 'Medium', 1.50, 'Standard contracts'),
(3, 'Hard', 2.00, 'Dangerous missions'),
(4, 'Extreme', 3.00, 'Life-threatening operations');

-- Insert Wellness Challenges
INSERT INTO WellnessChallenge (id, description, creator_id, points, difficulty_id) VALUES
(1, 'Complete 10 push-ups', 1, 50, 1),
(2, 'Run 5 kilometers', 1, 100, 2),
(3, 'Meditate for 30 minutes', 2, 75, 1),
(4, 'Sleep 8 hours', 3, 80, 1),
(5, 'Drink 2 liters of water', 4, 60, 1),
(6, 'Complete a HIIT workout', 1, 150, 3);

-- Insert Cyberware Categories
INSERT INTO CyberwareCategory (id, category_name, description) VALUES
(1, 'Optics', 'Visual enhancement systems'),
(2, 'Arms', 'Upper body augmentations'),
(3, 'Legs', 'Lower body enhancements'),
(4, 'Neural', 'Brain and nervous system upgrades'),
(5, 'Dermal', 'Skin and armor modifications');

-- Insert Cyberware Items
INSERT INTO Cyberware (id, name, description, cost, rarity, effect, category_id) VALUES
(1, 'Kiroshi Optics Mk.3', 'Basic optical enhancement', 200, 'Common', 'Zoom +50%', 1),
(2, 'Kiroshi Optics Mk.4', 'Advanced optical systems', 500, 'Uncommon', 'Night vision + Zoom 100%', 1),
(3, 'Subdermal Armor', 'Synthetic skin weave', 300, 'Common', 'Armor +15', 5),
(4, 'Gorilla Arms', 'Powerful hydraulic arms', 450, 'Uncommon', 'Melee damage +30%', 2),
(5, 'Mantis Blades', 'Retractable forearm blades', 800, 'Rare', 'Melee damage +50%, Speed +10%', 2),
(6, 'Reinforced Tendons', 'Enhanced leg actuators', 350, 'Common', 'Jump height +100%', 3),
(7, 'Fortified Ankles', 'Reinforced ankle joints', 600, 'Uncommon', 'Fall damage immunity', 3),
(8, 'Kerenzikov', 'Nervous system booster', 1000, 'Rare', 'Reflex speed +40%', 4),
(9, 'Sandevistan', 'Military-grade reflex booster', 1500, 'Epic', 'Time dilation effect', 4),
(10, 'Biomonitor', 'Advanced health monitoring', 250, 'Common', 'Health regen +5/sec', 5),
(11, 'Second Heart', 'Synthetic cardiac implant', 1200, 'Epic', 'Revive once when HP = 0', 5),
(12, 'Projectile Launch System', 'Wrist-mounted launcher', 900, 'Rare', 'Explosive damage capability', 2),
(13, 'Charge Jump', 'Explosive leg enhancement', 700, 'Uncommon', 'Super jump + shockwave', 3),
(14, 'Pain Editor', 'Neural pain suppression', 800, 'Rare', 'Damage resistance +25%', 4),
(15, 'Optical Camo', 'Active camouflage system', 2000, 'Legendary', 'Invisibility for 15 seconds', 5);

-- Insert Sample User Cyberware (Inventory)
INSERT INTO UserCyberware (user_id, cyberware_id) VALUES
(1, 1),
(1, 4),
(2, 2),
(2, 5),
(3, 3);

-- Insert Sample Equipped Cyberware
INSERT INTO UserEquippedCyberware (user_id, cyberware_id) VALUES
(1, 1),
(2, 5);

-- Insert Sample Transactions
INSERT INTO Transaction (user_id, cyberware_id, cost, transaction_type) VALUES
(1, 1, 200, 'PURCHASE'),
(1, 4, 450, 'PURCHASE'),
(2, 2, 500, 'PURCHASE');

-- Insert Achievements
INSERT INTO Achievement (id, achievement_name, description, requirement_type, requirement_value, points_reward) VALUES
(1, 'First Steps', 'Complete your first wellness challenge', 'challenges_completed', 1, 50),
(2, 'Dedicated', 'Maintain a 7-day streak', 'streak_days', 7, 100),
(3, 'Shopaholic', 'Purchase 5 cyberware items', 'cyberware_owned', 5, 75),
(4, 'Chrome Collector', 'Own 10 cyberware items', 'cyberware_owned', 10, 150),
(5, 'Team Player', 'Join a crew', 'crew_joined', 1, 50),
(6, 'Leader', 'Create a crew', 'crew_created', 1, 100),
(7, 'Overachiever', 'Unlock 5 achievements', 'achievements_unlocked', 5, 200),
(8, 'Point Hoarder', 'Earn 1000 total points', 'total_points', 1000, 100),
(9, 'Street Legend', 'Reach Diamond Merc rank', 'street_cred_level', 5, 300),
(10, 'Chrome God', 'Reach maximum rank', 'street_cred_level', 6, 500);

-- Insert Sample User Achievements
INSERT INTO UserAchievement (user_id, achievement_id) VALUES
(1, 1),
(2, 1),
(2, 8);

-- Insert Crews
INSERT INTO Crew (id, crew_name, leader_id, crew_description, total_crew_points) VALUES
(1, 'Afterlife Legends', 1, 'Elite fixers and edgerunners', 1750),
(2, 'Aldecaldos', 3, 'Nomad family watching each others backs', 500),
(3, 'Mox Warriors', 4, 'Protecting those who cant protect themselves', 300);

-- Insert Crew Members
INSERT INTO CrewMember (crew_id, user_id, role, contribution_points) VALUES
(1, 1, 'LEADER', 1000),
(1, 2, 'MEMBER', 750),
(2, 3, 'LEADER', 500),
(3, 4, 'LEADER', 300);

-- Insert Sample Daily Streaks
INSERT INTO DailyStreak (user_id, current_streak, longest_streak, last_activity_date) VALUES
(1, 5, 10, CURDATE()),
(2, 0, 7, DATE_SUB(CURDATE(), INTERVAL 3 DAY));

`;

        pool.query(SQLSTATEMENT, (error, results, fields) => {
            if (error) {
                console.error("Error creating tables:", error);
            } else {
                console.log("Tables created successfully! 17 tables ready for Night City (CA2 Edition).");
            }
            process.exit();
        });
    }
});