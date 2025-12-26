"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";
import { getAssets } from "@/lib/actions/assets";
import { getAssetTypes } from "@/lib/actions/asset-types";
import { toast } from "sonner";
import { Plus, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { AssetStatus, Asset, AssetType, Employee, Transaction } from "@prisma/client";
import { useDebounce } from "@/hooks/use-debounce";

type AssetWithRelations = Asset & {
    type: AssetType;
    transactions: (Transaction & { employee: Employee })[];
};

export function AssetTable() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [assets, setAssets] = useState<AssetWithRelations[]>([]);
    const [assetTypes, setAssetTypes] = useState<AssetType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState(searchParams.get("search") || "");
    const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "");
    const [typeFilter, setTypeFilter] = useState(searchParams.get("type") || "");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const debouncedSearch = useDebounce(search, 300);

    const loadAssets = useCallback(async () => {
        setIsLoading(true);
        const result = await getAssets({
            search: debouncedSearch || undefined,
            status: statusFilter ? (statusFilter as AssetStatus) : undefined,
            typeId: typeFilter ? parseInt(typeFilter) : undefined,
            page,
            limit: 10,
        });

        if (result.success && result.data) {
            setAssets(result.data.assets);
            setTotalPages(result.data.pagination.totalPages);
        } else {
            toast.error("Failed to load assets");
        }
        setIsLoading(false);
    }, [debouncedSearch, statusFilter, typeFilter, page]);

    useEffect(() => {
        const loadAssetTypes = async () => {
            const result = await getAssetTypes();
            if (result.success && result.data) {
                setAssetTypes(result.data);
            }
        };
        loadAssetTypes();
    }, []);

    useEffect(() => {
        loadAssets();
    }, [loadAssets]);

    const handleRowClick = (assetId: number) => {
        router.push(`/dashboard/assets/${assetId}`);
    };

    const getCurrentHolder = (asset: AssetWithRelations) => {
        const activeTransaction = asset.transactions.find(
            (t) => t.action === "CHECK_OUT" && !t.actualReturnDate
        );
        return activeTransaction
            ? `${activeTransaction.employee.firstName} ${activeTransaction.employee.lastName}`
            : "-";
    };

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 font-heading">Asset Inventory</h2>
                    <p className="text-sm text-gray-600 mt-1">Manage and track all assets</p>
                </div>
                <Button onClick={() => router.push("/dashboard/assets/new")} className="shadow-md">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Asset
                </Button>
            </div>

            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="Search by code, name, or serial number..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        className="pl-10"
                    />
                </div>
                <Select
                    value={statusFilter || undefined}
                    onValueChange={(value) => {
                        setStatusFilter(value);
                        setPage(1);
                    }}
                >
                    <SelectTrigger className="w-full md:w-[180px]">
                        <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={AssetStatus.AVAILABLE}>Available</SelectItem>
                        <SelectItem value={AssetStatus.IN_USE}>In Use</SelectItem>
                        <SelectItem value={AssetStatus.MAINTENANCE}>Maintenance</SelectItem>
                        <SelectItem value={AssetStatus.RETIRED}>Retired</SelectItem>
                    </SelectContent>
                </Select>
                <Select
                    value={typeFilter || undefined}
                    onValueChange={(value) => {
                        setTypeFilter(value);
                        setPage(1);
                    }}
                >
                    <SelectTrigger className="w-full md:w-[180px]">
                        <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                        {assetTypes.map((type) => (
                            <SelectItem key={type.id} value={type.id.toString()}>
                                {type.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {isLoading ? (
                <TableSkeleton rows={10} columns={6} />
            ) : assets.length === 0 ? (
                <div className="text-center py-12 text-gray-500 bg-white rounded-lg border">
                    No assets found. Add one to get started.
                </div>
            ) : (
                <>
                    <div className="border rounded-lg overflow-hidden shadow-md bg-white">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50">
                                    <TableHead className="font-semibold">Code</TableHead>
                                    <TableHead className="font-semibold">Name</TableHead>
                                    <TableHead className="font-semibold">Type</TableHead>
                                    <TableHead className="font-semibold">Serial No.</TableHead>
                                    <TableHead className="font-semibold">Status</TableHead>
                                    <TableHead className="font-semibold">Current Holder</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {assets.map((asset) => (
                                    <TableRow
                                        key={asset.id}
                                        className="cursor-pointer hover:bg-blue-50 transition-colors duration-150"
                                        onClick={() => handleRowClick(asset.id)}
                                    >
                                        <TableCell className="font-medium">{asset.code}</TableCell>
                                        <TableCell>{asset.name}</TableCell>
                                        <TableCell>{asset.type.name}</TableCell>
                                        <TableCell className="text-gray-600">
                                            {asset.serialNumber || "-"}
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge status={asset.status} />
                                        </TableCell>
                                        <TableCell className="text-gray-600">
                                            {getCurrentHolder(asset)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center justify-between mt-6">
                            <p className="text-sm text-gray-600">
                                Page {page} of {totalPages}
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="shadow-sm"
                                >
                                    <ChevronLeft className="h-4 w-4 mr-1" />
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="shadow-sm"
                                >
                                    Next
                                    <ChevronRight className="h-4 w-4 ml-1" />
                                </Button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
