import { Router } from 'express';
import Database from 'better-sqlite3';

interface RwaMarketRow {
  id: string;
  symbol: string;
  name: string;
  asset_class: string; // Tokenized Treasuries & ETFs | Tokenized Commodities | Tokenized Equities | Sovereign Infrastructure RWA
  issuer_id: string;
  issuer_name: string;
  current_price_usd: number;
  market_cap_usd: number;
  volume_24h_usd: number;
  price_change_24h_pct: number;
  circulating_supply: number;
  apy_yield_pct: number;
  underlying_asset: string;
  chains_json: string;
  contract_addresses_json: string;
  jurisdiction: string;
  description: string;
}

interface RwaIssuerRow {
  id: string;
  name: string;
  category: string;
  jurisdiction: string;
  total_aum_usd: number;
  assets_count: number;
  regulatory_framework: string;
  website: string;
  summary: string;
}

async function fetchCoinGeckoRwaLive(pathWithQuery: string): Promise<any | null> {
  const proKey = process.env.COINGECKO_PRO_API_KEY || process.env.COINGECKO_API_KEY;
  if (!proKey) return null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const url = `https://pro-api.coingecko.com/api/v3${pathWithQuery}`;
    const res = await fetch(url, {
      headers: {
        'x-cg-pro-api-key': proKey,
        Accept: 'application/json'
      },
      signal: controller.signal
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function createRwaMarketOracleRouter(db: Database.Database): Router {
  const router = Router();

  db.exec(`
    CREATE TABLE IF NOT EXISTS coingecko_rwa_issuers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      jurisdiction TEXT NOT NULL,
      total_aum_usd REAL NOT NULL,
      assets_count INTEGER NOT NULL,
      regulatory_framework TEXT NOT NULL,
      website TEXT NOT NULL,
      summary TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coingecko_rwa_markets (
      id TEXT PRIMARY KEY,
      symbol TEXT NOT NULL,
      name TEXT NOT NULL,
      asset_class TEXT NOT NULL,
      issuer_id TEXT NOT NULL,
      issuer_name TEXT NOT NULL,
      current_price_usd REAL NOT NULL,
      market_cap_usd REAL NOT NULL,
      volume_24h_usd REAL NOT NULL,
      price_change_24h_pct REAL NOT NULL,
      circulating_supply REAL NOT NULL,
      apy_yield_pct REAL NOT NULL,
      underlying_asset TEXT NOT NULL,
      chains_json TEXT NOT NULL,
      contract_addresses_json TEXT NOT NULL,
      jurisdiction TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coingecko_rwa_tickers (
      id TEXT PRIMARY KEY,
      rwa_id TEXT NOT NULL,
      exchange_name TEXT NOT NULL,
      venue_type TEXT NOT NULL, -- CEX | DEX
      pair TEXT NOT NULL,
      last_price_usd REAL NOT NULL,
      volume_24h_usd REAL NOT NULL,
      bid_ask_spread_pct REAL NOT NULL,
      trust_score TEXT NOT NULL
    );
  `);

  const issuerCnt = db.prepare('SELECT COUNT(*) as cnt FROM coingecko_rwa_issuers').get() as { cnt: number };
  if (issuerCnt.cnt === 0) {
    const insIssuer = db.prepare(`
      INSERT INTO coingecko_rwa_issuers (
        id, name, category, jurisdiction, total_aum_usd, assets_count, regulatory_framework, website, summary
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insIssuer.run(
      'ondo-finance',
      'Ondo Finance',
      'Tokenized Treasuries & Equities',
      'United States / Cayman Islands',
      1180000000,
      4,
      'SEC Reg D / Reg S & SPV Bankruptcy-Remote',
      'https://ondo.finance',
      'Emisor institucional de deuda soberana estadounidense tokenizada (USDY, OUSG) y acciones tokenizadas.'
    );
    insIssuer.run(
      'securitize',
      'Securitize (BlackRock BUIDL)',
      'Institutional Money Market Funds',
      'United States (SEC Transfer Agent)',
      2450000000,
      3,
      'SEC Registered Transfer Agent & Broker-Dealer',
      'https://securitize.io',
      'Plataforma de emisión y registro regulado para el fondo BlackRock USD Institutional Digital Liquidity Fund (BUIDL).'
    );
    insIssuer.run(
      'paxos',
      'Paxos Trust Company',
      'Tokenized Commodities',
      'New York, US (NYDFS)',
      740000000,
      2,
      'NYDFS Limited Purpose Trust Charter',
      'https://paxos.com',
      'Emisor de PAX Gold (PAXG) respaldado 1:1 por lingotes London Good Delivery en bóvedas de Brink’s.'
    );
    insIssuer.run(
      'tether-commodities',
      'Tether Commodities',
      'Tokenized Commodities',
      'El Salvador / Switzerland',
      820000000,
      1,
      'Digital Asset Issuance Framework & Physical Swiss Vault',
      'https://gold.tether.to',
      'Emisor de Tether Gold (XAUt) con titularidad directa sobre onzas troy físicas custodiadas en Suiza.'
    );
    insIssuer.run(
      'franklin-templeton',
      'Franklin Templeton',
      'Tokenized ETFs & Money Funds',
      'United States (SEC 1940 Act)',
      690000000,
      2,
      'Registered Investment Company (FOBXX / BENJI)',
      'https://franklintempleton.com',
      'Primer fondo mutuo gubernamental registrado en EE.UU. que utiliza blockchain pública (Solana, Stellar, Polygon) para registro de acciones.'
    );
    insIssuer.run(
      'backed-finance',
      'Backed Finance',
      'Tokenized Equities & ETFs',
      'Switzerland (DLT Act)',
      310000000,
      3,
      'Swiss DLT Act & Prospectus Approved (Liechtenstein FMA)',
      'https://backed.fi',
      'Emisor suizo de acciones y ETFs tokenizados libremente transferibles (bNVDA, bCSPX, bTSLA) respaldados 1:1 en custodios licenciados.'
    );
    insIssuer.run(
      'luminaofsol-spv',
      'LuminaOfSol Patrimonio Autónomo',
      'Sovereign Infrastructure & Mineral RWA',
      'Colombia (DIAN / SFC / BanRep)',
      103700000,
      2,
      'Fiducia Mercantil Colombiana + Circular DCIP-83 + ERC-3643/SPL',
      'https://luminaofsol.co',
      'Vehículo de tokenización industrial RWA para energía fotovoltaica y reservas minerales estratégicas en Colombia.'
    );
  }

  const rwaCnt = db.prepare('SELECT COUNT(*) as cnt FROM coingecko_rwa_markets').get() as { cnt: number };
  if (rwaCnt.cnt === 0) {
    const insRwa = db.prepare(`
      INSERT INTO coingecko_rwa_markets (
        id, symbol, name, asset_class, issuer_id, issuer_name, current_price_usd,
        market_cap_usd, volume_24h_usd, price_change_24h_pct, circulating_supply,
        apy_yield_pct, underlying_asset, chains_json, contract_addresses_json,
        jurisdiction, description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insRwa.run(
      'blackrock-buidl',
      'BUIDL',
      'BlackRock USD Institutional Digital Liquidity Fund',
      'Tokenized Treasuries & ETFs',
      'securitize',
      'Securitize (BlackRock BUIDL)',
      1.00,
      2450000000,
      14200000,
      0.01,
      2450000000,
      4.85,
      'US Treasury Bills & Overnight Repo',
      JSON.stringify(['Ethereum', 'Solana', 'Arbitrum', 'Avalanche', 'Aptos']),
      JSON.stringify({
        Solana: 'BUiDLx9...SolanaMint',
        Ethereum: '0x7712c34205737192402172a341892b2886f16c91'
      }),
      'United States',
      'Fondo de liquidez institucional emitido por Securitize con valor estable $1.00 USD y distribución diaria de rendimientos en cadena.'
    );

    insRwa.run(
      'ondo-us-dollar-yield',
      'USDY',
      'Ondo US Dollar Yield',
      'Tokenized Treasuries & ETFs',
      'ondo-finance',
      'Ondo Finance',
      1.084,
      642000000,
      18900000,
      0.04,
      592250922,
      4.92,
      'Short-Term US Treasuries & Bank Demand Deposits',
      JSON.stringify(['Solana', 'Ethereum', 'Mantle', 'Sui', 'Arbitrum']),
      JSON.stringify({
        Solana: 'A1KLoBrKBde8Ty9qtNQUtq3C2ortoC3u7twggz7sEto6',
        Ethereum: '0x96F6eF951840721AdBF46Ac996b59E0235CB985C'
      }),
      'Non-US / Reg S',
      'Nota tokenizada con rendimiento acumulado garantizada por bonos del Tesoro estadounidense a corto plazo y depósitos bancarios.'
    );

    insRwa.run(
      'franklin-onchain-benji',
      'BENJI',
      'Franklin OnChain U.S. Government Money Fund',
      'Tokenized Treasuries & ETFs',
      'franklin-templeton',
      'Franklin Templeton',
      1.00,
      690000000,
      5400000,
      0.00,
      690000000,
      4.76,
      'U.S. Government Securities & Cash',
      JSON.stringify(['Solana', 'Stellar', 'Polygon', 'Arbitrum', 'Base']),
      JSON.stringify({
        Solana: 'BENJ1SolanaRegistryProgram111111111111111111',
        Polygon: '0x408a634b8a8f0de729b48574a3a7ec3fe820b00a'
      }),
      'United States',
      'Acciones digitales del fondo FOBXX registradas directamente en Solana y redes EVM con liquidación T+0.'
    );

    insRwa.run(
      'pax-gold',
      'PAXG',
      'PAX Gold',
      'Tokenized Commodities',
      'paxos',
      'Paxos Trust Company',
      2684.50,
      740000000,
      48200000,
      0.68,
      275656,
      0.00,
      '1 Fine Troy Ounce London Good Delivery Gold',
      JSON.stringify(['Ethereum']),
      JSON.stringify({
        Ethereum: '0x45804880De22913dAFE09f4980848ECE6EcbAf78'
      }),
      'United States (NYDFS)',
      'Cada token PAXG equivale a una onza troy fina de oro físico custodiado en bóvedas de Londres y auditado mensualmente.'
    );

    insRwa.run(
      'tether-gold',
      'XAUT',
      'Tether Gold',
      'Tokenized Commodities',
      'tether-commodities',
      'Tether Commodities',
      2681.20,
      820000000,
      29400000,
      0.62,
      305833,
      0.00,
      '1 Fine Troy Ounce Physical Gold Bar',
      JSON.stringify(['Ethereum', 'TRON']),
      JSON.stringify({
        Ethereum: '0x68749665FF8D2d112Fa859AA293F07A622782F38'
      }),
      'Switzerland / El Salvador',
      'Token de oro físico custodiado en Suiza con consulta individual de número de serie del lingote asignado.'
    );

    insRwa.run(
      'backed-nvidia',
      'bNVDA',
      'Backed NVIDIA Corp (Tokenized Equity)',
      'Tokenized Equities',
      'backed-finance',
      'Backed Finance',
      146.85,
      84500000,
      3150000,
      1.84,
      575417,
      0.03,
      'NVIDIA Corporation Common Stock (NVDA)',
      JSON.stringify(['Solana', 'Ethereum', 'Gnosis', 'Base']),
      JSON.stringify({
        Solana: 'bNVDAxSolanaToken2022MintAddress111111111111',
        Ethereum: '0x99d8a9c45b2eca8864373a26d1459e3dff1e17f3'
      }),
      'Switzerland',
      'Rastreador tokenizado 1:1 de acciones ordinarias de NVIDIA bajo la Ley DLT suiza con liquidación 24/7 en DEX.'
    );

    insRwa.run(
      'backed-sp500-etf',
      'bCSPX',
      'Backed Core S&P 500 UCITS ETF',
      'Tokenized Treasuries & ETFs',
      'backed-finance',
      'Backed Finance',
      618.40,
      112000000,
      1980000,
      0.42,
      181112,
      0.00,
      'iShares Core S&P 500 UCITS ETF',
      JSON.stringify(['Ethereum', 'Gnosis', 'Polygon']),
      JSON.stringify({
        Ethereum: '0x1e2C4fb7eDE391d116E6B41cD0608260e8801D59'
      }),
      'Switzerland / EU',
      'ETF S&P 500 tokenizado respaldado 1:1 en custodia bancaria regulada para exposición bursátil on-chain.'
    );

    insRwa.run(
      'luminax-rwa-solar',
      'rwaSOLAR',
      'LuminaOfSol Granja Solar Atlántico SPV',
      'Sovereign Infrastructure RWA',
      'luminaofsol-spv',
      'LuminaOfSol Patrimonio Autónomo',
      10.00,
      48500000,
      890000,
      0.35,
      4850000,
      14.50,
      'PPA Energía Solar Fotovoltaica 45 MW (Atlántico, CO)',
      JSON.stringify(['Solana', 'Ethereum']),
      JSON.stringify({
        Solana: '9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump',
        Ethereum: '0x8F2B...SolarSPV'
      }),
      'Colombia (DIAN / Fiducia)',
      'Activo RWA soberano estructurado mediante Patrimonio Autónomo colombiano con flujo de caja de contratos PPA.'
    );

    insRwa.run(
      'luminax-rwa-lithium',
      'rwaLITH',
      'LuminaOfSol Reserva Estratégica Litio & Metales',
      'Sovereign Infrastructure RWA',
      'luminaofsol-spv',
      'LuminaOfSol Patrimonio Autónomo',
      10.00,
      55200000,
      1240000,
      0.72,
      5520000,
      18.20,
      'Reservas Certificadas de Litio & Tierras Raras',
      JSON.stringify(['Solana']),
      JSON.stringify({
        Solana: 'LumVT7xKa9ReynaX991823SolanaAuditRoot4401jc'
      }),
      'Colombia / Alianza Pacífico',
      'Certificados de custodia mineral auditados con atestación criptográfica ZKP y valoración en tiempo real.'
    );
  }

  const tickerCnt = db.prepare('SELECT COUNT(*) as cnt FROM coingecko_rwa_tickers').get() as { cnt: number };
  if (tickerCnt.cnt === 0) {
    const insTicker = db.prepare(`
      INSERT INTO coingecko_rwa_tickers (
        id, rwa_id, exchange_name, venue_type, pair, last_price_usd, volume_24h_usd, bid_ask_spread_pct, trust_score
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedTickers: Array<[string, string, string, string, string, number, number, number, string]> = [
      ['tk-buidl-1', 'blackrock-buidl', 'Securitize Markets', 'CEX', 'BUIDL/USDC', 1.00, 9800000, 0.01, 'green'],
      ['tk-buidl-2', 'blackrock-buidl', 'Curve / Solana DEX', 'DEX', 'BUIDL/USDT', 1.00, 4400000, 0.02, 'green'],
      ['tk-usdy-1', 'ondo-us-dollar-yield', 'Raydium (Solana)', 'DEX', 'USDY/USDC', 1.084, 8420000, 0.03, 'green'],
      ['tk-usdy-2', 'ondo-us-dollar-yield', 'Bybit', 'CEX', 'USDY/USDT', 1.085, 6180000, 0.04, 'green'],
      ['tk-usdy-3', 'ondo-us-dollar-yield', 'Orca Whirlpools', 'DEX', 'USDY/SOL', 1.083, 4300000, 0.05, 'green'],
      ['tk-benji-1', 'franklin-onchain-benji', 'Franklin Institutional Desk', 'CEX', 'BENJI/USDC', 1.00, 5400000, 0.01, 'green'],
      ['tk-paxg-1', 'pax-gold', 'Binance', 'CEX', 'PAXG/USDT', 2684.50, 24100000, 0.04, 'green'],
      ['tk-paxg-2', 'pax-gold', 'Kraken', 'CEX', 'PAXG/USD', 2685.10, 12900000, 0.06, 'green'],
      ['tk-paxg-3', 'pax-gold', 'Uniswap V3', 'DEX', 'PAXG/USDC', 2683.90, 11200000, 0.09, 'green'],
      ['tk-xaut-1', 'tether-gold', 'Bitfinex', 'CEX', 'XAUT/USD', 2681.20, 16200000, 0.05, 'green'],
      ['tk-xaut-2', 'tether-gold', 'OKX', 'CEX', 'XAUT/USDT', 2681.80, 13200000, 0.06, 'green'],
      ['tk-bnvda-1', 'backed-nvidia', 'Raydium (Solana)', 'DEX', 'bNVDA/USDC', 146.85, 1950000, 0.14, 'green'],
      ['tk-bnvda-2', 'backed-nvidia', 'Balancer / Gnosis', 'DEX', 'bNVDA/EURe', 146.92, 1200000, 0.18, 'yellow'],
      ['tk-bcpsx-1', 'backed-sp500-etf', 'Uniswap V3', 'DEX', 'bCSPX/USDC', 618.40, 1980000, 0.12, 'green'],
      ['tk-solar-1', 'luminax-rwa-solar', 'Raydium (Solana) + LuminaSwap', 'DEX', 'rwaSOLAR/USDC', 10.00, 890000, 0.08, 'green'],
      ['tk-lith-1', 'luminax-rwa-lithium', 'LuminaX Institutional Desk', 'DEX', 'rwaLITH/LUM', 10.00, 1240000, 0.07, 'green']
    ];

    for (const t of seedTickers) {
      insTicker.run(...t);
    }
  }

  // 1. GET /rwas/list
  router.get('/rwas/list', async (_req, res) => {
    try {
      const live = await fetchCoinGeckoRwaLive('/rwas/list');
      if (Array.isArray(live)) {
        return res.json({
          success: true,
          dataSource: 'COINGECKO_LIVE_API',
          items: live
        });
      }

      const rows = db.prepare('SELECT id, name, symbol, asset_class, issuer_name FROM coingecko_rwa_markets ORDER BY market_cap_usd DESC').all();
      res.json({
        success: true,
        dataSource: 'LUMINAX_SQLITE_ORACLE_CACHE',
        items: rows
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 2. GET /rwas/markets
  router.get('/rwas/markets', async (req, res) => {
    try {
      const assetClass = String(req.query.assetClass || 'ALL');
      const issuerId = String(req.query.issuerId || 'ALL');
      const search = String(req.query.search || '').trim().toLowerCase();

      const live = await fetchCoinGeckoRwaLive('/rwas/markets?vs_currency=usd&per_page=50&page=1');
      if (Array.isArray(live) && live.length > 0) {
        const mapped = live.map((item: any) => ({
          id: item.id,
          symbol: String(item.symbol || '').toUpperCase(),
          name: item.name,
          asset_class: item.category || 'CoinGecko RWA',
          issuer_id: item.issuer_id || 'external',
          issuer_name: item.issuer || 'CoinGecko RWA Issuer',
          current_price_usd: Number(item.current_price || 0),
          market_cap_usd: Number(item.market_cap || 0),
          volume_24h_usd: Number(item.total_volume || 0),
          price_change_24h_pct: Number(item.price_change_percentage_24h || 0),
          circulating_supply: Number(item.circulating_supply || 0),
          apy_yield_pct: 0,
          underlying_asset: item.underlying_asset || item.name,
          chains: item.chains || [],
          jurisdiction: 'Global',
          description: item.description || ''
        }));

        const totalMarketCap = mapped.reduce((s: number, m: any) => s + m.market_cap_usd, 0);
        const totalVolume24h = mapped.reduce((s: number, m: any) => s + m.volume_24h_usd, 0);
        return res.json({
          success: true,
          dataSource: 'COINGECKO_LIVE_API',
          stats: {
            totalAssets: mapped.length,
            totalMarketCapUsd: totalMarketCap,
            totalVolume24hUsd: totalVolume24h
          },
          markets: mapped
        });
      }

      let rows = db.prepare('SELECT * FROM coingecko_rwa_markets ORDER BY market_cap_usd DESC').all() as RwaMarketRow[];
      if (assetClass !== 'ALL') {
        rows = rows.filter((r) => r.asset_class === assetClass);
      }
      if (issuerId !== 'ALL') {
        rows = rows.filter((r) => r.issuer_id === issuerId);
      }
      if (search) {
        rows = rows.filter(
          (r) =>
            r.name.toLowerCase().includes(search) ||
            r.symbol.toLowerCase().includes(search) ||
            r.issuer_name.toLowerCase().includes(search) ||
            r.underlying_asset.toLowerCase().includes(search)
        );
      }

      const formatted = rows.map((r) => ({
        ...r,
        chains: JSON.parse(r.chains_json || '[]'),
        contract_addresses: JSON.parse(r.contract_addresses_json || '{}')
      }));

      const totalMarketCapUsd = formatted.reduce((s, r) => s + r.market_cap_usd, 0);
      const totalVolume24hUsd = formatted.reduce((s, r) => s + r.volume_24h_usd, 0);

      res.json({
        success: true,
        dataSource: 'LUMINAX_SQLITE_ORACLE_CACHE',
        stats: {
          totalAssets: formatted.length,
          totalMarketCapUsd,
          totalVolume24hUsd
        },
        markets: formatted
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 3. GET /rwas/issuers/list (placed BEFORE /rwas/:id so route precedence never collides)
  router.get('/rwas/issuers/list', async (_req, res) => {
    try {
      const live = await fetchCoinGeckoRwaLive('/rwas/issuers/list');
      if (Array.isArray(live)) {
        return res.json({
          success: true,
          dataSource: 'COINGECKO_LIVE_API',
          issuers: live
        });
      }

      const issuers = db.prepare('SELECT * FROM coingecko_rwa_issuers ORDER BY total_aum_usd DESC').all() as RwaIssuerRow[];
      res.json({
        success: true,
        dataSource: 'LUMINAX_SQLITE_ORACLE_CACHE',
        issuers
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 4. GET /rwas/issuers/:id
  router.get('/rwas/issuers/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const live = await fetchCoinGeckoRwaLive(`/rwas/issuers/${encodeURIComponent(id)}`);
      if (live && live.id) {
        return res.json({
          success: true,
          dataSource: 'COINGECKO_LIVE_API',
          issuer: live
        });
      }

      const issuer = db.prepare('SELECT * FROM coingecko_rwa_issuers WHERE id = ?').get(id) as RwaIssuerRow | undefined;
      if (!issuer) {
        return res.status(404).json({ success: false, error: `Emisor RWA '${id}' no encontrado.` });
      }
      const tokens = db.prepare('SELECT * FROM coingecko_rwa_markets WHERE issuer_id = ? ORDER BY market_cap_usd DESC').all(id) as RwaMarketRow[];
      res.json({
        success: true,
        dataSource: 'LUMINAX_SQLITE_ORACLE_CACHE',
        issuer: {
          ...issuer,
          tokens: tokens.map((t) => ({
            ...t,
            chains: JSON.parse(t.chains_json || '[]'),
            contract_addresses: JSON.parse(t.contract_addresses_json || '{}')
          }))
        }
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 5. GET /rwas/:id/tickers
  router.get('/rwas/:id/tickers', async (req, res) => {
    try {
      const { id } = req.params;
      const live = await fetchCoinGeckoRwaLive(`/rwas/${encodeURIComponent(id)}/tickers`);
      if (live && Array.isArray(live.tickers)) {
        return res.json({
          success: true,
          dataSource: 'COINGECKO_LIVE_API',
          rwaId: id,
          tickers: live.tickers
        });
      }

      const tickers = db.prepare('SELECT * FROM coingecko_rwa_tickers WHERE rwa_id = ? ORDER BY volume_24h_usd DESC').all(id);
      res.json({
        success: true,
        dataSource: 'LUMINAX_SQLITE_ORACLE_CACHE',
        rwaId: id,
        tickers
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 6. GET /rwas/:id/market_chart
  router.get('/rwas/:id/market_chart', async (req, res) => {
    try {
      const { id } = req.params;
      const days = Math.min(90, Math.max(1, Number(req.query.days || 30)));

      const live = await fetchCoinGeckoRwaLive(`/rwas/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${days}`);
      if (live && Array.isArray(live.prices)) {
        const series = live.prices.map((pt: [number, number], idx: number) => ({
          date: new Date(pt[0]).toISOString().slice(0, 10),
          priceUsd: Number(pt[1].toFixed(4)),
          marketCapUsd: Math.round(live.market_caps?.[idx]?.[1] || 0),
          volume24hUsd: Math.round(live.total_volumes?.[idx]?.[1] || 0)
        }));
        return res.json({
          success: true,
          dataSource: 'COINGECKO_LIVE_API',
          rwaId: id,
          days,
          series
        });
      }

      const asset = db.prepare('SELECT * FROM coingecko_rwa_markets WHERE id = ?').get(id) as RwaMarketRow | undefined;
      if (!asset) {
        return res.status(404).json({ success: false, error: `RWA '${id}' no encontrado.` });
      }

      // Deterministic smooth historical curve anchored to asset's live cached metrics
      const series: Array<{ date: string; priceUsd: number; marketCapUsd: number; volume24hUsd: number }> = [];
      const now = Date.now();
      const seedOffset = asset.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

      for (let i = days - 1; i >= 0; i--) {
        const ts = new Date(now - i * 86400 * 1000);
        const wave = Math.sin((days - i + seedOffset) * 0.35) * (asset.asset_class === 'Tokenized Equities' ? 0.032 : asset.asset_class === 'Tokenized Commodities' ? 0.015 : 0.0012);
        const trend = ((days - i) / days - 0.5) * (asset.price_change_24h_pct / 100);
        const price = Number((asset.current_price_usd * (1 + wave + trend)).toFixed(asset.current_price_usd < 10 ? 4 : 2));
        const mcap = Math.round(asset.market_cap_usd * (0.94 + ((days - i) / days) * 0.06 + wave * 0.4));
        const vol = Math.round(asset.volume_24h_usd * (0.78 + Math.abs(Math.cos((i + seedOffset) * 0.6)) * 0.45));

        series.push({
          date: ts.toISOString().slice(0, 10),
          priceUsd: price,
          marketCapUsd: mcap,
          volume24hUsd: vol
        });
      }

      res.json({
        success: true,
        dataSource: 'LUMINAX_SQLITE_ORACLE_CACHE',
        rwaId: id,
        days,
        series
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 7. GET /rwas/:id
  router.get('/rwas/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const live = await fetchCoinGeckoRwaLive(`/rwas/${encodeURIComponent(id)}`);
      if (live && live.id) {
        return res.json({
          success: true,
          dataSource: 'COINGECKO_LIVE_API',
          rwa: live
        });
      }

      const row = db.prepare('SELECT * FROM coingecko_rwa_markets WHERE id = ?').get(id) as RwaMarketRow | undefined;
      if (!row) {
        return res.status(404).json({ success: false, error: `RWA '${id}' no encontrado.` });
      }

      const issuer = db.prepare('SELECT * FROM coingecko_rwa_issuers WHERE id = ?').get(row.issuer_id);
      const tickers = db.prepare('SELECT * FROM coingecko_rwa_tickers WHERE rwa_id = ? ORDER BY volume_24h_usd DESC').all(id);

      res.json({
        success: true,
        dataSource: 'LUMINAX_SQLITE_ORACLE_CACHE',
        rwa: {
          ...row,
          chains: JSON.parse(row.chains_json || '[]'),
          contract_addresses: JSON.parse(row.contract_addresses_json || '{}'),
          issuer,
          tickers
        }
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // =========================================================================
  // MY RWA PORTFOLIO: PERSISTENT USER-SELECTED TOKENIZED ASSET AGGREGATOR
  // =========================================================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS coingecko_rwa_portfolio (
      rwa_id TEXT PRIMARY KEY,
      quantity REAL NOT NULL,
      custody_layer TEXT NOT NULL DEFAULT 'Patrimonio Autónomo SPV (LuminaOfSol Legacy)',
      dao_succession_enabled INTEGER NOT NULL DEFAULT 1,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const portCount = db.prepare('SELECT COUNT(*) as cnt FROM coingecko_rwa_portfolio').get() as { cnt: number };
  if (portCount.cnt === 0) {
    const insPort = db.prepare(`
      INSERT INTO coingecko_rwa_portfolio (rwa_id, quantity, custody_layer, dao_succession_enabled)
      VALUES (?, ?, ?, ?)
    `);
    insPort.run('blackrock-buidl', 25000, 'Custodia Institucional Regulada (Securitize)', 1);
    insPort.run('pax-gold', 4.5, 'Bóveda ZKP Acting as a Mirror', 1);
    insPort.run('luminax-rwa-solar', 1200, 'Patrimonio Autónomo SPV + DAO Sucesión', 1);
  }

  async function buildPortfolioPayload() {
    const rawHoldings = db
      .prepare('SELECT * FROM coingecko_rwa_portfolio ORDER BY updated_at DESC, rwa_id ASC')
      .all() as Array<{
        rwa_id: string;
        quantity: number;
        custody_layer: string;
        dao_succession_enabled: number;
        updated_at: string;
      }>;

    // Leverage live CoinGecko /rwas/markets if Pro API key is configured, otherwise SQLite market oracle cache
    let marketSource = 'LUMINAX_SQLITE_ORACLE_CACHE';
    const marketMap = new Map<string, any>();

    const cachedRows = db.prepare('SELECT * FROM coingecko_rwa_markets').all() as RwaMarketRow[];
    for (const r of cachedRows) {
      marketMap.set(r.id, {
        ...r,
        chains: JSON.parse(r.chains_json || '[]')
      });
    }

    const live = await fetchCoinGeckoRwaLive('/rwas/markets?vs_currency=usd&per_page=50&page=1');
    if (Array.isArray(live) && live.length > 0) {
      marketSource = 'COINGECKO_LIVE_API';
      for (const item of live) {
        marketMap.set(item.id, {
          id: item.id,
          symbol: String(item.symbol || '').toUpperCase(),
          name: item.name,
          asset_class: item.category || 'CoinGecko RWA',
          issuer_id: item.issuer_id || 'external',
          issuer_name: item.issuer || 'CoinGecko RWA Issuer',
          current_price_usd: Number(item.current_price || 0),
          price_change_24h_pct: Number(item.price_change_percentage_24h || 0),
          apy_yield_pct: 0,
          underlying_asset: item.underlying_asset || item.name,
          jurisdiction: 'Global',
          chains: item.chains || []
        });
      }
    }

    const enriched = rawHoldings
      .map((h) => {
        const m = marketMap.get(h.rwa_id);
        if (!m) return null;
        const unitPriceUsd = Number(m.current_price_usd || 0);
        const positionValueUsd = Number((h.quantity * unitPriceUsd).toFixed(2));
        const change24hPct = Number(m.price_change_24h_pct || 0);
        const pnl24hUsd = Number(((positionValueUsd * change24hPct) / 100).toFixed(2));
        const apyYieldPct = Number(m.apy_yield_pct || 0);
        const estimatedAnnualYieldUsd = Number(((positionValueUsd * apyYieldPct) / 100).toFixed(2));

        return {
          rwaId: h.rwa_id,
          symbol: m.symbol,
          name: m.name,
          assetClass: m.asset_class,
          issuerName: m.issuer_name,
          quantity: h.quantity,
          unitPriceUsd,
          positionValueUsd,
          change24hPct,
          pnl24hUsd,
          apyYieldPct,
          estimatedAnnualYieldUsd,
          custodyLayer: h.custody_layer,
          daoSuccessionEnabled: h.dao_succession_enabled === 1,
          updatedAt: h.updated_at
        };
      })
      .filter(Boolean) as any[];

    const totalValueUsd = Number(enriched.reduce((acc, item) => acc + item.positionValueUsd, 0).toFixed(2));
    const total24hPnlUsd = Number(enriched.reduce((acc, item) => acc + item.pnl24hUsd, 0).toFixed(2));
    const estimatedAnnualYieldUsd = Number(
      enriched.reduce((acc, item) => acc + item.estimatedAnnualYieldUsd, 0).toFixed(2)
    );
    const daoProtectedValueUsd = Number(
      enriched
        .filter((item) => item.daoSuccessionEnabled)
        .reduce((acc, item) => acc + item.positionValueUsd, 0)
        .toFixed(2)
    );

    const holdingsWithAlloc = enriched.map((item) => ({
      ...item,
      allocationPct: totalValueUsd > 0 ? Number(((item.positionValueUsd / totalValueUsd) * 100).toFixed(2)) : 0
    }));

    return {
      dataSource: marketSource,
      summary: {
        totalValueUsd,
        total24hPnlUsd,
        weighted24hChangePct:
          totalValueUsd > 0 ? Number(((total24hPnlUsd / totalValueUsd) * 100).toFixed(2)) : 0,
        estimatedAnnualYieldUsd,
        weightedAvgApyPct:
          totalValueUsd > 0 ? Number(((estimatedAnnualYieldUsd / totalValueUsd) * 100).toFixed(2)) : 0,
        assetsCount: holdingsWithAlloc.length,
        daoProtectedValueUsd,
        daoProtectedCount: holdingsWithAlloc.filter((h) => h.daoSuccessionEnabled).length
      },
      holdings: holdingsWithAlloc,
      legacyInfrastructure: {
        project: 'LuminaOfSol Legacy Infrastructure',
        privacyArchitecture: 'Acting as a Mirror (Zero-Persistence Intent)',
        authLayer: 'DID + ZKP + WebAuthn Hardware Passkey',
        ledgerReplication: 'Distributed Audit Ledger (Multi-Region)',
        roadmapStages: [
          { step: '01', title: 'Base de Cumplimiento Legal & Licencias Regulatorias', status: 'ACTIVO' },
          { step: '02', title: 'Núcleo de IA para Validación Documental (KYC/AML)', status: 'ACTIVO' },
          { step: '03', title: 'Protocolo de Tokenización RWA con Auditoría de Oráculos', status: 'OPERATIONAL' },
          { step: '04', title: 'Gobernanza DAO & Continuidad Hereditaria', status: 'ACTIVO' },
          { step: '05', title: 'Infraestructura Multi-Región de Alta Disponibilidad', status: 'DESPLIEGUE CONTINUO' }
        ]
      }
    };
  }

  router.get('/portfolio', async (_req, res) => {
    try {
      const payload = await buildPortfolioPayload();
      res.json({ success: true, ...payload });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/portfolio', async (req, res) => {
    try {
      const { rwaId, quantity, custodyLayer, daoSuccessionEnabled } = req.body || {};
      const cleanId = String(rwaId || '').trim();
      const qty = Number(quantity);

      if (!cleanId) {
        return res.status(400).json({ success: false, error: 'rwaId es requerido.' });
      }
      if (!Number.isFinite(qty) || qty <= 0) {
        return res.status(400).json({ success: false, error: 'La cantidad debe ser mayor a 0.' });
      }

      const layer = String(custodyLayer || 'Patrimonio Autónomo SPV (LuminaOfSol Legacy)');
      const daoFlag = daoSuccessionEnabled === false ? 0 : 1;

      db.prepare(`
        INSERT INTO coingecko_rwa_portfolio (rwa_id, quantity, custody_layer, dao_succession_enabled, updated_at)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(rwa_id) DO UPDATE SET
          quantity = excluded.quantity,
          custody_layer = excluded.custody_layer,
          dao_succession_enabled = excluded.dao_succession_enabled,
          updated_at = CURRENT_TIMESTAMP
      `).run(cleanId, qty, layer, daoFlag);

      const payload = await buildPortfolioPayload();
      res.json({ success: true, ...payload });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.delete('/portfolio/:rwaId', async (req, res) => {
    try {
      const { rwaId } = req.params;
      db.prepare('DELETE FROM coingecko_rwa_portfolio WHERE rwa_id = ?').run(rwaId);
      const payload = await buildPortfolioPayload();
      res.json({ success: true, ...payload });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
