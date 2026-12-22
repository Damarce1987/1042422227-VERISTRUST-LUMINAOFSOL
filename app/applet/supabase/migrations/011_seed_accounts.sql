-- Migración 011: Seed Accounts
INSERT INTO accounts (code, name, account_type, currency) VALUES
('1000', 'Caja General Lumina', 'ASSET', 'USD'),
('1100', 'USDC Treasury Main', 'ASSET', 'USDC'),
('1200', 'LMA Treasury Reserve', 'ASSET', 'LMA'),
('1300', 'Bridge Escrow Account', 'ASSET', 'USDC'),
('2000', 'Cuentas por Cobrar Clientes B2B', 'ASSET', 'USD'),
('3000', 'Ingresos Operativos Ecosistema', 'REVENUE', 'USD'),
('4000', 'Pasivos Bridge Liquidez', 'LIABILITY', 'USD'),
('5000', 'Reserva Reembolsos y Garantías', 'EXPENSE', 'USD')
ON CONFLICT (code) DO NOTHING;
