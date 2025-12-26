"use server";

import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { AssetStatus } from "@prisma/client";

// Validation schemas
const assetSchema = z.object({
    code: z.string().min(1, "Asset code is required").max(50, "Code is too long"),
    name: z.string().min(1, "Name is required").max(200, "Name is too long"),
    typeId: z.number().int().positive("Asset type is required"),
    serialNumber: z.string().max(100, "Serial number is too long").optional(),
    status: z.nativeEnum(AssetStatus).default(AssetStatus.AVAILABLE),
    purchaseDate: z.string().optional(),
    price: z.number().positive("Price must be positive").optional(),
    image: z.string().url("Invalid image URL").optional(),
});

type AssetInput = z.infer<typeof assetSchema>;

// Get all assets with filters
export async function getAssets(filters?: {
    search?: string;
    status?: AssetStatus;
    typeId?: number;
    page?: number;
    limit?: number;
}) {
    try {
        const page = filters?.page || 1;
        const limit = filters?.limit || 10;
        const skip = (page - 1) * limit;

        const where: any = {};

        if (filters?.search) {
            where.OR = [
                { code: { contains: filters.search, mode: "insensitive" } },
                { name: { contains: filters.search, mode: "insensitive" } },
                { serialNumber: { contains: filters.search, mode: "insensitive" } },
            ];
        }

        if (filters?.status) {
            where.status = filters.status;
        }

        if (filters?.typeId) {
            where.typeId = filters.typeId;
        }

        const [assets, total] = await Promise.all([
            prisma.asset.findMany({
                where,
                include: {
                    type: true,
                    transactions: {
                        where: {
                            action: "CHECK_OUT",
                            actualReturnDate: null,
                        },
                        include: {
                            employee: true,
                        },
                        take: 1,
                        orderBy: {
                            date: "desc",
                        },
                    },
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.asset.count({ where }),
        ]);

        return {
            success: true,
            data: {
                assets,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            },
        };
    } catch (error) {
        console.error("Error fetching assets:", error);
        return { success: false, error: "Failed to fetch assets" };
    }
}

// Get asset by ID
export async function getAssetById(id: number) {
    try {
        const asset = await prisma.asset.findUnique({
            where: { id },
            include: {
                type: true,
                transactions: {
                    include: {
                        employee: true,
                    },
                    orderBy: {
                        date: "desc",
                    },
                },
            },
        });

        if (!asset) {
            return { success: false, error: "Asset not found" };
        }

        return { success: true, data: asset };
    } catch (error) {
        console.error("Error fetching asset:", error);
        return { success: false, error: "Failed to fetch asset" };
    }
}

// Create asset
export async function createAsset(input: AssetInput) {
    try {
        // Validate input
        const validated = assetSchema.parse(input);

        // Check for duplicate code
        const existing = await prisma.asset.findUnique({
            where: { code: validated.code },
        });

        if (existing) {
            return { success: false, error: "Asset with this code already exists" };
        }

        // Verify asset type exists
        const assetType = await prisma.assetType.findUnique({
            where: { id: validated.typeId },
        });

        if (!assetType) {
            return { success: false, error: "Invalid asset type" };
        }

        // Create asset
        const asset = await prisma.asset.create({
            data: {
                code: validated.code,
                name: validated.name,
                typeId: validated.typeId,
                serialNumber: validated.serialNumber || null,
                status: validated.status,
                purchaseDate: validated.purchaseDate ? new Date(validated.purchaseDate) : null,
                price: validated.price || null,
                image: validated.image || null,
            },
            include: {
                type: true,
            },
        });

        revalidatePath("/dashboard/assets");
        return { success: true, data: asset };
    } catch (error) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.errors[0].message };
        }
        console.error("Error creating asset:", error);
        return { success: false, error: "Failed to create asset" };
    }
}

// Update asset
export async function updateAsset(id: number, input: AssetInput) {
    try {
        // Validate input
        const validated = assetSchema.parse(input);

        // Check if asset exists
        const existing = await prisma.asset.findUnique({
            where: { id },
        });

        if (!existing) {
            return { success: false, error: "Asset not found" };
        }

        // Check for duplicate code (excluding current record)
        const duplicate = await prisma.asset.findFirst({
            where: {
                code: validated.code,
                id: { not: id },
            },
        });

        if (duplicate) {
            return { success: false, error: "Asset with this code already exists" };
        }

        // Verify asset type exists
        const assetType = await prisma.assetType.findUnique({
            where: { id: validated.typeId },
        });

        if (!assetType) {
            return { success: false, error: "Invalid asset type" };
        }

        // Update asset
        const asset = await prisma.asset.update({
            where: { id },
            data: {
                code: validated.code,
                name: validated.name,
                typeId: validated.typeId,
                serialNumber: validated.serialNumber || null,
                status: validated.status,
                purchaseDate: validated.purchaseDate ? new Date(validated.purchaseDate) : null,
                price: validated.price || null,
                image: validated.image || null,
            },
            include: {
                type: true,
            },
        });

        revalidatePath("/dashboard/assets");
        revalidatePath(`/dashboard/assets/${id}`);
        return { success: true, data: asset };
    } catch (error) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.errors[0].message };
        }
        console.error("Error updating asset:", error);
        return { success: false, error: "Failed to update asset" };
    }
}

// Delete asset
export async function deleteAsset(id: number) {
    try {
        // Check if asset exists
        const asset = await prisma.asset.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { transactions: true },
                },
            },
        });

        if (!asset) {
            return { success: false, error: "Asset not found" };
        }

        // Soft delete by setting status to RETIRED
        await prisma.asset.update({
            where: { id },
            data: { status: AssetStatus.RETIRED },
        });

        revalidatePath("/dashboard/assets");
        return { success: true, data: null };
    } catch (error) {
        console.error("Error deleting asset:", error);
        return { success: false, error: "Failed to delete asset" };
    }
}
