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
    const [assetTypeToDelete, setAssetTypeToDelete] = useState<AssetTypeWithCount | null>(null);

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
                    <h2 className="text-lg font-semibold text-gray-900">Asset Types</h2>
                    <p className="text-sm text-gray-600">Manage asset categories</p>
                </div>
                <Button onClick={handleAdd}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Asset Type
                </Button>
            </div>

            {isLoading ? (
                <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : assetTypes.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    No asset types found. Create one to get started.
                </div>
            ) : (
                <div className="border rounded-lg overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead className="text-right">Assets</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {assetTypes.map((assetType) => (
                                <TableRow key={assetType.id}>
                                    <TableCell className="font-medium">{assetType.name}</TableCell>
                                    <TableCell className="text-gray-600">
                                        {assetType.description || "-"}
                                    </TableCell>
                                    <TableCell className="text-right">{assetType._count.assets}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleEdit(assetType)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDeleteClick(assetType)}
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
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {assetTypeToDelete && assetTypeToDelete._count.assets > 0 ? (
                                <span className="text-red-600 font-medium">
                                    This asset type is currently used by {assetTypeToDelete._count.assets} asset(s).
                                    You cannot delete it until all associated assets are removed or reassigned.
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
