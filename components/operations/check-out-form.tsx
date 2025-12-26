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
import { assignAsset } from "@/lib/actions/operations";
import { getEmployees } from "@/lib/actions/employees";
import { getAssets } from "@/lib/actions/assets";
import { toast } from "sonner";
import { AssetStatus, Employee, Asset, AssetType } from "@prisma/client";

type AssetWithType = Asset & { type: AssetType };

export function CheckOutForm() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [assets, setAssets] = useState<AssetWithType[]>([]);
    const [selectedAsset, setSelectedAsset] = useState<AssetWithType | null>(null);

    const [formData, setFormData] = useState({
        assetId: "",
        employeeId: "",
        date: new Date().toISOString().split("T")[0],
        notes: "",
        expectedReturnDate: "",
    });

    useEffect(() => {
        const loadData = async () => {
            const [employeesResult, assetsResult] = await Promise.all([
                getEmployees(),
                getAssets({ status: AssetStatus.AVAILABLE, limit: 100 }),
            ]);

            if (employeesResult.success && employeesResult.data) {
                setEmployees(employeesResult.data);
            }

            if (assetsResult.success && assetsResult.data) {
                setAssets(assetsResult.data.assets);
            }
        };
        loadData();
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
            const result = await assignAsset({
                assetId: parseInt(formData.assetId),
                employeeId: parseInt(formData.employeeId),
                date: formData.date || undefined,
                notes: formData.notes || undefined,
                expectedReturnDate: formData.expectedReturnDate || undefined,
            });

            if (result.success) {
                toast.success("Asset checked out successfully");
                router.push("/dashboard/assets");
            } else {
                toast.error(result.error || "Failed to check out asset");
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
                <CardTitle>Check Out Asset</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                                    <SelectValue placeholder="Select available asset" />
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
                                <div className="text-sm text-gray-600 mt-2 p-3 bg-gray-50 rounded-md">
                                    <p>
                                        <strong>Type:</strong> {selectedAsset.type.name}
                                    </p>
                                    <p>
                                        <strong>Serial:</strong> {selectedAsset.serialNumber || "N/A"}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="employeeId">
                                Employee <span className="text-red-500">*</span>
                            </Label>
                            <Select
                                value={formData.employeeId}
                                onValueChange={(value) =>
                                    setFormData({ ...formData, employeeId: value })
                                }
                                required
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select employee" />
                                </SelectTrigger>
                                <SelectContent>
                                    {employees.map((employee) => (
                                        <SelectItem key={employee.id} value={employee.id.toString()}>
                                            {employee.firstName} {employee.lastName}
                                            {employee.department && ` (${employee.department})`}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="date">Assignment Date</Label>
                            <Input
                                id="date"
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="expectedReturnDate">Expected Return Date</Label>
                            <Input
                                id="expectedReturnDate"
                                type="date"
                                value={formData.expectedReturnDate}
                                onChange={(e) =>
                                    setFormData({ ...formData, expectedReturnDate: e.target.value })
                                }
                            />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="notes">Notes</Label>
                            <Textarea
                                id="notes"
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Any additional notes..."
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
                            {isLoading ? "Processing..." : "Check Out Asset"}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
