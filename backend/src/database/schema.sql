-- =============================================================================
-- GRANOTEC — SQL Server schema
-- Run against the target database (default: granotec).
-- Seed data: see seed.sql (Phase 3).
-- =============================================================================

IF DB_ID(N'granotec') IS NULL
BEGIN
    CREATE DATABASE granotec;
END
GO

USE granotec;
GO

-- ---------------------------------------------------------------------------
-- users
-- ---------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.users (
        id            INT IDENTITY(1, 1) NOT NULL,
        name          NVARCHAR(255)      NOT NULL,
        email         NVARCHAR(255)      NOT NULL,
        password_hash NVARCHAR(255)      NOT NULL,
        role          NVARCHAR(20)       NOT NULL,
        created_at    DATETIME2          NOT NULL CONSTRAINT DF_users_created_at DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT PK_users PRIMARY KEY (id),
        CONSTRAINT UQ_users_email UNIQUE (email),
        CONSTRAINT CK_users_role CHECK (role IN ('CLIENT', 'COORDINATOR', 'WEIGHER', 'SUPERVISOR'))
    );
END
GO

-- ---------------------------------------------------------------------------
-- clients
-- ---------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.clients', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.clients (
        id           INT IDENTITY(1, 1) NOT NULL,
        user_id      INT                NOT NULL,
        company_name NVARCHAR(255)      NOT NULL,
        CONSTRAINT PK_clients PRIMARY KEY (id),
        CONSTRAINT FK_clients_user FOREIGN KEY (user_id) REFERENCES dbo.users (id)
    );
    CREATE INDEX IX_clients_user_id ON dbo.clients (user_id);
END
GO

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.products', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.products (
        id   INT IDENTITY(1, 1) NOT NULL,
        name NVARCHAR(255)      NOT NULL,
        type NVARCHAR(20)       NOT NULL,
        CONSTRAINT PK_products PRIMARY KEY (id),
        CONSTRAINT CK_products_type CHECK (type IN ('corn', 'soybean', 'malt', 'rice'))
    );
    CREATE INDEX IX_products_type ON dbo.products (type);
END
GO

-- ---------------------------------------------------------------------------
-- facilities
-- ---------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.facilities', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.facilities (
        id   INT IDENTITY(1, 1) NOT NULL,
        code NVARCHAR(20)       NOT NULL,
        type NVARCHAR(20)       NOT NULL,
        CONSTRAINT PK_facilities PRIMARY KEY (id),
        CONSTRAINT UQ_facilities_code UNIQUE (code),
        CONSTRAINT CK_facilities_type CHECK (type IN ('SILO', 'WAREHOUSE'))
    );
    CREATE INDEX IX_facilities_type ON dbo.facilities (type);
END
GO

-- ---------------------------------------------------------------------------
-- inventory_entries
-- ---------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.inventory_entries', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.inventory_entries (
        id          INT IDENTITY(1, 1) NOT NULL,
        client_id   INT                NOT NULL,
        product_id  INT                NOT NULL,
        quantity_mt DECIMAL(18, 3)     NOT NULL,
        entry_date  DATE               NOT NULL,
        notes       NVARCHAR(MAX)      NULL,
        CONSTRAINT PK_inventory_entries PRIMARY KEY (id),
        CONSTRAINT FK_inventory_entries_client FOREIGN KEY (client_id) REFERENCES dbo.clients (id),
        CONSTRAINT FK_inventory_entries_product FOREIGN KEY (product_id) REFERENCES dbo.products (id)
    );
    CREATE INDEX IX_inventory_entries_client_id ON dbo.inventory_entries (client_id);
    CREATE INDEX IX_inventory_entries_product_id ON dbo.inventory_entries (product_id);
    CREATE INDEX IX_inventory_entries_client_product ON dbo.inventory_entries (client_id, product_id);
END
GO

-- ---------------------------------------------------------------------------
-- withdrawal_requests
-- ---------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.withdrawal_requests', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.withdrawal_requests (
        id               INT IDENTITY(1, 1) NOT NULL,
        client_id        INT                NOT NULL,
        product_id       INT                NOT NULL,
        requested_qty_mt DECIMAL(18, 3)     NOT NULL,
        desired_date     DATE               NOT NULL,
        status           NVARCHAR(20)       NOT NULL,
        rejection_reason NVARCHAR(MAX)      NULL,
        created_at       DATETIME2          NOT NULL CONSTRAINT DF_withdrawal_requests_created_at DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT PK_withdrawal_requests PRIMARY KEY (id),
        CONSTRAINT FK_withdrawal_requests_client FOREIGN KEY (client_id) REFERENCES dbo.clients (id),
        CONSTRAINT FK_withdrawal_requests_product FOREIGN KEY (product_id) REFERENCES dbo.products (id),
        CONSTRAINT CK_withdrawal_requests_status CHECK (
            status IN ('PENDING', 'APPROVED', 'IN_DISPATCH', 'COMPLETED', 'REJECTED')
        )
    );
    CREATE INDEX IX_withdrawal_requests_client_id ON dbo.withdrawal_requests (client_id);
    CREATE INDEX IX_withdrawal_requests_product_id ON dbo.withdrawal_requests (product_id);
    CREATE INDEX IX_withdrawal_requests_status ON dbo.withdrawal_requests (status);
    CREATE INDEX IX_withdrawal_requests_desired_date ON dbo.withdrawal_requests (desired_date);
END
GO

-- ---------------------------------------------------------------------------
-- dispatch_orders
-- ---------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.dispatch_orders', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.dispatch_orders (
        id                    INT IDENTITY(1, 1) NOT NULL,
        withdrawal_request_id INT                NOT NULL,
        facility_id           INT                NOT NULL,
        authorized_qty_mt     DECIMAL(18, 3)     NOT NULL,
        valid_from            DATE               NOT NULL,
        valid_until           DATE               NOT NULL,
        status                NVARCHAR(20)       NOT NULL,
        created_at            DATETIME2          NOT NULL CONSTRAINT DF_dispatch_orders_created_at DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT PK_dispatch_orders PRIMARY KEY (id),
        CONSTRAINT FK_dispatch_orders_withdrawal FOREIGN KEY (withdrawal_request_id) REFERENCES dbo.withdrawal_requests (id),
        CONSTRAINT FK_dispatch_orders_facility FOREIGN KEY (facility_id) REFERENCES dbo.facilities (id),
        CONSTRAINT CK_dispatch_orders_status CHECK (status IN ('ACTIVE', 'COMPLETED', 'CANCELLED'))
    );
    CREATE INDEX IX_dispatch_orders_withdrawal_request_id ON dbo.dispatch_orders (withdrawal_request_id);
    CREATE INDEX IX_dispatch_orders_facility_id ON dbo.dispatch_orders (facility_id);
    CREATE INDEX IX_dispatch_orders_status ON dbo.dispatch_orders (status);
END
GO

-- ---------------------------------------------------------------------------
-- scale_events
-- ---------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.scale_events', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.scale_events (
        id                      INT IDENTITY(1, 1) NOT NULL,
        dispatch_order_id       INT                NOT NULL,
        truck_plate             NVARCHAR(20)       NOT NULL,
        gross_weight_kg         DECIMAL(18, 3)     NOT NULL,
        tare_weight_kg          DECIMAL(18, 3)     NOT NULL,
        net_weight_mt           AS ((gross_weight_kg - tare_weight_kg) / 1000.0) PERSISTED,
        [timestamp]             DATETIME2          NOT NULL,
        scale_event_external_id NVARCHAR(100)      NOT NULL,
        created_at              DATETIME2          NOT NULL CONSTRAINT DF_scale_events_created_at DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT PK_scale_events PRIMARY KEY (id),
        CONSTRAINT FK_scale_events_dispatch_order FOREIGN KEY (dispatch_order_id) REFERENCES dbo.dispatch_orders (id),
        CONSTRAINT UQ_scale_events_external_id UNIQUE (scale_event_external_id)
    );
    CREATE INDEX IX_scale_events_dispatch_order_id ON dbo.scale_events (dispatch_order_id);
END
GO

-- ---------------------------------------------------------------------------
-- truck_departures
-- ---------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.truck_departures', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.truck_departures (
        id               INT IDENTITY(1, 1) NOT NULL,
        scale_event_id   INT                NOT NULL,
        authorized_by    INT                NOT NULL,
        status           NVARCHAR(20)       NOT NULL,
        rejection_reason NVARCHAR(MAX)      NULL,
        authorized_at    DATETIME2          NOT NULL CONSTRAINT DF_truck_departures_authorized_at DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT PK_truck_departures PRIMARY KEY (id),
        CONSTRAINT FK_truck_departures_scale_event FOREIGN KEY (scale_event_id) REFERENCES dbo.scale_events (id),
        CONSTRAINT FK_truck_departures_user FOREIGN KEY (authorized_by) REFERENCES dbo.users (id),
        CONSTRAINT CK_truck_departures_status CHECK (status IN ('AUTHORIZED', 'REJECTED'))
    );
    CREATE INDEX IX_truck_departures_scale_event_id ON dbo.truck_departures (scale_event_id);
    CREATE INDEX IX_truck_departures_authorized_by ON dbo.truck_departures (authorized_by);
    CREATE INDEX IX_truck_departures_status ON dbo.truck_departures (status);
END
GO

-- ---------------------------------------------------------------------------
-- audit_logs
-- ---------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.audit_logs', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.audit_logs (
        id         INT IDENTITY(1, 1) NOT NULL,
        user_id    INT                NOT NULL,
        action     NVARCHAR(100)      NOT NULL,
        entity     NVARCHAR(100)      NOT NULL,
        entity_id  INT                NOT NULL,
        old_value  NVARCHAR(MAX)      NULL,
        new_value  NVARCHAR(MAX)      NULL,
        created_at DATETIME2          NOT NULL CONSTRAINT DF_audit_logs_created_at DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT PK_audit_logs PRIMARY KEY (id),
        CONSTRAINT FK_audit_logs_user FOREIGN KEY (user_id) REFERENCES dbo.users (id)
    );
    CREATE INDEX IX_audit_logs_user_id ON dbo.audit_logs (user_id);
    CREATE INDEX IX_audit_logs_entity ON dbo.audit_logs (entity, entity_id);
    CREATE INDEX IX_audit_logs_created_at ON dbo.audit_logs (created_at);
END
GO

-- ---------------------------------------------------------------------------
-- inventory_balances (computed view)
-- total_entries: sum of all inventory entry quantities (supports negative adjustments)
-- total_dispatched: sum of net weight from AUTHORIZED truck departures
-- available_balance: total_entries - total_dispatched
-- ---------------------------------------------------------------------------
CREATE OR ALTER VIEW dbo.inventory_balances AS
WITH entry_totals AS (
    SELECT
        client_id,
        product_id,
        SUM(quantity_mt) AS total_entries
    FROM dbo.inventory_entries
    GROUP BY client_id, product_id
),
dispatch_totals AS (
    SELECT
        wr.client_id,
        wr.product_id,
        SUM(se.net_weight_mt) AS total_dispatched
    FROM dbo.truck_departures td
    INNER JOIN dbo.scale_events se ON se.id = td.scale_event_id
    INNER JOIN dbo.dispatch_orders dord ON dord.id = se.dispatch_order_id
    INNER JOIN dbo.withdrawal_requests wr ON wr.id = dord.withdrawal_request_id
    WHERE td.status = 'AUTHORIZED'
    GROUP BY wr.client_id, wr.product_id
)
SELECT
    e.client_id,
    e.product_id,
    e.total_entries,
    ISNULL(d.total_dispatched, 0) AS total_dispatched,
    e.total_entries - ISNULL(d.total_dispatched, 0) AS available_balance
FROM entry_totals e
LEFT JOIN dispatch_totals d
    ON d.client_id = e.client_id
   AND d.product_id = e.product_id;
GO
