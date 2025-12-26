"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { EmployeeDialog } from "./employee-dialog";
import { getEmployees, deleteEmployee } from "@/lib/actions/employees";
import { toast } from "sonner";
import { Pencil, Trash2, Plus } from "lucide-react";
import { Employee } from "@prisma/client";

type EmployeeWithCount = Employee & {
    _count: {
        transactions: number;
    };
};

export function EmployeeList() {
    const [employees, setEmployees] = useState<EmployeeWithCount[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [employeeToDelete, setEmployeeToDelete] = useState<EmployeeWithCount | null>(null);

    const loadEmployees = async () => {
        setIsLoading(true);
        const result = await getEmployees();
        if (result.success && result.data) {
            setEmployees(result.data);
        } else {
            toast.error("Failed to load employees");
        }
        setIsLoading(false);
    };

    useEffect(() => {
        loadEmployees();
    }, []);

    const handleEdit = (employee: Employee) => {
        setSelectedEmployee(employee);
        setDialogOpen(true);
    };

    const handleAdd = () => {
        setSelectedEmployee(null);
        setDialogOpen(true);
    };

    const handleDeleteClick = (employee: EmployeeWithCount) => {
        setEmployeeToDelete(employee);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!employeeToDelete) return;

        const result = await deleteEmployee(employeeToDelete.id);
        if (result.success) {
            toast.success("Employee deleted successfully");
            loadEmployees();
        } else {
            toast.error(result.error || "Failed to delete employee");
        }
        setDeleteDialogOpen(false);
        setEmployeeToDelete(null);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">Employees</h2>
                    <p className="text-sm text-gray-600">Manage employee records</p>
                </div>
                <Button onClick={handleAdd}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Employee
                </Button>
            </div>

            {isLoading ? (
                <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : employees.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    No employees found. Create one to get started.
                </div>
            ) : (
                <div className="border rounded-lg overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Department</TableHead>
                                <TableHead className="text-right">Transactions</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {employees.map((employee) => (
                                <TableRow key={employee.id}>
                                    <TableCell className="font-medium">
                                        {employee.firstName} {employee.lastName}
                                    </TableCell>
                                    <TableCell className="text-gray-600">{employee.email}</TableCell>
                                    <TableCell className="text-gray-600">
                                        {employee.department || "-"}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {employee._count.transactions}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleEdit(employee)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDeleteClick(employee)}
                                            >
                                                <Trash2 className="h-4 w-4 text-red-600" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            <EmployeeDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                employee={selectedEmployee}
                onSuccess={loadEmployees}
            />

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {employeeToDelete && employeeToDelete._count.transactions > 0 ? (
                                <span className="text-red-600 font-medium">
                                    This employee has {employeeToDelete._count.transactions} transaction(s).
                                    You cannot delete them until all transaction records are removed.
                                </span>
                            ) : (
                                "This action cannot be undone. This will permanently delete the employee record."
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteConfirm}
                            className="bg-red-600 hover:bg-red-700"
                            disabled={employeeToDelete ? employeeToDelete._count.transactions > 0 : false}
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
