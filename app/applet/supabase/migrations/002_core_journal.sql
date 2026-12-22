-- Migración 002: Journal Entries & Lines (Partida Doble)
CREATE TABLE IF NOT EXISTS journal_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_type TEXT NOT NULL,
    reference_id UUID,
    description TEXT NOT NULL,
    status TEXT DEFAULT 'DRAFT',
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS journal_lines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    journal_entry_id UUID NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id),
    debit NUMERIC(38,18) DEFAULT 0,
    credit NUMERIC(38,18) DEFAULT 0,
    asset TEXT NOT NULL,
    CONSTRAINT chk_positive_values CHECK (debit >= 0 AND credit >= 0),
    CONSTRAINT chk_single_side CHECK (NOT (debit > 0 AND credit > 0))
);
