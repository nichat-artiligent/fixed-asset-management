import { AssetTypeList } from "@/components/asset-types/asset-type-list";
import { EmployeeList } from "@/components/employees/employee-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function SettingsPage() {
    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-6 font-heading">Settings</h1>

            <Tabs defaultValue="asset-types" className="w-full">
                <TabsList className="grid w-full max-w-md grid-cols-2 mb-8">
                    <TabsTrigger value="asset-types" className="font-medium">Asset Types</TabsTrigger>
                    <TabsTrigger value="employees" className="font-medium">Employees</TabsTrigger>
                </TabsList>
                <TabsContent value="asset-types">
                    <AssetTypeList />
                </TabsContent>
                <TabsContent value="employees">
                    <EmployeeList />
                </TabsContent>
            </Tabs>
        </div>
    );
}
