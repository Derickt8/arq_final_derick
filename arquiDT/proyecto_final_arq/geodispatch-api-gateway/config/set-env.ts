import * as dotenv from 'dotenv';
import * as path from 'path';

const isTesting = process.env.MODE === 'testing';

const file = isTesting
  ? `.env.testing.${process.env.ENVIRONMENT}`
  : `.env.${process.env.ENVIRONMENT}`;

const envPath = path.resolve(process.cwd(), 'config', isTesting ? 'testing' : 'environment', file);

console.log(`🔧 [ENV LOADER] Cargando archivo: ${envPath}`);

dotenv.config({ path: envPath });
