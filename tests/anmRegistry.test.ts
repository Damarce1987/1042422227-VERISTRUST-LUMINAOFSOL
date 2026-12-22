import { describe, it, expect, beforeEach } from 'vitest';
import Database from 'better-sqlite3';
import {
  addAnmMilestoneEvent,
  ensureAnmRegistrySchema,
  getAnmRegistryStatus,
  updateAnmAccountProfile,
} from '../src/server/anmRegistryEngine';

function createTestDb() {
  const db = new Database(':memory:');
  db.exec(`
    CREATE TABLE ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      type TEXT NOT NULL,
      data TEXT NOT NULL,
      prev_hash TEXT,
      hash TEXT NOT NULL
    );
  `);
  ensureAnmRegistrySchema(db);
  return db;
}

describe('ANM AnnA Minería Registry Engine', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = createTestDb();
  });

  it('seeds official registration metadata without storing any temporary password', () => {
    const status = getAnmRegistryStatus(db);
    expect(status.profile.event_id).toBe('1026153');
    expect(status.profile.client_id).toBe('108148');
    expect(status.profile.client_name).toBe('Jhoana PAOLA CABANA HERRERA');
    expect(status.profile.source_email).toBe('Anna_mineria@anm.gov.co');
    expect(status.profile.account_status).toBe('ACTIVO_PENDIENTE_VERIFICACION');
    expect(status.profile.credential_protection_mode).toBe('ZERO_PASSWORD_STORAGE');
    expect(status.progress.completedSteps).toBe(1);
    expect(status.progress.totalSteps).toBe(5);
    expect(
      Object.keys(status.profile)
        .filter((k) => k !== 'password_changed_confirmed')
        .some((k) => /password|clave|contrasena|secret/i.test(k))
    ).toBe(false);
    expect(status.profile.password_changed_confirmed).toBe(0);
  });

  it('blocks any attempt to send or store password fields', () => {
    expect(() =>
      updateAnmAccountProfile(db, {
        temporary_password: 'should-never-be-stored',
      })
    ).toThrow(/nunca envíes ni guardes contraseñas/i);

    expect(() =>
      addAnmMilestoneEvent(db, {
        message: 'Nota de prueba',
        password: 'nope',
      })
    ).toThrow(/nunca envíes ni guardes contraseñas/i);
  });

  it('requires email activation and password-change confirmation before marking VERIFICADO_ACTIVO and logs to ledger', () => {
    expect(() =>
      updateAnmAccountProfile(db, {
        account_status: 'VERIFICADO_ACTIVO',
      })
    ).toThrow(/Antes de marcar la cuenta como Verificada y Activa/i);

    const updated = updateAnmAccountProfile(db, {
      email_activated_confirmed: true,
      password_changed_confirmed: true,
      rut_linked_confirmed: true,
      account_status: 'VERIFICADO_ACTIVO',
      rucom_status: 'EN_TRAMITE',
      radicado_numero: '2026-ANM-009876',
    });

    expect(updated.profile.account_status).toBe('VERIFICADO_ACTIVO');
    expect(updated.profile.rucom_status).toBe('EN_TRAMITE');
    expect(updated.profile.radicado_numero).toBe('2026-ANM-009876');
    expect(updated.ledgerHash).toHaveLength(64);

    const milestone = addAnmMilestoneEvent(db, {
      message: 'Cuenta verificada y vinculada al RUT en AnnA Minería.',
      radicado: '2026-ANM-009876',
      severity: 'SUCCESS',
    });
    expect(milestone.ledgerHash).toHaveLength(64);

    const finalStatus = getAnmRegistryStatus(db);
    expect(finalStatus.progress.completionPct).toBe(100);
    expect(finalStatus.events.length).toBeGreaterThanOrEqual(3);

    const ledgerRows = db.prepare('SELECT type FROM ledger').all() as Array<{ type: string }>;
    expect(ledgerRows.map((r) => r.type)).toEqual(['ANM_REGISTRY_UPDATE', 'ANM_PORTAL_MILESTONE']);
  });
});
