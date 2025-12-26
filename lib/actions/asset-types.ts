"use server";

import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { revalidatePath } from "next/cache";

// Validation schemas
const assetTypeSchema = z.object({
    name: z.string().min(1, "Name is required").max(100, "Name is too long"),
    description: z.string().max(500, "Description is too long").optional(),
});

type AssetTypeInput = z.infer<typeof assetTypeSchema>;

// Get all asset types
export async function getAssetTypes() {
    try {
        const assetTypes = await prisma.assetType.findMany({
            orderBy: { name: "asc" },
            include: {
                _count: {
                    select: { assets: true },
                },
            },
        });
        return { success: true, data: assetTypes };
    } catch (error) {
        console.error("Error fetching asset types:", error);
        return { success: false, error: "Failed to fetch asset types" };
    }
}

// Create asset type
export async function createAssetType(input: AssetTypeInput) {
    try {
        // Validate input
        const validated = assetTypeSchema.parse(input);

        // Check for duplicate name
        const existing = await prisma.assetType.findUnique({
            where: { name: validated.name },
        });

        if (existing) {
            return { success: false, error: "Asset type with this name already exists" };
        }

        // Create asset type
        const assetType = await prisma.assetType.create({
            data: {
                name: validated.name,
                description: validated.description || null,
            },
        });

        revalidatePath("/dashboard/settings");
        return { success: true, data: assetType };
    } catch (error) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.errors[0].message };
        }
        console.error("Error creating asset type:", error);
        return { success: false, error: "Failed to create asset type" };
    }
}

// Update asset type
export async function updateAssetType(id: number, input: AssetTypeInput) {
    try {
        // Validate input
        const validated = assetTypeSchema.parse(input);

        // Check if asset type exists
        const existing = await prisma.assetType.findUnique({
            where: { id },
        });

        if (!existing) {
            return { success: false, error: "Asset type not found" };
        }

        // Check for duplicate name (excluding current record)
        const duplicate = await prisma.assetType.findFirst({
            where: {
                name: validated.name,
                id: { not: id },
            },
        });

        if (duplicate) {
            return { success: false, error: "Asset type with this name already exists" };
        }

        // Update asset type
        const assetType = await prisma.assetType.update({
            where: { id },
            data: {
                name: validated.name,
                description: validated.description || null,
            },
        });

        revalidatePath("/dashboard/settings");
        return { success: true, data: assetType };
    } catch (error) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.errors[0].message };
        }
        console.error("Error updating asset type:", error);
        return { success: false, error: "Failed to update asset type" };
    }
}

// Delete asset type
export async function deleteAssetType(id: number) {
    try {
        // Check if asset type exists
        const assetType = await prisma.assetType.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { assets: true },
                },
            },
        });

        if (!assetType) {
            return { success: false, error: "Asset type not found" };
        }

        // Check if asset type has associated assets
        if (assetType._count.assets > 0) {
            return {
                success: false,
                error: `Cannot delete asset type. It is currently used by ${assetType._count.assets} asset(s)`,
            };
        }

        // Delete asset type
        await prisma.assetType.delete({
            where: { id },
        });

        revalidatePath("/dashboard/settings");
        return { success: true, data: null };
    } catch (error) {
        console.error("Error deleting asset type:", error);
        return { success: false, error: "Failed to delete asset type" };
    }
}
