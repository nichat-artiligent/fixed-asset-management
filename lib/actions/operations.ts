"use server";

import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { AssetStatus } from "@prisma/client";

// Validation schemas
const assignAssetSchema = z.object({
    assetId: z.number().int().positive("Asset is required"),
    employeeId: z.number().int().positive("Employee is required"),
    date: z.string().optional(),
    notes: z.string().max(500).optional(),
    expectedReturnDate: z.string().optional(),
});

const returnAssetSchema = z.object({
    assetId: z.number().int().positive("Asset is required"),
    returnDate: z.string().optional(),
    newStatus: z.nativeEnum(AssetStatus),
    notes: z.string().max(500).optional(),
});

type AssignAssetInput = z.infer<typeof assignAssetSchema>;
type ReturnAssetInput = z.infer<typeof returnAssetSchema>;

// Assign asset to employee (Check-out)
export async function assignAsset(input: AssignAssetInput) {
    try {
        const validated = assignAssetSchema.parse(input);

        // Verify asset exists and is available
        const asset = await prisma.asset.findUnique({
            where: { id: validated.assetId },
        });

        if (!asset) {
            return { success: false, error: "Asset not found" };
        }

        if (asset.status !== AssetStatus.AVAILABLE) {
            return {
                success: false,
                error: `Asset is currently ${asset.status.toLowerCase()}. Only available assets can be assigned.`,
            };
        }

        // Verify employee exists
        const employee = await prisma.employee.findUnique({
            where: { id: validated.employeeId },
        });

        if (!employee) {
            return { success: false, error: "Employee not found" };
        }

        // Use transaction to ensure atomicity
        const result = await prisma.$transaction(async (tx) => {
            // Update asset status
            const updatedAsset = await tx.asset.update({
                where: { id: validated.assetId },
                data: { status: AssetStatus.IN_USE },
            });

            // Create transaction log
            const transaction = await tx.transaction.create({
                data: {
                    action: "CHECK_OUT",
                    date: validated.date ? new Date(validated.date) : new Date(),
                    notes: validated.notes || null,
                    assetId: validated.assetId,
                    employeeId: validated.employeeId,
                    expectedReturnDate: validated.expectedReturnDate
                        ? new Date(validated.expectedReturnDate)
                        : null,
                },
                include: {
                    asset: {
                        include: {
                            type: true,
                        },
                    },
                    employee: true,
                },
            });

            return { asset: updatedAsset, transaction };
        });

        revalidatePath("/dashboard/assets");
        revalidatePath(`/dashboard/assets/${validated.assetId}`);
        revalidatePath("/dashboard/operations");

        return { success: true, data: result };
    } catch (error) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.errors[0].message };
        }
        console.error("Error assigning asset:", error);
        return { success: false, error: "Failed to assign asset" };
    }
}

// Return asset (Check-in)
export async function returnAsset(input: ReturnAssetInput) {
    try {
        const validated = returnAssetSchema.parse(input);

        // Verify asset exists and is in use
        const asset = await prisma.asset.findUnique({
            where: { id: validated.assetId },
            include: {
                transactions: {
                    where: {
                        action: "CHECK_OUT",
                        actualReturnDate: null,
                    },
                    take: 1,
                    orderBy: {
                        date: "desc",
                    },
                },
            },
        });

        if (!asset) {
            return { success: false, error: "Asset not found" };
        }

        if (asset.status !== AssetStatus.IN_USE) {
            return {
                success: false,
                error: `Asset is currently ${asset.status.toLowerCase()}. Only assets in use can be returned.`,
            };
        }

        const activeCheckout = asset.transactions[0];
        if (!activeCheckout) {
            return {
                success: false,
                error: "No active checkout found for this asset",
            };
        }

        // Use transaction to ensure atomicity
        const result = await prisma.$transaction(async (tx) => {
            // Update asset status
            const updatedAsset = await tx.asset.update({
                where: { id: validated.assetId },
                data: { status: validated.newStatus },
            });

            // Update the checkout transaction with return date
            await tx.transaction.update({
                where: { id: activeCheckout.id },
                data: {
                    actualReturnDate: validated.returnDate
                        ? new Date(validated.returnDate)
                        : new Date(),
                },
            });

            // Create check-in transaction log
            const transaction = await tx.transaction.create({
                data: {
                    action: "CHECK_IN",
                    date: validated.returnDate ? new Date(validated.returnDate) : new Date(),
                    notes: validated.notes || null,
                    assetId: validated.assetId,
                    employeeId: activeCheckout.employeeId,
                    actualReturnDate: validated.returnDate
                        ? new Date(validated.returnDate)
                        : new Date(),
                },
                include: {
                    asset: {
                        include: {
                            type: true,
                        },
                    },
                    employee: true,
                },
            });

            return { asset: updatedAsset, transaction };
        });

        revalidatePath("/dashboard/assets");
        revalidatePath(`/dashboard/assets/${validated.assetId}`);
        revalidatePath("/dashboard/operations");

        return { success: true, data: result };
    } catch (error) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.errors[0].message };
        }
        console.error("Error returning asset:", error);
        return { success: false, error: "Failed to return asset" };
    }
}
