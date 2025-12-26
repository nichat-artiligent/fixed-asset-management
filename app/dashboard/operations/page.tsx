import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRightLeft, LogIn, LogOut } from "lucide-react";

export default function OperationsPage() {
    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2 font-heading">Operations</h1>
            <p className="text-gray-600 mb-8">
                Manage asset assignments and returns
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="shadow-md border-0 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-blue-100 rounded-lg shadow-sm">
                                <LogOut className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <CardTitle className="font-heading">Check Out</CardTitle>
                                <CardDescription>Assign asset to employee</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-600 mb-4">
                            Record when an asset is assigned to an employee for use.
                        </p>
                        <Link href="/dashboard/operations/check-out">
                            <Button className="w-full shadow-md">
                                <ArrowRightLeft className="h-4 w-4 mr-2" />
                                Check Out Asset
                            </Button>
                        </Link>
                    </CardContent>
                </Card>

                <Card className="shadow-md border-0 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-green-100 rounded-lg shadow-sm">
                                <LogIn className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                                <CardTitle className="font-heading">Check In</CardTitle>
                                <CardDescription>Return asset from employee</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-600 mb-4">
                            Record when an asset is returned and update its status.
                        </p>
                        <Link href="/dashboard/operations/check-in">
                            <Button className="w-full shadow-md" variant="outline">
                                <ArrowRightLeft className="h-4 w-4 mr-2" />
                                Check In Asset
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
