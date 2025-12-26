"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createAsset, updateAsset } from "@/lib/actions/assets";
import { getAssetTypes } from "@/lib/actions/asset-types";
import { toast } from "sonner";
import { AssetStatus, Asset, AssetType } from "@prisma/client";

interface AssetFormProps {
    asset?: Asset & { type: AssetType };
}

export function AssetForm({ asset }: AssetFormProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [assetTypes, setAssetTypes] = useState<AssetType[]>([]);

    const [formData, setFormData] = useState({
        code: asset?.code || "",
        name: asset?.name || "",
        typeId: asset?.typeId?.toString() || "",
        serialNumber: asset?.serialNumber || "",
        status: asset?.status || AssetStatus.AVAILABLE,
        purchaseDate: asset?.purchaseDate
            ? new Date(asset.purchaseDate).toISOString().split("T")[0]
            : "",
        price: asset?.price?.toString() || "",
    });

    useEffect(() => {
        const loadAssetTypes = async () => {
            const result = await getAssetTypes();
            if (result.success && result.data) {
                setAssetTypes(result.data);
            }
        };
        loadAssetTypes();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const input = {
                code: formData.code,
                name: formData.name,
                typeId: parseInt(formData.typeId),
                serialNumber: formData.serialNumber || undefined,
                status: formData.status,
                purchaseDate: formData.purchaseDate || undefined,
                price: formData.price ? parseFloat(formData.price) : undefined,
            };

            const result = asset
                ? await updateAsset(asset.id, input)
                : await createAsset(input);

            if (result.success) {
                toast.success(
                    asset ? "Asset updated successfully" : "Asset created successfully"
                );
                router.push("/dashboard/assets");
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
        <Card>
            <CardHeader>
                <CardTitle>{asset ? "Edit Asset" : "Add New Asset"}</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="code">
                                Asset Code <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="code"
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                placeholder="e.g., LAP001"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="name">
                                Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g., MacBook Pro 14-inch"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="typeId">
                                Asset Type <span className="text-red-500">*</span>
                            </Label>
                            <Select
                                value={formData.typeId}
                                onValueChange={(value) => setFormData({ ...formData, typeId: value })}
                                required
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select asset type" />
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

                        <div className="space-y-2">
                            <Label htmlFor="serialNumber">Serial Number</Label>
                            <Input
                                id="serialNumber"
                                value={formData.serialNumber}
                                onChange={(e) =>
                                    setFormData({ ...formData, serialNumber: e.target.value })
                                }
                                placeholder="e.g., ABC123XYZ"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="status">
                                Status <span className="text-red-500">*</span>
                            </Label>
                            <Select
                                value={formData.status}
                                onValueChange={(value) =>
                                    setFormData({ ...formData, status: value as AssetStatus })
                                }
                                required
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={AssetStatus.AVAILABLE}>Available</SelectItem>
                                    <SelectItem value={AssetStatus.IN_USE}>In Use</SelectItem>
                                    <SelectItem value={AssetStatus.MAINTENANCE}>Maintenance</SelectItem>
                                    <SelectItem value={AssetStatus.RETIRED}>Retired</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="purchaseDate">Purchase Date</Label>
                            <Input
                                id="purchaseDate"
                                type="date"
                                value={formData.purchaseDate}
                                onChange={(e) =>
                                    setFormData({ ...formData, purchaseDate: e.target.value })
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="price">Price (THB)</Label>
                            <Input
                                id="price"
                                type="number"
                                step="0.01"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                placeholder="e.g., 45000.00"
                            />
                        </div>
                    </div>

                    <div className="flex gap-2 justify-end pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.back()}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? "Saving..." : asset ? "Update Asset" : "Create Asset"}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
