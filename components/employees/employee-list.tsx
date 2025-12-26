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
import { TableSkeleton } from "@/components/skeletons/table-skeleton";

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
                    <h2 className="text-2xl font-bold text-gray-900 font-heading">Employees</h2>
                    <p className="text-sm text-gray-600 mt-1">Manage employee records</p>
                </div>
                <Button onClick={handleAdd} className="shadow-md">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Employee
                </Button>
            </div>

            {isLoading ? (
                <TableSkeleton rows={5} columns={4} />
            ) : employees.length === 0 ? (
                <div className="text-center py-12 text-gray-500 bg-white rounded-lg border">
                    No employees found. Create one to get started.
                </div>
            ) : (
                <div className="border rounded-lg overflow-hidden shadow-md bg-white">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50">
                                <TableHead className="font-semibold">Name</TableHead>
                                <TableHead className="font-semibold">Email</TableHead>
                                <TableHead className="font-semibold">Department</TableHead>
                                <TableHead className="text-right font-semibold">Transactions</TableHead>
                                <TableHead className="text-right font-semibold">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {employees.map((employee) => (
                                <TableRow
                                    key={employee.id}
                                    className="hover:bg-gray-50 transition-colors duration-150"
                                >
                                    <TableCell className="font-medium">
                                        {employee.firstName} {employee.lastName}
                                    </TableCell>
                                    <TableCell className="text-gray-600">{employee.email}</TableCell>
                                    <TableCell className="text-gray-600">
                                        {employee.department || "-"}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                            {employee._count.transactions}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleEdit(employee)}
                                                className="hover:bg-blue-50 transition-colors duration-150"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDeleteClick(employee)}
                                                className="hover:bg-red-50 transition-colors duration-150"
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
                        <AlertDialogTitle className="font-heading">Are you absolutely sure?</AlertDialogTitle>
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
