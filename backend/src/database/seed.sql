-- =============================================================================
-- GRANOTEC — Datos semilla para desarrollo
-- Prerequisitos: correr primero schema.sql
-- Contraseña por defecto para todos los usuarios: Password123!
-- bcrypt hash (cost 10): $2b$10$1gXiYJOHp08sN2XbUBytyuTGKVA953uySqmdOhhhwpnWao3tyUDYG
-- =============================================================================

USE granotec;
GO

DECLARE @passwordHash NVARCHAR(255) = N'$2b$10$1gXiYJOHp08sN2XbUBytyuTGKVA953uySqmdOhhhwpnWao3tyUDYG';

-- ---------------------------------------------------------------------------
-- usuarios (uno por rol)
-- ---------------------------------------------------------------------------
IF NOT EXISTS (SELECT 1
FROM dbo.users
WHERE email = N'cliente@granotec.local')
BEGIN
    INSERT INTO dbo.users
        (name, email, password_hash, role)
    VALUES
        (N'Client User', N'cliente@granotec.local', @passwordHash, N'CLIENT'),
        (N'Coordinator User', N'coordinatdor@granotec.local', @passwordHash, N'COORDINATOR'),
        (N'Weigher User', N'pesador@granotec.local', @passwordHash, N'WEIGHER'),
        (N'Supervisor User', N'supervisor@granotec.local', @passwordHash, N'SUPERVISOR');
END
GO

-- ---------------------------------------------------------------------------
-- clientes
-- ---------------------------------------------------------------------------
DECLARE @clientUserId INT = (SELECT id
FROM dbo.users
WHERE email = N'cliente@granotec.local');

IF @clientUserId IS NOT NULL
    AND NOT EXISTS (SELECT 1
    FROM dbo.clients
    WHERE company_name = N'Agro Norte S.A.')
BEGIN
    INSERT INTO dbo.clients
        (user_id, company_name)
    VALUES
        (@clientUserId, N'Agro Norte S.A.'),
        (@clientUserId, N'Cereales del Sur Ltda.'),
        (@clientUserId, N'Molinos del Valle S.A.');
END
GO

-- ---------------------------------------------------------------------------
-- productos
-- ---------------------------------------------------------------------------
IF NOT EXISTS (SELECT 1
FROM dbo.products
WHERE name = N'Maiz amarillo')
BEGIN
    INSERT INTO dbo.products
        (name, type)
    VALUES
        (N'Maiz amarillo', N'corn'),
        (N'Soya', N'soybean'),
        (N'Malta', N'malt'),
        (N'Arroz blanco', N'rice');
END
GO

-- ---------------------------------------------------------------------------
-- instalaciones (silos + almacenes)
-- ---------------------------------------------------------------------------
IF NOT EXISTS (SELECT 1
FROM dbo.facilities
WHERE code = N'S-01')
BEGIN
    INSERT INTO dbo.facilities
        (code, type)
    VALUES
        (N'S-01', N'SILO'),
        (N'S-02', N'SILO'),
        (N'S-03', N'SILO'),
        (N'W-01', N'WAREHOUSE'),
        (N'W-02', N'WAREHOUSE'),
        (N'W-03', N'WAREHOUSE');
END
GO

-- ---------------------------------------------------------------------------
-- inventory_entries (cada cliente: >= 5,000 MT para dos productos)
-- ---------------------------------------------------------------------------
DECLARE @cornId    INT = (SELECT id
FROM dbo.products
WHERE name = N'Maiz amarillo');
DECLARE @soybeanId INT = (SELECT id
FROM dbo.products
WHERE name = N'Soya');
DECLARE @maltId    INT = (SELECT id
FROM dbo.products
WHERE name = N'Malta');
DECLARE @riceId    INT = (SELECT id
FROM dbo.products
WHERE name = N'Arroz blanco');

DECLARE @client1Id INT = (SELECT id
FROM dbo.clients
WHERE company_name = N'Agro Norte S.A.');
DECLARE @client2Id INT = (SELECT id
FROM dbo.clients
WHERE company_name = N'Cereales del Sur Ltda.');
DECLARE @client3Id INT = (SELECT id
FROM dbo.clients
WHERE company_name = N'Molinos del Valle S.A.');

IF NOT EXISTS (SELECT 1
    FROM dbo.inventory_entries)
    AND @client1Id IS NOT NULL
    AND @client2Id IS NOT NULL
    AND @client3Id IS NOT NULL
BEGIN
    INSERT INTO dbo.inventory_entries
        (client_id, product_id, quantity_mt, entry_date, notes)
    VALUES
        -- Agro Norte: corn + soybean
        (@client1Id, @cornId, 8000.000, CAST(GETUTCDATE() AS DATE), N'Stock inicial — maiz'),
        (@client1Id, @soybeanId, 6000.000, CAST(GETUTCDATE() AS DATE), N'Stock inicial — soya'),
        -- Cereales del Sur: corn + malt
        (@client2Id, @cornId, 5000.000, CAST(GETUTCDATE() AS DATE), N'Stock inicial — maiz'),
        (@client2Id, @maltId, 7500.000, CAST(GETUTCDATE() AS DATE), N'Stock inicial — malt'),
        -- Molinos del Valle: soybean + rice
        (@client3Id, @soybeanId, 5500.000, CAST(GETUTCDATE() AS DATE), N'Stock inicial — soya'),
        (@client3Id, @riceId, 5000.000, CAST(GETUTCDATE() AS DATE), N'Stock inicial — arroz');
END
GO
