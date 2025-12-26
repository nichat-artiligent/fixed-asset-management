"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createEmployee, updateEmployee } from "@/lib/actions/employees";
import { toast } from "sonner";
import { Employee } from "@prisma/client";

interface EmployeeDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    employee?: Employee | null;
    onSuccess?: () => void;
}

export function EmployeeDialog({
    open,
    onOpenChange,
    employee,
    onSuccess,
}: EmployeeDialogProps) {
    const [firstName, setFirstName] = useState(employee?.firstName || "");
    const [lastName, setLastName] = useState(employee?.lastName || "");
    const [email, setEmail] = useState(employee?.email || "");
    const [department, setDepartment] = useState(employee?.department || "");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const result = employee
                ? await updateEmployee(employee.id, { firstName, lastName, email, department })
                : await createEmployee({ firstName, lastName, email, department });

            if (result.success) {
                toast.success(
                    employee ? "Employee updated successfully" : "Employee created successfully"
                );
                onOpenChange(false);
                setFirstName("");
                setLastName("");
                setEmail("");
                setDepartment("");
                onSuccess?.();
            } else {
                toast.error(result.error || "An error occurred");
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>
                            {employee ? "Edit Employee" : "Add Employee"}
                        </DialogTitle>
                        <DialogDescription>
                            {employee
                                ? "Update the employee information below."
                                : "Add a new employee to the system."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="firstName">
                                First Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="firstName"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                placeholder="e.g., John"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="lastName">
                                Last Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="lastName"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                placeholder="e.g., Doe"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email">
                                Email <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="e.g., john.doe@company.com"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="department">Department (Optional)</Label>
                            <Input
                                id="department"
                                value={department}
                                onChange={(e) => setDepartment(e.target.value)}
                                placeholder="e.g., IT, HR, Finance"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? "Saving..." : employee ? "Update" : "Create"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
