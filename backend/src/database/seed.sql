-- =============================================================================
-- GRANOTEC — Seed data (Phase 3)
-- Prerequisite: run schema.sql first.
-- Default password for all users: Password123!
-- bcrypt hash (cost 10): $2b$10$1gXiYJOHp08sN2XbUBytyuTGKVA953uySqmdOhhhwpnWao3tyUDYG
-- =============================================================================

USE granotec;
GO

DECLARE @passwordHash NVARCHAR(255) = N'$2b$10$1gXiYJOHp08sN2XbUBytyuTGKVA953uySqmdOhhhwpnWao3tyUDYG';

-- ---------------------------------------------------------------------------
-- users (one per role)
-- ---------------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.users WHERE email = N'client@granotec.local')
BEGIN
    INSERT INTO dbo.users (name, email, password_hash, role) VALUES
        (N'Client User',       N'client@granotec.local',       @passwordHash, N'CLIENT'),
        (N'Coordinator User', N'coordinator@granotec.local', @passwordHash, N'COORDINATOR'),
        (N'Weigher User',     N'weigher@granotec.local',     @passwordHash, N'WEIGHER'),
        (N'Supervisor User',  N'supervisor@granotec.local',  @passwordHash, N'SUPERVISOR');
END
GO

-- ---------------------------------------------------------------------------
-- clients (linked to CLIENT user)
-- ---------------------------------------------------------------------------
DECLARE @clientUserId INT = (SELECT id FROM dbo.users WHERE email = N'client@granotec.local');

IF @clientUserId IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM dbo.clients WHERE company_name = N'Agro Norte S.A.')
BEGIN
    INSERT INTO dbo.clients (user_id, company_name) VALUES
        (@clientUserId, N'Agro Norte S.A.'),
        (@clientUserId, N'Cereales del Sur Ltda.'),
        (@clientUserId, N'Molinos del Valle S.A.');
END
GO

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.products WHERE name = N'Yellow Corn')
BEGIN
    INSERT INTO dbo.products (name, type) VALUES
        (N'Yellow Corn', N'corn'),
        (N'Soybean',     N'soybean'),
        (N'Malt',        N'malt'),
        (N'White Rice',  N'rice');
END
GO

-- ---------------------------------------------------------------------------
-- facilities (silos + warehouses)
-- ---------------------------------------------------------------------------
IF NOT EXISTS (SELECT 1 FROM dbo.facilities WHERE code = N'S-01')
BEGIN
    INSERT INTO dbo.facilities (code, type) VALUES
        (N'S-01', N'SILO'),
        (N'S-02', N'SILO'),
        (N'S-03', N'SILO'),
        (N'W-01', N'WAREHOUSE'),
        (N'W-02', N'WAREHOUSE'),
        (N'W-03', N'WAREHOUSE');
END
GO

-- ---------------------------------------------------------------------------
-- inventory_entries (each client: >= 5,000 MT on two products)
-- ---------------------------------------------------------------------------
DECLARE @cornId    INT = (SELECT id FROM dbo.products WHERE name = N'Yellow Corn');
DECLARE @soybeanId INT = (SELECT id FROM dbo.products WHERE name = N'Soybean');
DECLARE @maltId    INT = (SELECT id FROM dbo.products WHERE name = N'Malt');
DECLARE @riceId    INT = (SELECT id FROM dbo.products WHERE name = N'White Rice');

DECLARE @client1Id INT = (SELECT id FROM dbo.clients WHERE company_name = N'Agro Norte S.A.');
DECLARE @client2Id INT = (SELECT id FROM dbo.clients WHERE company_name = N'Cereales del Sur Ltda.');
DECLARE @client3Id INT = (SELECT id FROM dbo.clients WHERE company_name = N'Molinos del Valle S.A.');

IF NOT EXISTS (SELECT 1 FROM dbo.inventory_entries)
   AND @client1Id IS NOT NULL
   AND @client2Id IS NOT NULL
   AND @client3Id IS NOT NULL
BEGIN
    INSERT INTO dbo.inventory_entries (client_id, product_id, quantity_mt, entry_date, notes) VALUES
        -- Agro Norte: corn + soybean
        (@client1Id, @cornId,    8000.000, CAST(GETUTCDATE() AS DATE), N'Initial stock — corn'),
        (@client1Id, @soybeanId, 6000.000, CAST(GETUTCDATE() AS DATE), N'Initial stock — soybean'),
        -- Cereales del Sur: corn + malt
        (@client2Id, @cornId, 5000.000, CAST(GETUTCDATE() AS DATE), N'Initial stock — corn'),
        (@client2Id, @maltId, 7500.000, CAST(GETUTCDATE() AS DATE), N'Initial stock — malt'),
        -- Molinos del Valle: soybean + rice
        (@client3Id, @soybeanId, 5500.000, CAST(GETUTCDATE() AS DATE), N'Initial stock — soybean'),
        (@client3Id, @riceId,    5000.000, CAST(GETUTCDATE() AS DATE), N'Initial stock — rice');
END
GO
