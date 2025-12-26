const { PrismaClient, AssetStatus } = require('@prisma/client');
const prisma = new PrismaClient();

// Helper function to generate random date within last 2 years
function randomDate(start, end) {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Helper function to get random item from array
function randomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}

async function main() {
    console.log('🌱 Starting seed...');

    // Create Asset Types
    console.log('Creating asset types...');
    const assetTypes = await Promise.all([
        prisma.assetType.upsert({
            where: { name: 'Laptop' },
            update: {},
            create: {
                name: 'Laptop',
                description: 'Portable computers for work',
            },
        }),
        prisma.assetType.upsert({
            where: { name: 'Desktop Computer' },
            update: {},
            create: {
                name: 'Desktop Computer',
                description: 'Desktop workstations',
            },
        }),
        prisma.assetType.upsert({
            where: { name: 'Monitor' },
            update: {},
            create: {
                name: 'Monitor',
                description: 'Display screens',
            },
        }),
        prisma.assetType.upsert({
            where: { name: 'Keyboard' },
            update: {},
            create: {
                name: 'Keyboard',
                description: 'Input devices',
            },
        }),
        prisma.assetType.upsert({
            where: { name: 'Mouse' },
            update: {},
            create: {
                name: 'Mouse',
                description: 'Pointing devices',
            },
        }),
        prisma.assetType.upsert({
            where: { name: 'Printer' },
            update: {},
            create: {
                name: 'Printer',
                description: 'Printing equipment',
            },
        }),
        prisma.assetType.upsert({
            where: { name: 'Office Chair' },
            update: {},
            create: {
                name: 'Office Chair',
                description: 'Ergonomic seating',
            },
        }),
        prisma.assetType.upsert({
            where: { name: 'Desk' },
            update: {},
            create: {
                name: 'Desk',
                description: 'Work tables',
            },
        }),
        prisma.assetType.upsert({
            where: { name: 'Projector' },
            update: {},
            create: {
                name: 'Projector',
                description: 'Presentation equipment',
            },
        }),
        prisma.assetType.upsert({
            where: { name: 'Mobile Phone' },
            update: {},
            create: {
                name: 'Mobile Phone',
                description: 'Company mobile devices',
            },
        }),
    ]);

    console.log(`✅ Created ${assetTypes.length} asset types`);

    // Create Employees
    console.log('Creating employees...');
    const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa', 'William', 'Emma', 'James', 'Olivia', 'Daniel', 'Sophia', 'Matthew'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson'];
    const departments = ['IT', 'HR', 'Finance', 'Marketing', 'Sales', 'Operations', 'Engineering', 'Design', 'Customer Support', 'Administration'];

    const employees = [];
    for (let i = 0; i < 50; i++) {
        const firstName = randomItem(firstNames);
        const lastName = randomItem(lastNames);
        const employee = await prisma.employee.create({
            data: {
                firstName,
                lastName,
                email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@company.com`,
                department: randomItem(departments),
            },
        });
        employees.push(employee);
    }

    console.log(`✅ Created ${employees.length} employees`);

    // Create 1000 Assets
    console.log('Creating 1000 assets...');
    const brands = {
        'Laptop': ['Dell', 'HP', 'Lenovo', 'Apple', 'ASUS'],
        'Desktop Computer': ['Dell', 'HP', 'Lenovo', 'Acer'],
        'Monitor': ['Dell', 'LG', 'Samsung', 'BenQ', 'ASUS'],
        'Keyboard': ['Logitech', 'Microsoft', 'Razer', 'Corsair'],
        'Mouse': ['Logitech', 'Microsoft', 'Razer', 'Corsair'],
        'Printer': ['HP', 'Canon', 'Epson', 'Brother'],
        'Office Chair': ['Herman Miller', 'Steelcase', 'Ergohuman', 'Secretlab'],
        'Desk': ['IKEA', 'Autonomous', 'FlexiSpot', 'Uplift'],
        'Projector': ['Epson', 'BenQ', 'Sony', 'Optoma'],
        'Mobile Phone': ['Apple', 'Samsung', 'Google', 'OnePlus'],
    };

    const statuses = [AssetStatus.AVAILABLE, AssetStatus.IN_USE, AssetStatus.MAINTENANCE, AssetStatus.RETIRED];
    const statusWeights = [0.5, 0.35, 0.1, 0.05]; // 50% available, 35% in use, 10% maintenance, 5% retired

    function weightedRandomStatus() {
        const random = Math.random();
        let sum = 0;
        for (let i = 0; i < statusWeights.length; i++) {
            sum += statusWeights[i];
            if (random < sum) return statuses[i];
        }
        return statuses[0];
    }

    const twoYearsAgo = new Date();
    twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
    const now = new Date();

    const assets = [];
    for (let i = 1; i <= 1000; i++) {
        const assetType = randomItem(assetTypes);
        const brand = randomItem(brands[assetType.name] || ['Generic']);
        const status = weightedRandomStatus();
        const purchaseDate = randomDate(twoYearsAgo, now);
        const price = Math.floor(Math.random() * 50000) + 5000; // 5,000 - 55,000 THB

        const asset = await prisma.asset.create({
            data: {
                code: `AST-${String(i).padStart(6, '0')}`,
                name: `${brand} ${assetType.name}`,
                typeId: assetType.id,
                serialNumber: `SN${Math.random().toString(36).substring(2, 15).toUpperCase()}`,
                status,
                purchaseDate,
                price,
            },
        });

        assets.push(asset);

        // Create transaction history for IN_USE assets
        if (status === AssetStatus.IN_USE) {
            const employee = randomItem(employees);
            const assignDate = randomDate(purchaseDate, now);

            await prisma.transaction.create({
                data: {
                    assetId: asset.id,
                    employeeId: employee.id,
                    action: 'CHECK_OUT',
                    date: assignDate,
                    notes: 'Assigned for regular use',
                },
            });
        }

        // Progress indicator
        if (i % 100 === 0) {
            console.log(`  Created ${i}/1000 assets...`);
        }
    }

    console.log(`✅ Created ${assets.length} assets`);

    // Summary
    const summary = await prisma.asset.groupBy({
        by: ['status'],
        _count: true,
    });

    console.log('\n📊 Asset Summary:');
    summary.forEach(item => {
        console.log(`  ${item.status}: ${item._count} assets`);
    });

    console.log('\n🎉 Seed completed successfully!');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
