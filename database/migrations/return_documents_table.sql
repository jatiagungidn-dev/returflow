CREATE TYPE verified_status AS ENUM (
    'PENDING', 'MATCHED', 'DISCREPANCY'
);

CREATE TABLE return_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_number TEXT NOT NULL UNIQUE,
    notes TEXT,
    returned_from TEXT NOT NULL,
    received_at TIMESTAMPTZ NOT NULL,
    status verified_status NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);