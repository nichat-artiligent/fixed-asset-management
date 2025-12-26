"use server";

import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { revalidatePath } from "next/cache";

// Validation schemas
const employeeSchema = z.object({
    firstName: z.string().min(1, "First name is required").max(100),
    lastName: z.string().min(1, "Last name is required").max(100),
    email: z.string().email("Invalid email address"),
    department: z.string().max(100).optional(),
});

type EmployeeInput = z.infer<typeof employeeSchema>;

// Get all employees
export async function getEmployees() {
    try {
        const employees = await prisma.employee.findMany({
            orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
            include: {
                _count: {
                    select: { transactions: true },
                },
            },
        });
        return { success: true, data: employees };
    } catch (error) {
        console.error("Error fetching employees:", error);
        return { success: false, error: "Failed to fetch employees" };
    }
}

// Get employee by ID
export async function getEmployeeById(id: number) {
    try {
        const employee = await prisma.employee.findUnique({
            where: { id },
            include: {
                transactions: {
                    include: {
                        asset: {
                            include: {
                                type: true,
                            },
                        },
                    },
                    orderBy: {
                        date: "desc",
                    },
                },
            },
        });

        if (!employee) {
            return { success: false, error: "Employee not found" };
        }

        return { success: true, data: employee };
    } catch (error) {
        console.error("Error fetching employee:", error);
        return { success: false, error: "Failed to fetch employee" };
    }
}

// Create employee
export async function createEmployee(input: EmployeeInput) {
    try {
        const validated = employeeSchema.parse(input);

        // Check for duplicate email
        const existing = await prisma.employee.findUnique({
            where: { email: validated.email },
        });

        if (existing) {
            return { success: false, error: "Employee with this email already exists" };
        }

        const employee = await prisma.employee.create({
            data: {
                firstName: validated.firstName,
                lastName: validated.lastName,
                email: validated.email,
                department: validated.department || null,
            },
        });

        revalidatePath("/dashboard/settings/employees");
        return { success: true, data: employee };
    } catch (error) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.errors[0].message };
        }
        console.error("Error creating employee:", error);
        return { success: false, error: "Failed to create employee" };
    }
}

// Update employee
export async function updateEmployee(id: number, input: EmployeeInput) {
    try {
        const validated = employeeSchema.parse(input);

        const existing = await prisma.employee.findUnique({
            where: { id },
        });

        if (!existing) {
            return { success: false, error: "Employee not found" };
        }

        // Check for duplicate email (excluding current record)
        const duplicate = await prisma.employee.findFirst({
            where: {
                email: validated.email,
                id: { not: id },
            },
        });

        if (duplicate) {
            return { success: false, error: "Employee with this email already exists" };
        }

        const employee = await prisma.employee.update({
            where: { id },
            data: {
                firstName: validated.firstName,
                lastName: validated.lastName,
                email: validated.email,
                department: validated.department || null,
            },
        });

        revalidatePath("/dashboard/settings/employees");
        return { success: true, data: employee };
    } catch (error) {
        if (error instanceof z.ZodError) {
            return { success: false, error: error.errors[0].message };
        }
        console.error("Error updating employee:", error);
        return { success: false, error: "Failed to update employee" };
    }
}

// Delete employee
export async function deleteEmployee(id: number) {
    try {
        const employee = await prisma.employee.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { transactions: true },
                },
            },
        });

        if (!employee) {
            return { success: false, error: "Employee not found" };
        }

        if (employee._count.transactions > 0) {
            return {
                success: false,
                error: `Cannot delete employee. They have ${employee._count.transactions} transaction(s) in the system`,
            };
        }

        await prisma.employee.delete({
            where: { id },
        });

        revalidatePath("/dashboard/settings/employees");
        return { success: true, data: null };
    } catch (error) {
        console.error("Error deleting employee:", error);
        return { success: false, error: "Failed to delete employee" };
    }
}
