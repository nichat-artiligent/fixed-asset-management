import { AssetTypeList } from "@/components/asset-types/asset-type-list";

export default function SettingsPage() {
    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
            <AssetTypeList />
        </div>
    );
}
