import dotenv from 'dotenv';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { PrismaClient } from './generated/client/index.js';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const localEnv = path.resolve(process.cwd(), '.env');
const repositoryEnv = path.resolve(process.cwd(), '../../.env');
dotenv.config({ path: existsSync(localEnv) ? localEnv : repositoryEnv });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL must be configured.');

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

export const prisma = new PrismaClient({ adapter });
