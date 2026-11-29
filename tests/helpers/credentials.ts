/** Reads EVAL_* env vars for demo credentials, per the brief - never hardcode
 * hosted passwords here. Falls back to the backend's seed_demo dev defaults
 * (demo_admin/demo_auditor/demo_technician + DevPassword123!) so the suite
 * also runs locally without any env vars set. */

const DEV_FALLBACK_PASSWORD = 'DevPassword123!'

export const credentials = {
  admin: {
    username: process.env.EVAL_ADMIN_USERNAME || 'demo_admin',
    password: process.env.EVAL_ADMIN_PASSWORD || DEV_FALLBACK_PASSWORD,
  },
  auditor: {
    username: process.env.EVAL_AUDITOR_USERNAME || 'demo_auditor',
    password: process.env.EVAL_AUDITOR_PASSWORD || DEV_FALLBACK_PASSWORD,
  },
  technician: {
    username: process.env.EVAL_TECHNICIAN_USERNAME || 'demo_technician',
    password: process.env.EVAL_TECHNICIAN_PASSWORD || DEV_FALLBACK_PASSWORD,
  },
} as const

export type Role = keyof typeof credentials
