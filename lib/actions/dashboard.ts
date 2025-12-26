"use server";

import { prisma } from "@/lib/prisma";
import { AssetStatus } from "@prisma/client";

// Get asset statistics
export async function getAssetStats() {
    try {
        const [total, available, inUse, maintenance, retired] = await Promise.all([
            prisma.asset.count(),
            prisma.asset.count({ where: { status: AssetStatus.AVAILABLE } }),
            prisma.asset.count({ where: { status: AssetStatus.IN_USE } }),
            prisma.asset.count({ where: { status: AssetStatus.MAINTENANCE } }),
            prisma.asset.count({ where: { status: AssetStatus.RETIRED } }),
        ]);

        return {
            success: true,
            data: {
                total,
                available,
                inUse,
                maintenance,
                retired,
            },
        };
    } catch (error) {
        console.error("Error fetching asset stats:", error);
        return { success: false, error: "Failed to fetch asset statistics" };
    }
}

// Get recent transactions
export async function getRecentTransactions(limit: number = 10) {
    try {
        const transactions = await prisma.transaction.findMany({
            take: limit,
            orderBy: { date: "desc" },
            include: {
                asset: {
                    include: {
                        type: true,
                    },
                },
                employee: true,
            },
        });

        return { success: true, data: transactions };
    } catch (error) {
        console.error("Error fetching recent transactions:", error);
        return { success: false, error: "Failed to fetch recent transactions" };
    }
}

// Get asset type distribution
export async function getAssetTypeDistribution() {
    try {
        const distribution = await prisma.assetType.findMany({
            include: {
                _count: {
                    select: { assets: true },
                },
            },
            orderBy: {
                assets: {
                    _count: "desc",
                },
            },
        });

        return { success: true, data: distribution };
    } catch (error) {
        console.error("Error fetching asset type distribution:", error);
        return { success: false, error: "Failed to fetch asset type distribution" };
    }
}
