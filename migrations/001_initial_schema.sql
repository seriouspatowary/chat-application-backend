BEGIN;

/* ================= USERS ================= */

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


/* ================= CHATS ================= */

CREATE TABLE chats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    type VARCHAR(10) NOT NULL DEFAULT 'direct'
        CHECK (type IN ('direct', 'group')),

    name VARCHAR(100),

    direct_chat_key TEXT UNIQUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_chat_type CHECK (
        (
            type = 'direct'
            AND direct_chat_key IS NOT NULL
            AND name IS NULL
        )
        OR
        (
            type = 'group'
            AND direct_chat_key IS NULL
            AND name IS NOT NULL
        )
    )
);


/* ================= CHAT MEMBERS ================= */

CREATE TABLE chat_members (
    chat_id UUID NOT NULL
        REFERENCES chats(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (chat_id, user_id)
);


/* ================= INDEXES ================= */

CREATE INDEX idx_chat_members_user_id
    ON chat_members(user_id);


/* ================= SECURITY ================= */

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

ALTER TABLE chats ENABLE ROW LEVEL SECURITY;

ALTER TABLE chat_members ENABLE ROW LEVEL SECURITY;

ALTER TABLE schema_migrations ENABLE ROW LEVEL SECURITY;

COMMIT;