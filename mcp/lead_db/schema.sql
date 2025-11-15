-- Lead table schema (copy from spec for quick reference)
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    source TEXT NOT NULL,
    page_url TEXT,
    user_agent TEXT,
    ip TEXT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    intent TEXT NOT NULL,
    city TEXT,
    state TEXT,
    neighborhood TEXT,
    zip TEXT,
    budget_min NUMERIC,
    budget_max NUMERIC,
    timeline_months INT,
    preapproved TEXT,
    property_of_interest TEXT,
    selling_address TEXT,
    selling_estimated_value NUMERIC,
    selling_timeline_months INT,
    notes TEXT,
    score INT,
    category TEXT,
    status TEXT NOT NULL DEFAULT 'new'
);

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads (created_at);
CREATE INDEX IF NOT EXISTS idx_leads_score ON leads (score);
CREATE INDEX IF NOT EXISTS idx_leads_category ON leads (category);
