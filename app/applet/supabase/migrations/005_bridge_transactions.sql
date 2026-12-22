-- Migración 005 Mejorada: Bridge Transactions con Estados Extendidos y App Source
CREATE TABLE IF NOT EXISTS bridge_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    provider TEXT NOT NULL,
    source_chain TEXT NOT NULL,
    destination_chain TEXT NOT NULL,
    asset TEXT NOT NULL,
    amount NUMERIC(38,18) NOT NULL,
    status TEXT NOT NULL DEFAULT 'INITIATED',
    idempotency_key TEXT NOT NULL UNIQUE,
    source_tx_hash TEXT,
    destination_tx_hash TEXT,
    app_source TEXT,
    service_id TEXT,
    correlation_id UUID,
    quote_id TEXT,
    provider_reference TEXT,
    metadata JSONB DEFAULT '{}',
    route_metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    CHECK(amount > 0),
    CHECK (status IN (
        'INITIATED',
        'QUOTED',
        'PENDING_SIGNATURE',
        'SIGNED',
        'SUBMITTED',
        'CONFIRMING',
        'SETTLED',
        'FAILED',
        'ROLLBACK_PENDING',
        'ROLLED_BACK'
    ))
);

CREATE INDEX IF NOT EXISTS idx_bridge_user ON bridge_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_bridge_status ON bridge_transactions(status);
CREATE INDEX IF NOT EXISTS idx_bridge_correlation ON bridge_transactions(correlation_id);
