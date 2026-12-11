import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import { seedDatabaseIfEmpty } from './seedData.js';

dotenv.config();

async function run() {
  await connectDB();
  await seedDatabaseIfEmpty();
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
