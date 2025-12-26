import { AssetTypeList } from "@/components/asset-types/asset-type-list";
import { EmployeeList } from "@/components/employees/employee-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function SettingsPage() {
    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>

            <Tabs defaultValue="asset-types" className="w-full">
                <TabsList className="grid w-full max-w-md grid-cols-2">
                    <TabsTrigger value="asset-types">Asset Types</TabsTrigger>
                    <TabsTrigger value="employees">Employees</TabsTrigger>
                </TabsList>
                <TabsContent value="asset-types" className="mt-6">
                    <AssetTypeList />
                </TabsContent>
                <TabsContent value="employees" className="mt-6">
                    <EmployeeList />
                </TabsContent>
            </Tabs>
        </div>
    );
}
