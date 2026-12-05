CREATE TABLE return_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
    return_document_id UUID NOT NULL REFERENCES return_documents(id) ON DELETE RESTRICT,
    expected_qty INT NOT NULL CHECK (expected_qty > 0),
    good_qty INT CHECK (good_qty >= 0),
    damaged_qty INT CHECK (damaged_qty >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_item_per_document UNIQUE (item_id, return_document_id)
);