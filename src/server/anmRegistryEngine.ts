import Database from 'better-sqlite3';
import crypto from 'crypto';
import { SOVEREIGN_MATRICULA, emitComplianceSyncEvent } from './complianceSyncEngine';

export type AnmAccountStatus =
  | 'ACTIVO_PENDIENTE_VERIFICACION'
  | 'VERIFICADO_ACTIVO'
  | 'EN_SUBSANACION'
  | 'BLOQUEADO';

export type AnmRucomStatus = 'PENDIENTE_INSCRIPCION' | 'EN_TRAMITE' | 'ACTIVO' | 'NO_APLICA';

export interface AnmAccountProfile {
  id: string;
  event_id: string;
  client_id: string;
  client_name: string;
  sovereign_nit: string;
  sovereign_dv: string;
  sovereign_cc: string;
  matricula_mercantil: string;
  contact_email: string;
  source_email: string;
  support_phone: string;
  postal_code: string;
  registered_at_co: string;
  account_status: AnmAccountStatus;
  account_status_label: string;
  email_activated_confirmed: number;
  password_changed_confirmed: number;
  rut_linked_confirmed: number;
  rucom_status: AnmRucomStatus;
  radicado_numero: string;
  notes: string;
  credential_protection_mode: string;
  updated_at: string;
}

export interface AnmEventRow {
  id: string;
  action: string;
  severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  message: string;
  details_json: string;
  actor_email: string;
  created_at: string;
}

const ALLOWED_ACCOUNT_STATUSES: AnmAccountStatus[] = [
  'ACTIVO_PENDIENTE_VERIFICACION',
  'VERIFICADO_ACTIVO',
  'EN_SUBSANACION',
  'BLOQUEADO',
];

const ALLOWED_RUCOM_STATUSES: AnmRucomStatus[] = [
  'PENDIENTE_INSCRIPCION',
  'EN_TRAMITE',
  'ACTIVO',
  'NO_APLICA',
];

const FORBIDDEN_SECRET_KEYS = new Set([
  'password',
  'temp_password',
  'temporary_password',
  'temporaryPassword',
  'contrasena',
  'contraseña',
  'clave',
  'secret',
  'token',
]);

const STATUS_LABELS: Record<AnmAccountStatus, string> = {
  ACTIVO_PENDIENTE_VERIFICACION: 'Activo / pendiente de verificación',
  VERIFICADO_ACTIVO: 'Verificado y activo en AnnA Minería',
  EN_SUBSANACION: 'En subsanación / revisión ANM',
  BLOQUEADO: 'Cuenta bloqueada o requiere soporte ANM',
};

function tableExists(db: Database.Database, tableName: string): boolean {
  const row = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(tableName) as { name?: string } | undefined;
  return Boolean(row?.name);
}

function computeLedgerHash(
  id: number,
  timestamp: string,
  type: string,
  data: string,
  prevHash: string | null
): string {
  return crypto
    .createHash('sha256')
    .update(`${id}${timestamp}${type}${data}${prevHash}`)
    .digest('hex');
}

function appendAuditLedgerEntry(
  db: Database.Database,
  type: string,
  payload: Record<string, unknown>
): string | null {
  if (!tableExists(db, 'ledger')) return null;
  const dataStr = JSON.stringify(payload);
  const lastEntry = db
    .prepare('SELECT hash FROM ledger ORDER BY id DESC LIMIT 1')
    .get() as { hash: string } | undefined;
  const prevHash = lastEntry ? lastEntry.hash : '0';

  const info = db
    .prepare('INSERT INTO ledger (type, data, prev_hash, hash) VALUES (?, ?, ?, ?)')
    .run(type, dataStr, prevHash, 'TEMP');
  const newId = Number(info.lastInsertRowid);
  const entry = db.prepare('SELECT timestamp FROM ledger WHERE id = ?').get(newId) as {
    timestamp: string;
  };
  const finalHash = computeLedgerHash(newId, entry.timestamp, type, dataStr, prevHash);
  db.prepare('UPDATE ledger SET hash = ? WHERE id = ?').run(finalHash, newId);
  return finalHash;
}

function recordAnmEvent(
  db: Database.Database,
  params: {
    action: string;
    severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
    message: string;
    details?: Record<string, unknown>;
    actorEmail?: string;
  }
) {
  db.prepare(`
    INSERT INTO anm_events (
      id, action, severity, message, details_json, actor_email, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    `anm_evt_${crypto.randomUUID()}`,
    params.action,
    params.severity,
    params.message,
    JSON.stringify(params.details || {}),
    params.actorEmail || 'jhoanacabana16@gmail.com',
    new Date().toISOString()
  );
}

function assertNoSecretFields(payload: Record<string, unknown>) {
  for (const key of Object.keys(payload)) {
    if (key === 'password_changed_confirmed') {
      const val = payload[key];
      if (val !== undefined && typeof val !== 'boolean' && val !== 0 && val !== 1) {
        throw Object.assign(
          new Error('password_changed_confirmed debe ser un indicador booleano (sí/no).'),
          { statusCode: 400 }
        );
      }
      continue;
    }
    const normalized = key.toLowerCase();
    if (
      FORBIDDEN_SECRET_KEYS.has(key) ||
      normalized.includes('password') ||
      normalized.includes('contrasena') ||
      normalized.includes('contraseña')
    ) {
      throw Object.assign(
        new Error(
          'Por seguridad, nunca envíes ni guardes contraseñas en este panel. Cambia tu contraseña temporal directamente en el portal oficial AnnA Minería.'
        ),
        { statusCode: 400 }
      );
    }
  }
}

export function ensureAnmRegistrySchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS anm_account_profile (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL,
      client_id TEXT NOT NULL,
      client_name TEXT NOT NULL,
      sovereign_nit TEXT NOT NULL,
      sovereign_dv TEXT NOT NULL,
      sovereign_cc TEXT NOT NULL,
      matricula_mercantil TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      source_email TEXT NOT NULL,
      support_phone TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      registered_at_co TEXT NOT NULL,
      account_status TEXT NOT NULL,
      account_status_label TEXT NOT NULL,
      email_activated_confirmed INTEGER NOT NULL DEFAULT 0,
      password_changed_confirmed INTEGER NOT NULL DEFAULT 0,
      rut_linked_confirmed INTEGER NOT NULL DEFAULT 0,
      rucom_status TEXT NOT NULL DEFAULT 'PENDIENTE_INSCRIPCION',
      radicado_numero TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      credential_protection_mode TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS anm_events (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      severity TEXT NOT NULL,
      message TEXT NOT NULL,
      details_json TEXT NOT NULL DEFAULT '{}',
      actor_email TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const nowIso = new Date().toISOString();
  db.prepare(`
    INSERT OR IGNORE INTO anm_account_profile (
      id, event_id, client_id, client_name,
      sovereign_nit, sovereign_dv, sovereign_cc, matricula_mercantil,
      contact_email, source_email, support_phone, postal_code,
      registered_at_co, account_status, account_status_label,
      email_activated_confirmed, password_changed_confirmed, rut_linked_confirmed,
      rucom_status, radicado_numero, notes, credential_protection_mode, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'default',
    '1026153',
    '108148',
    'Jhoana PAOLA CABANA HERRERA',
    '1042422227',
    '1',
    '1042422227',
    SOVEREIGN_MATRICULA,
    'jhoanacabana16@gmail.com',
    'Anna_mineria@anm.gov.co',
    '01 8000 933 833',
    '111321',
    '2026-12-19 19:54:11-05:00',
    'ACTIVO_PENDIENTE_VERIFICACION',
    STATUS_LABELS.ACTIVO_PENDIENTE_VERIFICACION,
    0,
    0,
    0,
    'PENDIENTE_INSCRIPCION',
    '',
    'Registro confirmado por correo oficial ANM (Event ID 1026153, Client ID 108148). Pendiente activar enlace y cambiar contraseña temporal en portal AnnA Minería.',
    'ZERO_PASSWORD_STORAGE',
    nowIso
  );

  const eventCount = (
    db.prepare('SELECT COUNT(*) as cnt FROM anm_events').get() as { cnt: number }
  ).cnt;
  if (eventCount === 0) {
    recordAnmEvent(db, {
      action: 'REGISTRO_ANM_IMPORTADO',
      severity: 'INFO',
      message:
        'Registro oficial AnnA Minería integrado: Usuario 108148 · Evento 1026153 · Estado Activo/pendiente de verificación (19/12/2026 19:54:11). Contraseña temporal omitida por seguridad.',
      details: {
        eventId: '1026153',
        clientId: '108148',
        sourceEmail: 'Anna_mineria@anm.gov.co',
        passwordStored: false,
      },
    });
  }
}

export function getAnmAccountProfile(db: Database.Database): AnmAccountProfile {
  ensureAnmRegistrySchema(db);
  return db
    .prepare("SELECT * FROM anm_account_profile WHERE id = 'default'")
    .get() as AnmAccountProfile;
}

export function updateAnmAccountProfile(
  db: Database.Database,
  rawPatch: Record<string, unknown>,
  actorEmail = 'jhoanacabana16@gmail.com'
) {
  assertNoSecretFields(rawPatch || {});
  const current = getAnmAccountProfile(db);

  const accountStatus: AnmAccountStatus =
    typeof rawPatch.account_status === 'string' &&
    ALLOWED_ACCOUNT_STATUSES.includes(rawPatch.account_status as AnmAccountStatus)
      ? (rawPatch.account_status as AnmAccountStatus)
      : current.account_status;

  if (
    rawPatch.account_status !== undefined &&
    !ALLOWED_ACCOUNT_STATUSES.includes(rawPatch.account_status as AnmAccountStatus)
  ) {
    throw Object.assign(new Error('Estado de cuenta ANM no válido.'), { statusCode: 400 });
  }

  const rucomStatus: AnmRucomStatus =
    typeof rawPatch.rucom_status === 'string' &&
    ALLOWED_RUCOM_STATUSES.includes(rawPatch.rucom_status as AnmRucomStatus)
      ? (rawPatch.rucom_status as AnmRucomStatus)
      : current.rucom_status;

  if (
    rawPatch.rucom_status !== undefined &&
    !ALLOWED_RUCOM_STATUSES.includes(rawPatch.rucom_status as AnmRucomStatus)
  ) {
    throw Object.assign(new Error('Estado RUCOM no válido.'), { statusCode: 400 });
  }

  const emailActivated =
    rawPatch.email_activated_confirmed !== undefined
      ? rawPatch.email_activated_confirmed
        ? 1
        : 0
      : current.email_activated_confirmed;
  const passwordChanged =
    rawPatch.password_changed_confirmed !== undefined
      ? rawPatch.password_changed_confirmed
        ? 1
        : 0
      : current.password_changed_confirmed;
  const rutLinked =
    rawPatch.rut_linked_confirmed !== undefined
      ? rawPatch.rut_linked_confirmed
        ? 1
        : 0
      : current.rut_linked_confirmed;

  if (accountStatus === 'VERIFICADO_ACTIVO' && (!emailActivated || !passwordChanged)) {
    throw Object.assign(
      new Error(
        'Antes de marcar la cuenta como Verificada y Activa, confirma que activaste el enlace del correo y cambiaste la contraseña temporal en el portal ANM.'
      ),
      { statusCode: 409 }
    );
  }

  const radicadoNumero =
    typeof rawPatch.radicado_numero === 'string'
      ? rawPatch.radicado_numero.trim().slice(0, 64)
      : current.radicado_numero;
  const notes =
    typeof rawPatch.notes === 'string'
      ? rawPatch.notes.trim().slice(0, 600)
      : current.notes;
  const updatedAt = new Date().toISOString();
  const statusLabel = STATUS_LABELS[accountStatus];

  db.prepare(`
    UPDATE anm_account_profile SET
      account_status = ?,
      account_status_label = ?,
      email_activated_confirmed = ?,
      password_changed_confirmed = ?,
      rut_linked_confirmed = ?,
      rucom_status = ?,
      radicado_numero = ?,
      notes = ?,
      updated_at = ?
    WHERE id = 'default'
  `).run(
    accountStatus,
    statusLabel,
    emailActivated,
    passwordChanged,
    rutLinked,
    rucomStatus,
    radicadoNumero,
    notes,
    updatedAt
  );

  recordAnmEvent(db, {
    action: 'PERFIL_ANM_ACTUALIZADO',
    severity:
      accountStatus === 'VERIFICADO_ACTIVO'
        ? 'SUCCESS'
        : accountStatus === 'BLOQUEADO'
        ? 'ERROR'
        : accountStatus === 'EN_SUBSANACION'
        ? 'WARNING'
        : 'INFO',
    message: `Estado ANM (Usuario ${current.client_id}) actualizado a "${statusLabel}". RUCOM: ${rucomStatus}${radicadoNumero ? ` · Radicado: ${radicadoNumero}` : ''}.`,
    details: {
      accountStatus,
      rucomStatus,
      emailActivated: Boolean(emailActivated),
      passwordChanged: Boolean(passwordChanged),
      rutLinked: Boolean(rutLinked),
      radicadoNumero: radicadoNumero || null,
    },
    actorEmail,
  });

  const ledgerHash = appendAuditLedgerEntry(db, 'ANM_REGISTRY_UPDATE', {
    eventId: current.event_id,
    clientId: current.client_id,
    accountStatus,
    rucomStatus,
    radicadoNumero: radicadoNumero || null,
    passwordStored: false,
    updatedBy: actorEmail,
    updatedAt,
  });

  emitComplianceSyncEvent({
    type: 'AUDIT_VERIFIED',
    timestamp: updatedAt,
    message: `ANM AnnA Minería (${current.client_id}): ${statusLabel}.`,
  });

  return {
    profile: getAnmAccountProfile(db),
    ledgerHash,
  };
}

export function addAnmMilestoneEvent(
  db: Database.Database,
  rawPayload: Record<string, unknown>,
  actorEmail = 'jhoanacabana16@gmail.com'
) {
  assertNoSecretFields(rawPayload || {});
  const message =
    typeof rawPayload.message === 'string' ? rawPayload.message.trim().slice(0, 400) : '';
  if (!message) {
    throw Object.assign(new Error('Escribe una nota o novedad verificada de ANM.'), {
      statusCode: 400,
    });
  }
  const allowedSeverity = new Set(['INFO', 'SUCCESS', 'WARNING', 'ERROR']);
  const severity =
    typeof rawPayload.severity === 'string' && allowedSeverity.has(rawPayload.severity)
      ? (rawPayload.severity as 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR')
      : 'INFO';
  const radicado =
    typeof rawPayload.radicado === 'string' ? rawPayload.radicado.trim().slice(0, 64) : '';

  const profile = getAnmAccountProfile(db);
  recordAnmEvent(db, {
    action: 'HITOS_PORTAL_ANM',
    severity,
    message: radicado ? `[Radicado ${radicado}] ${message}` : message,
    details: { clientId: profile.client_id, eventId: profile.event_id, radicado: radicado || null },
    actorEmail,
  });

  const ledgerHash = appendAuditLedgerEntry(db, 'ANM_PORTAL_MILESTONE', {
    clientId: profile.client_id,
    eventId: profile.event_id,
    radicado: radicado || null,
    severity,
    recordedBy: actorEmail,
    recordedAt: new Date().toISOString(),
  });

  return { ledgerHash };
}

export function getAnmRegistryStatus(db: Database.Database) {
  const profile = getAnmAccountProfile(db);
  const events = db
    .prepare('SELECT * FROM anm_events ORDER BY created_at DESC, rowid DESC LIMIT 25')
    .all() as AnmEventRow[];

  const checklist = [
    {
      code: 'ANM_EMAIL_REGISTERED',
      label: 'Correo oficial de registro recibido de AnnA Minería',
      completed: true,
      detail: `Event ID ${profile.event_id} · Usuario ${profile.client_id} (${profile.registered_at_co}).`,
    },
    {
      code: 'ANM_ACTIVATION_LINK',
      label: 'Enlace "Activación del registro de usuario" abierto',
      completed: Boolean(profile.email_activated_confirmed),
      detail: profile.email_activated_confirmed
        ? 'Confirmado por el operador.'
        : 'Abre tu correo original de Anna_mineria@anm.gov.co y haz clic en el enlace oficial de activación.',
    },
    {
      code: 'ANM_PASSWORD_CHANGED',
      label: 'Contraseña temporal reemplazada en el portal oficial ANM',
      completed: Boolean(profile.password_changed_confirmed),
      detail: profile.password_changed_confirmed
        ? 'Confirmado. No se almacena la nueva contraseña aquí.'
        : 'Pendiente cambiar la contraseña temporal directamente en AnnA Minería (por seguridad nunca la guardamos aquí).',
    },
    {
      code: 'ANM_ACCOUNT_VERIFIED',
      label: 'Cuenta verificada y activa para trámites mineros',
      completed: profile.account_status === 'VERIFICADO_ACTIVO',
      detail: STATUS_LABELS[profile.account_status] || profile.account_status,
    },
    {
      code: 'ANM_RUT_LINKED',
      label: 'RUT / NIT 1042422227-1 y RUCOM / radicado verificados',
      completed: Boolean(profile.rut_linked_confirmed),
      detail: profile.rut_linked_confirmed
        ? `Confirmado · RUCOM: ${profile.rucom_status}${profile.radicado_numero ? ` · Radicado ${profile.radicado_numero}` : ''}.`
        : 'Pendiente validar coincidencia de RUT y estado RUCOM dentro de AnnA Minería.',
    },
  ];

  const completedSteps = checklist.filter((c) => c.completed).length;
  const totalSteps = checklist.length;
  const completionPct = Math.round((completedSteps / totalSteps) * 100);

  let nextRecommendedStep = '';
  if (!profile.email_activated_confirmed) {
    nextRecommendedStep =
      'Paso 1: Abre el correo de Anna_mineria@anm.gov.co y entra al enlace "Activación del registro de usuario".';
  } else if (!profile.password_changed_confirmed) {
    nextRecommendedStep =
      'Paso 2: Inicia sesión con el usuario 108148 en AnnA Minería y cambia inmediatamente la contraseña temporal.';
  } else if (profile.account_status !== 'VERIFICADO_ACTIVO') {
    nextRecommendedStep =
      'Paso 3: Confirma en el portal que el estado pasó de "Activo/pendiente de verificación" a verificado/activo y actualízalo aquí.';
  } else if (!profile.rut_linked_confirmed) {
    nextRecommendedStep =
      'Paso 4: Verifica tus datos de RUT (NIT 1042422227-1), estado RUCOM y registra cualquier radicado oficial.';
  } else {
    nextRecommendedStep =
      'Cuenta AnnA Minería (108148) lista y verificada para gestión de trámites y trazabilidad de radicados.';
  }

  return {
    profile,
    checklist,
    progress: {
      completedSteps,
      totalSteps,
      completionPct,
    },
    nextRecommendedStep,
    securityNotice:
      'La contraseña temporal del correo ANM NO se almacena ni se muestra en esta plataforma. Gestiona tu clave exclusivamente en el portal oficial AnnA Minería.',
    events: events.map((e) => ({
      ...e,
      details: JSON.parse(e.details_json || '{}'),
    })),
    honestScopeNote:
      'Este módulo lleva el control verificado y auditado de tu registro real en AnnA Minería (Usuario 108148, Evento 1026153). No realiza inicio de sesión automático ni altera el portal gubernamental de la ANM.',
  };
}
