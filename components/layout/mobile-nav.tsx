"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
    Menu,
    LayoutDashboard,
    Package,
    ArrowRightLeft,
    Settings,
    X,
} from "lucide-react";

const navigation = [
    {
        name: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        name: "Assets",
        href: "/dashboard/assets",
        icon: Package,
    },
    {
        name: "Operations",
        href: "/dashboard/operations",
        icon: ArrowRightLeft,
    },
    {
        name: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
    },
];

export function MobileNav() {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();

    return (
        <div className="md:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="md:hidden"
                    >
                        <Menu className="h-6 w-6" />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0">
                    <div className="flex flex-col h-full">
                        <div className="flex items-center justify-between p-6 border-b">
                            <div className="flex items-center">
                                <Package className="h-6 w-6 text-primary" />
                                <span className="ml-2 text-lg font-bold text-gray-900 font-heading">
                                    Asset Manager
                                </span>
                            </div>
                        </div>
                        <nav className="flex-1 px-4 py-6 space-y-2">
                            {navigation.map((item) => {
                                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        onClick={() => setOpen(false)}
                                        className={cn(
                                            "group flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer",
                                            isActive
                                                ? "bg-primary text-white shadow-md"
                                                : "text-gray-700 hover:bg-blue-50 hover:text-primary"
                                        )}
                                    >
                                        <item.icon
                                            className={cn(
                                                "mr-3 h-5 w-5 flex-shrink-0 transition-colors duration-200",
                                                isActive
                                                    ? "text-white"
                                                    : "text-gray-400 group-hover:text-primary"
                                            )}
                                        />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </nav>
                        <div className="flex-shrink-0 p-4 border-t">
                            <p className="text-xs text-gray-500 text-center">
                                Fixed Asset Management System
                            </p>
                            <p className="text-xs text-gray-400 text-center mt-1">
                                v1.0.0
                            </p>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
