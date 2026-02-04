// prevent Nitro/Vite from initializing when running as a standalone script
process.env.NODE_ENV = process.env.NODE_ENV || 'production';
process.env.NITRO_PRESET = 'node-server';

import 'dotenv/config';

import { sampleProducts } from '@/data/products';

async function seed() {
    try {
        // Dynamically import database modules after environment variables are loaded
        const { db } = await import('../src/db/index');
        const { products } = await import('../src/db/schema');

        console.log('Starting database seeding...');

        // Check if --reset flag is passed
        const shouldReset = process.argv.includes('--reset') || process.argv.includes('-r');

        if (shouldReset) {
            console.log('Resetting database...');
            await db.delete(products);
            console.log('Database reset successfully');
        } else {
            // Check if products already exist
            const existingProducts = await db.select().from(products);
            if (existingProducts.length > 0) {
                console.log('Products already exist. Use --reset to reset the database.');
                process.exit(0);
            }
        }

        // Insert sample products
        console.log(`Inserting ${sampleProducts.length} products...`);

        await db.insert(products).values(sampleProducts);
        console.log('Products seeded successfully');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
}

// Only run seed() if this file is executed directly (not imported)
// This script should only run when executed via pnpm run db:seed
// It should NOT run when imported by other modules (like Vite during dev)
const isRunningAsScript =
    process.argv[1]?.includes('seed.ts') || process.argv[1]?.includes('tsx')

if (isRunningAsScript) {
    seed()
}
