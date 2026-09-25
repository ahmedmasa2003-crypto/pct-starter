import type { RowDataPacket } from 'mysql2';

import { pool } from '../src/config/db';
import { hashPassword } from '../src/utils/password';

// Demo accounts only. Change this password (or delete the demo accounts)
// before any real deployment — see README.md.
const DEMO_PASSWORD = 'Passw0rd!';
const DEMO_JOIN_CODE = 'DEMO-UNI-01';

const DOMAINS = [
  { slug: 'cloud-computing', nameEn: 'Cloud Computing', nameAr: 'الحوسبة السحابية', icon: 'cloud' },
  { slug: 'cybersecurity', nameEn: 'Cybersecurity', nameAr: 'الأمن السيبراني', icon: 'shield' },
  {
    slug: 'software-engineering',
    nameEn: 'Software Engineering',
    nameAr: 'هندسة البرمجيات',
    icon: 'code',
  },
  { slug: 'data-science', nameEn: 'Data Science', nameAr: 'علم البيانات', icon: 'chart-bar' },
  { slug: 'networking', nameEn: 'Networking', nameAr: 'الشبكات', icon: 'network' },
];

interface InstitutionIdRow extends RowDataPacket {
  id: number;
}

async function seedDomains(): Promise<void> {
  for (const domain of DOMAINS) {
    await pool.query(
      `INSERT INTO domains (slug, name_en, name_ar, icon) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_en = VALUES(name_en), name_ar = VALUES(name_ar), icon = VALUES(icon)`,
      [domain.slug, domain.nameEn, domain.nameAr, domain.icon],
    );
  }
  console.log(`Seeded ${DOMAINS.length} domains.`);
}

async function seedDemoInstitution(): Promise<number> {
  await pool.query(
    `INSERT INTO institutions (name, type, join_code) VALUES (?, 'university', ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    ['Demo University', DEMO_JOIN_CODE],
  );
  const [rows] = await pool.query<InstitutionIdRow[]>(
    'SELECT id FROM institutions WHERE join_code = ?',
    [DEMO_JOIN_CODE],
  );
  return rows[0].id;
}

async function seedDemoUsers(institutionId: number): Promise<void> {
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const users = [
    { fullName: 'Demo Admin', email: 'admin@pct.test', role: 'admin', institutionId: null },
    { fullName: 'Demo Student', email: 'student@pct.test', role: 'student', institutionId },
    { fullName: 'Demo Client', email: 'client@pct.test', role: 'client', institutionId },
  ] as const;

  for (const user of users) {
    await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, institution_id) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
      [user.fullName, user.email, passwordHash, user.role, user.institutionId],
    );
  }
  console.log(`Seeded ${users.length} demo accounts. Password for all of them: "${DEMO_PASSWORD}"`);
}

async function run(): Promise<void> {
  await seedDomains();
  const institutionId = await seedDemoInstitution();
  await seedDemoUsers(institutionId);
  await pool.end();
}

run().catch((error: unknown) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
