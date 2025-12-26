"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { returnAsset } from "@/lib/actions/operations";
import { getAssets } from "@/lib/actions/assets";
import { toast } from "sonner";
import { AssetStatus, Asset, AssetType, Employee, Transaction } from "@prisma/client";

type AssetWithRelations = Asset & {
    type: AssetType;
    transactions: (Transaction & { employee: Employee })[];
};

export function CheckInForm() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [assets, setAssets] = useState<AssetWithRelations[]>([]);
    const [selectedAsset, setSelectedAsset] = useState<AssetWithRelations | null>(null);

    const [formData, setFormData] = useState<{
        assetId: string;
        returnDate: string;
        newStatus: AssetStatus;
        notes: string;
    }>({
        assetId: "",
        returnDate: new Date().toISOString().split("T")[0],
        newStatus: AssetStatus.AVAILABLE,
        notes: "",
    });

    useEffect(() => {
        const loadAssets = async () => {
            const result = await getAssets({ status: AssetStatus.IN_USE, limit: 100 });
            if (result.success && result.data) {
                setAssets(result.data.assets);
            }
        };
        loadAssets();
    }, []);

    useEffect(() => {
        if (formData.assetId) {
            const asset = assets.find((a) => a.id === parseInt(formData.assetId));
            setSelectedAsset(asset || null);
        } else {
            setSelectedAsset(null);
        }
    }, [formData.assetId, assets]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const result = await returnAsset({
                assetId: parseInt(formData.assetId),
                returnDate: formData.returnDate || undefined,
                newStatus: formData.newStatus,
                notes: formData.notes || undefined,
            });

            if (result.success) {
                toast.success("Asset checked in successfully");
                router.push("/dashboard/assets");
            } else {
                toast.error(result.error || "Failed to check in asset");
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const getCurrentHolder = (asset: AssetWithRelations) => {
        const activeTransaction = asset.transactions.find(
            (t) => t.action === "CHECK_OUT" && !t.actualReturnDate
        );
        return activeTransaction
            ? `${activeTransaction.employee.firstName} ${activeTransaction.employee.lastName}`
            : "Unknown";
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Check In Asset</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="assetId">
                                Asset <span className="text-red-500">*</span>
                            </Label>
                            <Select
                                value={formData.assetId}
                                onValueChange={(value) => setFormData({ ...formData, assetId: value })}
                                required
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select asset in use" />
                                </SelectTrigger>
                                <SelectContent>
                                    {assets.map((asset) => (
                                        <SelectItem key={asset.id} value={asset.id.toString()}>
                                            {asset.code} - {asset.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {selectedAsset && (
                                <div className="text-sm text-gray-600 mt-2 p-3 bg-gray-50 rounded-md space-y-1">
                                    <p>
                                        <strong>Type:</strong> {selectedAsset.type.name}
                                    </p>
                                    <p>
                                        <strong>Serial:</strong> {selectedAsset.serialNumber || "N/A"}
                                    </p>
                                    <p>
                                        <strong>Current Holder:</strong> {getCurrentHolder(selectedAsset)}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="returnDate">Return Date</Label>
                            <Input
                                id="returnDate"
                                type="date"
                                value={formData.returnDate}
                                onChange={(e) =>
                                    setFormData({ ...formData, returnDate: e.target.value })
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>
                                New Status <span className="text-red-500">*</span>
                            </Label>
                            <RadioGroup
                                value={formData.newStatus}
                                onValueChange={(value) =>
                                    setFormData({ ...formData, newStatus: value as AssetStatus })
                                }
                                className="flex flex-col space-y-2"
                            >
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value={AssetStatus.AVAILABLE} id="available" />
                                    <Label htmlFor="available" className="font-normal cursor-pointer">
                                        Available - Asset is ready for use
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value={AssetStatus.MAINTENANCE} id="maintenance" />
                                    <Label htmlFor="maintenance" className="font-normal cursor-pointer">
                                        Maintenance - Asset needs repair or servicing
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value={AssetStatus.RETIRED} id="retired" />
                                    <Label htmlFor="retired" className="font-normal cursor-pointer">
                                        Retired - Asset is no longer in service
                                    </Label>
                                </div>
                            </RadioGroup>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes">Condition / Notes</Label>
                            <Textarea
                                id="notes"
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Describe the condition of the asset..."
                                rows={3}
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
                            {isLoading ? "Processing..." : "Check In Asset"}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
