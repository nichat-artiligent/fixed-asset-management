import { notFound } from "next/navigation";
import { AssetForm } from "@/components/assets/asset-form";
import { getAssetById } from "@/lib/actions/assets";

export default async function EditAssetPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const result = await getAssetById(parseInt(id));

    if (!result.success || !result.data) {
        notFound();
    }

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Asset</h1>
            <AssetForm asset={result.data} />
        </div>
    );
}
