import 'dotenv/config';
import env from 'env-var';

const privateBucket = env.get('AWS_S3_PRIVATE').default('false').asBool();

export const envs = {
  publicApiUrl: process.env.PUBLIC_API_URL?.trim() || undefined,

  auth: {
    sessionSecret: process.env.SESSION_SECRET || undefined,
    municipalUserIds: (process.env.MUNICIPAL_USER_IDS ?? '')
      .split(',')
      .map((id) => id.trim().toLowerCase())
      .filter(Boolean),
  },
  database: {
    host: env.get('DB_HOST').required().asString(),
    port: env.get('DB_PORT').required().asPortNumber(),
    user: env.get('DB_USER').required().asString(),
    password: env.get('DB_PASSWORD').required().asString(),
    name: env.get('DB_NAME').required().asString(),
  },

  mailer: {
    service: env.get('MAILER_SERVICE').required().asString(),
    user: env.get('MAILER_USER').required().asString(),
    token: env.get('MAILER_TOKEN').required().asString(),
  },

  storage: {
    region: env.get('AWS_REGION').default('us-east-1').asString(),
    bucket: env.get('AWS_S3_BUCKET').asString(),
    privateBucket,
  },

  reports: {
    notificationEmail: process.env.REPORTS_NOTIFICATION_EMAIL?.trim()
      ? env.get('REPORTS_NOTIFICATION_EMAIL').asEmailString()
      : undefined,
  },
};

if ((privateBucket || envs.auth.sessionSecret) && (envs.auth.sessionSecret?.length ?? 0) < 32) {
  throw new Error('SESSION_SECRET debe tener al menos 32 caracteres');
}

if (privateBucket && (!envs.publicApiUrl || new URL(envs.publicApiUrl).protocol !== 'https:')) {
  throw new Error('PUBLIC_API_URL debe usar HTTPS con un bucket privado');
}
