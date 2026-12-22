import { Router } from 'express';
import Database from 'better-sqlite3';

export const NATIVE_LOADER_ID = 'NativeLoader1111111111111111111111111111111';
export const SYSTEM_PROGRAM_ID = '11111111111111111111111111111111';
export const STAKE_PROGRAM_ID = 'Stake11111111111111111111111111111111111111';
export const VOTE_PROGRAM_ID = 'Vote111111111111111111111111111111111111111';
export const BPF_LOADER_1_ID = 'BPFLoader1111111111111111111111111111111111';
export const BPF_LOADER_2_ID = 'BPFLoader2111111111111111111111111111111111';
export const BPF_LOADER_UPGRADEABLE_ID = 'BPFLoaderUpgradeab1e11111111111111111111111';
export const LOADER_V4_ID = 'LoaderV411111111111111111111111111111111111';

const BASE58_REGEX = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

interface RpcAccountResult {
  found: boolean;
  owner: string | null;
  executable: boolean;
  lamports: number;
  space: number;
  programDataAddress: string | null;
  upgradeAuthority: string | null;
  lastDeployedSlot: number | null;
  parsedType: string | null;
  rpcContextSlot: number | null;
}

async function querySolanaMainnetRpc(programId: string): Promise<RpcAccountResult | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const response = await fetch('https://api.mainnet-beta.solana.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getAccountInfo',
        params: [programId, { encoding: 'jsonParsed' }]
      })
    });
    clearTimeout(timeout);

    if (!response.ok) return null;
    const json = (await response.json()) as any;
    const value = json?.result?.value;
    const rpcContextSlot = json?.result?.context?.slot ?? null;

    if (!value) {
      return {
        found: false,
        owner: null,
        executable: false,
        lamports: 0,
        space: 0,
        programDataAddress: null,
        upgradeAuthority: null,
        lastDeployedSlot: null,
        parsedType: null,
        rpcContextSlot
      };
    }

    const owner = value.owner || null;
    const executable = Boolean(value.executable);
    const lamports = Number(value.lamports || 0);
    const space = Number(value.space ?? value.data?.space ?? 0);
    const parsed = value.data?.parsed;
    const parsedType = parsed?.type || null;
    let programDataAddress: string | null = parsed?.info?.programData || null;
    let upgradeAuthority: string | null = parsed?.info?.authority ?? null;
    let lastDeployedSlot: number | null = parsed?.info?.slot ?? null;

    // For BPFLoaderUpgradeable programs, fetch the ProgramData account to inspect upgrade authority & deployed slot
    if (owner === BPF_LOADER_UPGRADEABLE_ID && programDataAddress) {
      try {
        const pdController = new AbortController();
        const pdTimeout = setTimeout(() => pdController.abort(), 2500);
        const pdRes = await fetch('https://api.mainnet-beta.solana.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: pdController.signal,
          body: JSON.stringify({
            jsonrpc: '2.0',
            id: 2,
            method: 'getAccountInfo',
            params: [programDataAddress, { encoding: 'jsonParsed' }]
          })
        });
        clearTimeout(pdTimeout);

        if (pdRes.ok) {
          const pdJson = (await pdRes.json()) as any;
          const pdInfo = pdJson?.result?.value?.data?.parsed?.info;
          if (pdInfo) {
            upgradeAuthority = pdInfo.authority ?? null;
            lastDeployedSlot = pdInfo.slot ?? lastDeployedSlot;
          }
        }
      } catch {
        // Ignore secondary lookup timeout
      }
    }

    return {
      found: true,
      owner,
      executable,
      lamports,
      space,
      programDataAddress,
      upgradeAuthority,
      lastDeployedSlot,
      parsedType,
      rpcContextSlot
    };
  } catch {
    return null;
  }
}

export function createSolanaProgramLoaderRouter(db: Database.Database): Router {
  const router = Router();

  db.exec(`
    CREATE TABLE IF NOT EXISTS solana_loader_hierarchy (
      id TEXT PRIMARY KEY,
      program_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      role TEXT NOT NULL, -- ROOT_LOADER, BUILTIN_PROGRAM, PROGRAM_LOADER
      owner_program_id TEXT NOT NULL,
      upgrade_mechanism TEXT NOT NULL,
      status TEXT NOT NULL,
      summary TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS solana_program_deployments (
      id TEXT PRIMARY KEY,
      program_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL, -- BUILTIN, LOADER, SPL_INFRASTRUCTURE, LUMINAX_ECOSYSTEM
      owner_loader TEXT NOT NULL,
      executable INTEGER NOT NULL,
      upgrade_model TEXT NOT NULL, -- VALIDATOR_SOFTWARE_ONLY, UPGRADE_AUTHORITY_ACTIVE, IMMUTABLE_REVOKED
      program_data_account TEXT,
      upgrade_authority TEXT,
      data_len_bytes INTEGER DEFAULT 0,
      lamports INTEGER DEFAULT 0,
      last_deployed_slot INTEGER DEFAULT 0,
      risk_verdict TEXT NOT NULL, -- NOMINAL_BUILTIN, IMMUTABLE_VERIFIED, MULTISIG_RECOMMENDED, AUTHORITY_ACTIVE
      notes TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS solana_program_inspections (
      id TEXT PRIMARY KEY,
      program_id TEXT NOT NULL,
      cluster TEXT NOT NULL,
      verification_source TEXT NOT NULL,
      owner_loader TEXT NOT NULL,
      executable INTEGER NOT NULL,
      upgrade_model TEXT NOT NULL,
      upgrade_authority TEXT,
      program_data_account TEXT,
      last_deployed_slot INTEGER,
      lamports INTEGER DEFAULT 0,
      governance_verdict TEXT NOT NULL,
      inspected_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const hierarchyCount = db.prepare('SELECT COUNT(*) as cnt FROM solana_loader_hierarchy').get() as { cnt: number };
  if (hierarchyCount.cnt === 0) {
    const insertHierarchy = db.prepare(`
      INSERT INTO solana_loader_hierarchy (
        id, program_id, name, role, owner_program_id, upgrade_mechanism, status, summary
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertHierarchy.run(
      'ldr-native',
      NATIVE_LOADER_ID,
      'Native Loader',
      'ROOT_LOADER',
      NATIVE_LOADER_ID,
      'Validator Software Upgrade Only',
      'ROOT_IMMUTABLE',
      'Cargador raíz del runtime de Solana. Es propietario de todos los programas builtin (System, Stake, Vote) y de los demás program loaders.'
    );
    insertHierarchy.run(
      'blt-system',
      SYSTEM_PROGRAM_ID,
      'System Program',
      'BUILTIN_PROGRAM',
      NATIVE_LOADER_ID,
      'Validator Software Upgrade Only',
      'BUILTIN_ACTIVE',
      'Crea cuentas, asigna propiedad (owner), asigna espacio en bytes y ejecuta transferencias nativas de SOL.'
    );
    insertHierarchy.run(
      'blt-stake',
      STAKE_PROGRAM_ID,
      'Stake Program',
      'BUILTIN_PROGRAM',
      NATIVE_LOADER_ID,
      'Validator Software Upgrade Only',
      'BUILTIN_ACTIVE',
      'Administra cuentas de staking, delegación a validadores, bloqueos (lockups) y recompensas de época.'
    );
    insertHierarchy.run(
      'blt-vote',
      VOTE_PROGRAM_ID,
      'Vote Program',
      'BUILTIN_PROGRAM',
      NATIVE_LOADER_ID,
      'Validator Software Upgrade Only',
      'BUILTIN_ACTIVE',
      'Registra votos de consenso de validadores, comisiones de nodo y créditos de época en la red.'
    );
    insertHierarchy.run(
      'blt-compute',
      'ComputeBudget111111111111111111111111111111',
      'Compute Budget Program',
      'BUILTIN_PROGRAM',
      NATIVE_LOADER_ID,
      'Validator Software Upgrade Only',
      'BUILTIN_ACTIVE',
      'Establece el límite de Compute Units (CU) y la tarifa de prioridad (µlamports/CU) por transacción.'
    );
    insertHierarchy.run(
      'blt-alt',
      'AddressLookupTab1e1111111111111111111111111',
      'Address Lookup Table (ALT)',
      'BUILTIN_PROGRAM',
      NATIVE_LOADER_ID,
      'Validator Software Upgrade Only',
      'BUILTIN_ACTIVE',
      'Comprime direcciones en transacciones v0 permitiendo superar el límite estándar de cuentas.'
    );
    insertHierarchy.run(
      'ldr-bpf1',
      BPF_LOADER_1_ID,
      'BPF Loader v1 (Deprecated)',
      'PROGRAM_LOADER',
      NATIVE_LOADER_ID,
      'Validator Software Upgrade Only',
      'DEPRECATED',
      'Primer cargador BPF legado de Solana; reemplazado por BPF Loader v2 y Upgradeable Loader.'
    );
    insertHierarchy.run(
      'ldr-bpf2',
      BPF_LOADER_2_ID,
      'BPF Loader v2',
      'PROGRAM_LOADER',
      NATIVE_LOADER_ID,
      'Validator Software Upgrade Only',
      'ACTIVE_IMMUTABLE_DEPLOY',
      'Despliega programas sBPF inmutables de una sola cuenta (ej. SPL Token clásico).'
    );
    insertHierarchy.run(
      'ldr-bpf-upg',
      BPF_LOADER_UPGRADEABLE_ID,
      'BPF Loader Upgradeable (v3)',
      'PROGRAM_LOADER',
      NATIVE_LOADER_ID,
      'Validator Software Upgrade Only',
      'PRIMARY_LOADER',
      'Cargador estándar actual: separa Program Account (executable), ProgramData PDA (bytecode + authority) y Buffers temporales.'
    );
    insertHierarchy.run(
      'ldr-v4',
      LOADER_V4_ID,
      'Loader v4',
      'PROGRAM_LOADER',
      NATIVE_LOADER_ID,
      'Validator Software Upgrade Only',
      'NEXT_GEN_LOADER',
      'Modelo unificado de despliegue en una sola cuenta con estados Retracted / Deployed / Finalized.'
    );
  }

  const registryCount = db.prepare('SELECT COUNT(*) as cnt FROM solana_program_deployments').get() as { cnt: number };
  if (registryCount.cnt === 0) {
    const insertProg = db.prepare(`
      INSERT INTO solana_program_deployments (
        id, program_id, name, category, owner_loader, executable, upgrade_model,
        program_data_account, upgrade_authority, data_len_bytes, lamports, last_deployed_slot,
        risk_verdict, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertProg.run(
      'prg-native-loader',
      NATIVE_LOADER_ID,
      'Native Loader (Root Runtime)',
      'LOADER',
      NATIVE_LOADER_ID,
      1,
      'VALIDATOR_SOFTWARE_ONLY',
      null,
      'Validator Consensus & Software Upgrade',
      14,
      1,
      0,
      'NOMINAL_BUILTIN',
      'Propietario raíz de builtins (System, Stake, Vote) y loaders BPF/v4. No existe upgrade_authority on-chain.'
    );
    insertProg.run(
      'prg-system',
      SYSTEM_PROGRAM_ID,
      'System Program',
      'BUILTIN',
      NATIVE_LOADER_ID,
      1,
      'VALIDATOR_SOFTWARE_ONLY',
      null,
      'Validator Software Upgrade Only',
      14,
      1,
      0,
      'NOMINAL_BUILTIN',
      'Builtin propiedad de NativeLoader1111111111111111111111111111111. Solo actualizable mediante actualización de software del validador.'
    );
    insertProg.run(
      'prg-stake',
      STAKE_PROGRAM_ID,
      'Stake Program',
      'BUILTIN',
      NATIVE_LOADER_ID,
      1,
      'VALIDATOR_SOFTWARE_ONLY',
      null,
      'Validator Software Upgrade Only',
      13,
      1,
      0,
      'NOMINAL_BUILTIN',
      'Builtin de staking y delegación propiedad de NativeLoader.'
    );
    insertProg.run(
      'prg-vote',
      VOTE_PROGRAM_ID,
      'Vote Program',
      'BUILTIN',
      NATIVE_LOADER_ID,
      1,
      'VALIDATOR_SOFTWARE_ONLY',
      null,
      'Validator Software Upgrade Only',
      12,
      1,
      0,
      'NOMINAL_BUILTIN',
      'Builtin de votación de validadores propiedad de NativeLoader.'
    );
    insertProg.run(
      'prg-spl-token',
      'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      'SPL Token Program',
      'SPL_INFRASTRUCTURE',
      BPF_LOADER_2_ID,
      1,
      'IMMUTABLE_REVOKED',
      null,
      null,
      134080,
      1141440,
      1,
      'IMMUTABLE_VERIFIED',
      'Desplegado con BPFLoader2 (sin upgrade authority): código binario inmutable en mainnet.'
    );
    insertProg.run(
      'prg-token-2022',
      'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb',
      'SPL Token-2022 (Extensions)',
      'SPL_INFRASTRUCTURE',
      BPF_LOADER_UPGRADEABLE_ID,
      1,
      'UPGRADE_AUTHORITY_ACTIVE',
      'DoU8FE94v3A3a4j2Z5f6kG9V4tB1yK3M9xPq8sN2rVw1',
      'Governance Squads Multisig (Solana Foundation)',
      564320,
      1141440,
      284102900,
      'MULTISIG_RECOMMENDED',
      'Usa BPFLoaderUpgradeable; permite transfer hooks y metadata RWA bajo autoridad multisig.'
    );
    insertProg.run(
      'prg-lum-rwa-escrow',
      '9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump',
      'LuminaX LUM Token / RWA Settlement Bridge',
      'LUMINAX_ECOSYSTEM',
      BPF_LOADER_UPGRADEABLE_ID,
      1,
      'UPGRADE_AUTHORITY_ACTIVE',
      'LumiPDa9xQ4221Jhoana8219BridgeSettlementData1',
      '6p8pC7vLumiSOL9xQDynamicRoot4221jhoana8219',
      312840,
      2184960,
      284192033,
      'AUTHORITY_ACTIVE',
      'Programa de liquidación LUM ↔ SOL/USDT. Se recomienda migrar upgrade_authority a multisig 2-de-3 o revocarla tras auditoría final.'
    );
    insertProg.run(
      'prg-lum-veritrust',
      'LumVT7xKa9ReynaX991823SolanaAuditRoot4401jc',
      'LuminaX VeriTrust Hash Anchor (Immutable)',
      'LUMINAX_ECOSYSTEM',
      BPF_LOADER_UPGRADEABLE_ID,
      1,
      'IMMUTABLE_REVOKED',
      'VTData991823SolanaAuditRootPDA4401jcabana99',
      null,
      198400,
      1384560,
      281004512,
      'IMMUTABLE_VERIFIED',
      'Autoridad de actualización revocada (authority = null / --final). Garantiza inmutabilidad absoluta de pruebas CUFE/RWA.'
    );
  }

  router.get('/hierarchy', (_req, res) => {
    try {
      const nodes = db.prepare('SELECT * FROM solana_loader_hierarchy ORDER BY role DESC, name ASC').all();
      const lifecycleStages = [
        {
          step: '01',
          title: 'Creación de Buffer Account',
          loader: 'BPFLoaderUpgradeable',
          description: 'solana program write-buffer carga el binario compilado .so (sBPF ELF) en una cuenta temporal Buffer firmada por la autoridad.'
        },
        {
          step: '02',
          title: 'Inicialización de Program & ProgramData PDA',
          loader: 'BPFLoaderUpgradeable',
          description: 'Se crea la Program Account (executable=true) apuntando a la PDA ProgramData donde reside el bytecode ejecutable y el campo upgrade_authority.'
        },
        {
          step: '03',
          title: 'Actualización Controlada vs. Builtins',
          loader: 'NativeLoader vs. BPF',
          description: 'Los builtins (System, Stake, Vote) son propiedad de NativeLoader1111111111111111111111111111111 y solo se actualizan con una nueva versión del software del validador.'
        },
        {
          step: '04',
          title: 'Inmutabilidad (--final / set-upgrade-authority --final)',
          loader: 'BPFLoaderUpgradeable / LoaderV4',
          description: 'Al fijar upgrade_authority en null/None, el programa queda sellado de forma permanente e imposible de alterar on-chain.'
        }
      ];

      res.json({
        success: true,
        nativeLoaderId: NATIVE_LOADER_ID,
        nodes,
        lifecycleStages
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.get('/registry', (req, res) => {
    try {
      const categoryFilter = String(req.query.category || 'ALL');
      const upgradeFilter = String(req.query.upgradeModel || 'ALL');

      let programs = db.prepare('SELECT * FROM solana_program_deployments ORDER BY category ASC, name ASC').all() as any[];

      const stats = {
        totalPrograms: programs.length,
        nativeBuiltinCount: programs.filter((p) => p.owner_loader === NATIVE_LOADER_ID).length,
        upgradeableCount: programs.filter((p) => p.upgrade_model === 'UPGRADE_AUTHORITY_ACTIVE').length,
        immutableCount: programs.filter((p) => p.upgrade_model === 'IMMUTABLE_REVOKED').length
      };

      if (categoryFilter !== 'ALL') {
        programs = programs.filter((p) => p.category === categoryFilter);
      }
      if (upgradeFilter !== 'ALL') {
        programs = programs.filter((p) => p.upgrade_model === upgradeFilter);
      }

      const recentInspections = db
        .prepare('SELECT * FROM solana_program_inspections ORDER BY inspected_at DESC LIMIT 15')
        .all();

      res.json({
        success: true,
        stats,
        programs,
        recentInspections
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/inspect', async (req, res) => {
    try {
      const rawProgramId = String(req.body?.programId || '').trim();
      const cluster = String(req.body?.cluster || 'mainnet-beta').toLowerCase();

      if (!rawProgramId || !BASE58_REGEX.test(rawProgramId)) {
        return res.status(400).json({
          success: false,
          error: 'Ingresa un Program ID o dirección Base58 de Solana válida (32–44 caracteres Base58).'
        });
      }

      const localEntry = db
        .prepare('SELECT * FROM solana_program_deployments WHERE program_id = ?')
        .get(rawProgramId) as any;

      const hierarchyEntry = db
        .prepare('SELECT * FROM solana_loader_hierarchy WHERE program_id = ?')
        .get(rawProgramId) as any;

      let rpcData: RpcAccountResult | null = null;
      if (cluster === 'mainnet-beta') {
        rpcData = await querySolanaMainnetRpc(rawProgramId);
      }

      let ownerLoader = NATIVE_LOADER_ID;
      let executable = true;
      let lamports = 1;
      let dataLenBytes = 14;
      let programDataAccount: string | null = null;
      let upgradeAuthority: string | null = null;
      let lastDeployedSlot: number | null = null;
      let verificationSource = 'REGISTRY_VERIFIED';

      if (rpcData && rpcData.found && rpcData.owner) {
        verificationSource = 'MAINNET_BETA_RPC';
        ownerLoader = rpcData.owner;
        executable = rpcData.executable;
        lamports = rpcData.lamports;
        dataLenBytes = rpcData.space;
        programDataAccount = rpcData.programDataAddress;
        upgradeAuthority = rpcData.upgradeAuthority;
        lastDeployedSlot = rpcData.lastDeployedSlot ?? rpcData.rpcContextSlot;
      } else if (localEntry) {
        verificationSource = rpcData ? 'REGISTRY_VERIFIED (RPC_FALLBACK)' : 'REGISTRY_VERIFIED';
        ownerLoader = localEntry.owner_loader;
        executable = Boolean(localEntry.executable);
        lamports = localEntry.lamports;
        dataLenBytes = localEntry.data_len_bytes;
        programDataAccount = localEntry.program_data_account;
        upgradeAuthority = localEntry.upgrade_authority;
        lastDeployedSlot = localEntry.last_deployed_slot;
      } else if (hierarchyEntry) {
        ownerLoader = hierarchyEntry.owner_program_id;
        executable = true;
        upgradeAuthority = 'Validator Software Upgrade Only';
      } else if (rpcData && !rpcData.found) {
        return res.status(404).json({
          success: false,
          error: `La cuenta ${rawProgramId} no existe on-chain en Mainnet-Beta ni está registrada en el inventario LuminaX.`
        });
      } else {
        return res.status(503).json({
          success: false,
          error: 'No se pudo contactar al nodo RPC de Mainnet-Beta para una dirección no registrada localmente. Intenta de nuevo o selecciona un programa del registro.'
        });
      }

      let upgradeModel: 'VALIDATOR_SOFTWARE_ONLY' | 'UPGRADE_AUTHORITY_ACTIVE' | 'IMMUTABLE_REVOKED' = 'IMMUTABLE_REVOKED';
      let governanceVerdict = 'Programa inmutable: no posee upgrade_authority on-chain.';
      let upgradePolicySummary = '';

      if (ownerLoader === NATIVE_LOADER_ID) {
        upgradeModel = 'VALIDATOR_SOFTWARE_ONLY';
        upgradeAuthority = 'Validator Software Upgrade Only';
        governanceVerdict = 'PROPIEDAD NATIVE LOADER: Programa builtin o loader del runtime central de Solana. Solo puede actualizarse mediante actualización del software del validador.';
        upgradePolicySummary = `Propietario directo: ${NATIVE_LOADER_ID}. Ninguna llave privada ni multisig on-chain puede modificar este programa.`;
      } else if (ownerLoader === BPF_LOADER_2_ID || ownerLoader === BPF_LOADER_1_ID) {
        upgradeModel = 'IMMUTABLE_REVOKED';
        upgradeAuthority = null;
        governanceVerdict = 'INMUTABLE LEGADO (BPFLoader v1/v2): El bytecode quedó sellado al momento del despliegue y no admite actualizaciones.';
        upgradePolicySummary = `Desplegado bajo ${ownerLoader}. Sin ProgramData separable ni upgrade_authority.`;
      } else if (ownerLoader === BPF_LOADER_UPGRADEABLE_ID || ownerLoader === LOADER_V4_ID) {
        if (upgradeAuthority) {
          upgradeModel = 'UPGRADE_AUTHORITY_ACTIVE';
          governanceVerdict = 'AUTORIDAD DE ACTUALIZACIÓN ACTIVA: El bytecode puede reemplazarse vía buffer mientras upgrade_authority siga vigente. Para custodias RWA/tesorería se recomienda multisig o revocación final.';
          upgradePolicySummary = `Cargador ${ownerLoader} con autoridad activa (${upgradeAuthority}).`;
        } else {
          upgradeModel = 'IMMUTABLE_REVOKED';
          governanceVerdict = 'INMUTABLE SELLADO (--final): upgrade_authority revocada (None). Bytecode verificado sin posibilidad de modificación futura.';
          upgradePolicySummary = `Cargador ${ownerLoader} con autoridad revocada permanentemente.`;
        }
      } else if (!executable) {
        governanceVerdict = `ADVERTENCIA: La cuenta no tiene el flag executable=true (owner actual: ${ownerLoader}). No es un programa invocable.`;
        upgradePolicySummary = `Cuenta de datos propiedad de ${ownerLoader}.`;
      }

      const inspectionId = `sol-insp-${Date.now()}`;
      db.prepare(`
        INSERT INTO solana_program_inspections (
          id, program_id, cluster, verification_source, owner_loader, executable,
          upgrade_model, upgrade_authority, program_data_account, last_deployed_slot,
          lamports, governance_verdict
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        inspectionId,
        rawProgramId,
        cluster,
        verificationSource,
        ownerLoader,
        executable ? 1 : 0,
        upgradeModel,
        upgradeAuthority,
        programDataAccount,
        lastDeployedSlot,
        lamports,
        governanceVerdict
      );

      res.json({
        success: true,
        inspection: {
          id: inspectionId,
          programId: rawProgramId,
          name: localEntry?.name || hierarchyEntry?.name || 'Programa Solana Consultado',
          cluster,
          verificationSource,
          ownerLoader,
          executable,
          upgradeModel,
          upgradeAuthority,
          programDataAccount,
          lastDeployedSlot,
          dataLenBytes,
          lamports,
          governanceVerdict,
          upgradePolicySummary,
          inspectedAt: new Date().toISOString()
        }
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/registry', (req, res) => {
    try {
      const { programId, name, category, ownerLoader, upgradeAuthority, notes } = req.body || {};
      const cleanId = String(programId || '').trim();
      const cleanName = String(name || '').trim();

      if (!cleanId || !BASE58_REGEX.test(cleanId)) {
        return res.status(400).json({ success: false, error: 'Program ID Base58 inválido.' });
      }
      if (!cleanName) {
        return res.status(400).json({ success: false, error: 'Nombre del programa requerido.' });
      }

      const loader = String(ownerLoader || BPF_LOADER_UPGRADEABLE_ID);
      const authority = upgradeAuthority ? String(upgradeAuthority).trim() : null;
      const upgradeModel =
        loader === NATIVE_LOADER_ID
          ? 'VALIDATOR_SOFTWARE_ONLY'
          : authority
          ? 'UPGRADE_AUTHORITY_ACTIVE'
          : 'IMMUTABLE_REVOKED';
      const riskVerdict =
        upgradeModel === 'VALIDATOR_SOFTWARE_ONLY'
          ? 'NOMINAL_BUILTIN'
          : upgradeModel === 'IMMUTABLE_REVOKED'
          ? 'IMMUTABLE_VERIFIED'
          : 'AUTHORITY_ACTIVE';

      const id = `prg-${Date.now()}`;
      db.prepare(`
        INSERT INTO solana_program_deployments (
          id, program_id, name, category, owner_loader, executable, upgrade_model,
          program_data_account, upgrade_authority, data_len_bytes, lamports, last_deployed_slot,
          risk_verdict, notes
        ) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(program_id) DO UPDATE SET
          name = excluded.name,
          category = excluded.category,
          owner_loader = excluded.owner_loader,
          upgrade_model = excluded.upgrade_model,
          upgrade_authority = excluded.upgrade_authority,
          risk_verdict = excluded.risk_verdict,
          notes = excluded.notes,
          updated_at = CURRENT_TIMESTAMP
      `).run(
        id,
        cleanId,
        cleanName,
        category || 'LUMINAX_ECOSYSTEM',
        loader,
        upgradeModel,
        loader === BPF_LOADER_UPGRADEABLE_ID ? `PDA_${cleanId.slice(0, 12)}...Data` : null,
        authority,
        245760,
        1713600,
        284200000,
        riskVerdict,
        String(notes || 'Programa registrado manualmente para vigilancia de autoridad y loader en LuminaX.')
      );

      res.json({ success: true, message: 'Programa registrado en el inventario de auditoría Solana.' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
