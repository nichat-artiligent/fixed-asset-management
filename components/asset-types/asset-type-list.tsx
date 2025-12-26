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
import { AssetTypeDialog } from "./asset-type-dialog";
import { getAssetTypes, deleteAssetType } from "@/lib/actions/asset-types";
import { toast } from "sonner";
import { Pencil, Trash2, Plus } from "lucide-react";
import { AssetType } from "@prisma/client";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";

type AssetTypeWithCount = AssetType & {
    _count: {
        assets: number;
    };
};

export function AssetTypeList() {
    const [assetTypes, setAssetTypes] = useState<AssetTypeWithCount[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedAssetType, setSelectedAssetType] = useState<AssetType | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [assetTypeToDelete, setAssetTypeToDelete] = useState<AssetTypeWithCount | null>(
        null
    );

    const loadAssetTypes = async () => {
        setIsLoading(true);
        const result = await getAssetTypes();
        if (result.success && result.data) {
            setAssetTypes(result.data);
        } else {
            toast.error("Failed to load asset types");
        }
        setIsLoading(false);
    };

    useEffect(() => {
        loadAssetTypes();
    }, []);

    const handleEdit = (assetType: AssetType) => {
        setSelectedAssetType(assetType);
        setDialogOpen(true);
    };

    const handleAdd = () => {
        setSelectedAssetType(null);
        setDialogOpen(true);
    };

    const handleDeleteClick = (assetType: AssetTypeWithCount) => {
        setAssetTypeToDelete(assetType);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!assetTypeToDelete) return;

        const result = await deleteAssetType(assetTypeToDelete.id);
        if (result.success) {
            toast.success("Asset type deleted successfully");
            loadAssetTypes();
        } else {
            toast.error(result.error || "Failed to delete asset type");
        }
        setDeleteDialogOpen(false);
        setAssetTypeToDelete(null);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 font-heading">Asset Types</h2>
                    <p className="text-sm text-gray-600 mt-1">Manage asset categories</p>
                </div>
                <Button onClick={handleAdd} className="shadow-md">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Asset Type
                </Button>
            </div>

            {isLoading ? (
                <TableSkeleton rows={5} columns={3} />
            ) : assetTypes.length === 0 ? (
                <div className="text-center py-12 text-gray-500 bg-white rounded-lg border">
                    No asset types found. Create one to get started.
                </div>
            ) : (
                <div className="border rounded-lg overflow-hidden shadow-md bg-white">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50">
                                <TableHead className="font-semibold">Name</TableHead>
                                <TableHead className="font-semibold">Description</TableHead>
                                <TableHead className="text-right font-semibold">Assets</TableHead>
                                <TableHead className="text-right font-semibold">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {assetTypes.map((assetType) => (
                                <TableRow
                                    key={assetType.id}
                                    className="hover:bg-gray-50 transition-colors duration-150"
                                >
                                    <TableCell className="font-medium">{assetType.name}</TableCell>
                                    <TableCell className="text-gray-600">
                                        {assetType.description || "-"}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                            {assetType._count.assets}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleEdit(assetType)}
                                                className="hover:bg-blue-50 transition-colors duration-150"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDeleteClick(assetType)}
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

            <AssetTypeDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                assetType={selectedAssetType}
                onSuccess={loadAssetTypes}
            />

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="font-heading">Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {assetTypeToDelete && assetTypeToDelete._count.assets > 0 ? (
                                <span className="text-red-600 font-medium">
                                    This asset type has {assetTypeToDelete._count.assets} asset(s).
                                    You cannot delete it until all assets are removed or reassigned.
                                </span>
                            ) : (
                                "This action cannot be undone. This will permanently delete the asset type."
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteConfirm}
                            className="bg-red-600 hover:bg-red-700"
                            disabled={assetTypeToDelete ? assetTypeToDelete._count.assets > 0 : false}
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
