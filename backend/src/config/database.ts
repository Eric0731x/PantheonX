import { Sequelize } from 'sequelize';
import { logger } from './logger';

const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASS } = process.env;

export const sequelize = new Sequelize(DB_NAME!, DB_USER!, DB_PASS!, {
  host: DB_HOST ?? 'localhost',
  port: Number(DB_PORT ?? 3306),
  dialect: 'mysql',
  logging: (sql) => logger.debug(sql),
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    timestamps: false,
    underscored: false,
  },
  dialectOptions: {
    charset: 'utf8mb4',
  },
});

export async function connectDatabase(): Promise<void> {
  await sequelize.authenticate();
  logger.info(`Database connected: ${DB_HOST}:${DB_PORT ?? 3306}/${DB_NAME}`);
}
