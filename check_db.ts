import Database from 'better-sqlite3';
const db = new Database('lumina_ledger.db');
try {
  const result = db.pragma('integrity_check');
  console.log(result);
} catch (e) {
  console.error(e);
}
db.close();
