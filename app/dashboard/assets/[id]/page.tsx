import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { getAssetById } from "@/lib/actions/assets";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import { ArrowLeft, Pencil } from "lucide-react";
import Link from "next/link";

export default async function AssetDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const result = await getAssetById(parseInt(id));

    if (!result.success || !result.data) {
        notFound();
    }

    const asset = result.data;

    return (
        <div>
            <div className="flex items-center gap-4 mb-6">
                <Link href="/dashboard/assets">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold text-gray-900">{asset.name}</h1>
                    <p className="text-sm text-gray-600">Asset Code: {asset.code}</p>
                </div>
                <Link href={`/dashboard/assets/${asset.id}/edit`}>
                    <Button>
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit
                    </Button>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Asset Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Asset Code</p>
                            <p className="text-base text-gray-900">{asset.code}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Name</p>
                            <p className="text-base text-gray-900">{asset.name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Type</p>
                            <p className="text-base text-gray-900">{asset.type.name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Serial Number</p>
                            <p className="text-base text-gray-900">{asset.serialNumber || "-"}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Status</p>
                            <div className="mt-1">
                                <StatusBadge status={asset.status} />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Purchase Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Purchase Date</p>
                            <p className="text-base text-gray-900">
                                {formatDate(asset.purchaseDate)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Price</p>
                            <p className="text-base text-gray-900">
                                {formatCurrency(asset.price ? Number(asset.price) : null)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Created At</p>
                            <p className="text-base text-gray-900">
                                {formatDateTime(asset.createdAt)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Last Updated</p>
                            <p className="text-base text-gray-900">
                                {formatDateTime(asset.updatedAt)}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {asset.status === "IN_USE" && asset.transactions.length > 0 && (
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle>Current Holder</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {(() => {
                            const activeTransaction = asset.transactions.find(
                                (t) => t.action === "CHECK_OUT" && !t.actualReturnDate
                            );
                            return activeTransaction ? (
                                <div className="space-y-2">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Employee</p>
                                        <p className="text-base text-gray-900">
                                            {activeTransaction.employee.firstName}{" "}
                                            {activeTransaction.employee.lastName}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Department</p>
                                        <p className="text-base text-gray-900">
                                            {activeTransaction.employee.department || "-"}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Checked Out</p>
                                        <p className="text-base text-gray-900">
                                            {formatDateTime(activeTransaction.date)}
                                        </p>
                                    </div>
                                    {activeTransaction.notes && (
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">Notes</p>
                                            <p className="text-base text-gray-900">
                                                {activeTransaction.notes}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-gray-600">No active holder</p>
                            );
                        })()}
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                </CardHeader>
                <CardContent>
                    {asset.transactions.length === 0 ? (
                        <p className="text-gray-600">No transaction history</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Employee</TableHead>
                                        <TableHead>Notes</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {asset.transactions.map((transaction) => (
                                        <TableRow key={transaction.id}>
                                            <TableCell>{formatDateTime(transaction.date)}</TableCell>
                                            <TableCell>
                                                <span
                                                    className={
                                                        transaction.action === "CHECK_OUT"
                                                            ? "text-blue-600 font-medium"
                                                            : "text-green-600 font-medium"
                                                    }
                                                >
                                                    {transaction.action === "CHECK_OUT"
                                                        ? "Check Out"
                                                        : "Check In"}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {transaction.employee.firstName}{" "}
                                                {transaction.employee.lastName}
                                            </TableCell>
                                            <TableCell className="text-gray-600">
                                                {transaction.notes || "-"}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
