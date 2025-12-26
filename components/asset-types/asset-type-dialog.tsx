"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Textarea } from "@/components/ui/textarea";
import { createAssetType, updateAssetType } from "@/lib/actions/asset-types";
import { toast } from "sonner";
import { AssetType } from "@prisma/client";

interface AssetTypeDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    assetType?: AssetType | null;
    onSuccess?: () => void;
}

export function AssetTypeDialog({
    open,
    onOpenChange,
    assetType,
    onSuccess,
}: AssetTypeDialogProps) {
    const router = useRouter();
    const [name, setName] = useState(assetType?.name || "");
    const [description, setDescription] = useState(assetType?.description || "");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const result = assetType
                ? await updateAssetType(assetType.id, { name, description })
                : await createAssetType({ name, description });

            if (result.success) {
                toast.success(
                    assetType ? "Asset type updated successfully" : "Asset type created successfully"
                );
                onOpenChange(false);
                setName("");
                setDescription("");
                onSuccess?.();
                router.refresh();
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
                        <DialogTitle className="font-heading text-xl">
                            {assetType ? "Edit Asset Type" : "Add Asset Type"}
                        </DialogTitle>
                        <DialogDescription>
                            {assetType
                                ? "Update the asset type information below."
                                : "Create a new asset type category."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">
                                Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g., Laptop, Monitor, Furniture"
                                required
                                className="transition-all duration-150 focus:ring-2 focus:ring-primary"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="description">Description (Optional)</Label>
                            <Textarea
                                id="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Brief description of this asset type..."
                                rows={3}
                                className="transition-all duration-150 focus:ring-2 focus:ring-primary"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isLoading}
                            className="transition-all duration-150"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="shadow-md transition-all duration-150"
                        >
                            {isLoading ? "Saving..." : assetType ? "Update" : "Create"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
