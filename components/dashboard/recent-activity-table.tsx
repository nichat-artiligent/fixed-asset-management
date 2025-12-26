"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import { Transaction, Asset, AssetType, Employee } from "@prisma/client";
import Link from "next/link";

type TransactionWithRelations = Transaction & {
    asset: Asset & { type: AssetType };
    employee: Employee;
};

interface RecentActivityTableProps {
    transactions: TransactionWithRelations[];
}

export function RecentActivityTable({ transactions }: RecentActivityTableProps) {
    if (transactions.length === 0) {
        return (
            <Card className="shadow-md border-0">
                <CardHeader>
                    <CardTitle className="font-heading">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-600 text-center py-8">No recent activity</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="shadow-md border-0">
            <CardHeader>
                <CardTitle className="font-heading">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Action</TableHead>
                                <TableHead>Asset</TableHead>
                                <TableHead>Employee</TableHead>
                                <TableHead>Notes</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.map((transaction) => (
                                <TableRow
                                    key={transaction.id}
                                    className="hover:bg-gray-50 transition-colors duration-150"
                                >
                                    <TableCell className="text-sm">
                                        {formatDateTime(transaction.date)}
                                    </TableCell>
                                    <TableCell>
                                        <span
                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors duration-150 ${transaction.action === "CHECK_OUT"
                                                    ? "bg-blue-100 text-blue-800"
                                                    : "bg-green-100 text-green-800"
                                                }`}
                                        >
                                            {transaction.action === "CHECK_OUT" ? "Check Out" : "Check In"}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <Link
                                            href={`/dashboard/assets/${transaction.asset.id}`}
                                            className="text-primary hover:text-primary/80 hover:underline transition-colors duration-150 font-medium"
                                        >
                                            {transaction.asset.code}
                                        </Link>
                                        <p className="text-sm text-gray-600">{transaction.asset.name}</p>
                                    </TableCell>
                                    <TableCell>
                                        <p className="font-medium">
                                            {transaction.employee.firstName} {transaction.employee.lastName}
                                        </p>
                                        {transaction.employee.department && (
                                            <p className="text-sm text-gray-600">
                                                {transaction.employee.department}
                                            </p>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-sm text-gray-600">
                                        {transaction.notes || "-"}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
