"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Package,
    ArrowRightLeft,
    Settings,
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

export function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
            <div className="flex flex-col flex-grow pt-5 bg-white border-r overflow-y-auto">
                <div className="flex items-center flex-shrink-0 px-6 mb-8">
                    <Package className="h-8 w-8 text-primary" />
                    <span className="ml-3 text-xl font-bold text-gray-900 font-heading">
                        Asset Manager
                    </span>
                </div>
                <nav className="flex-1 px-4 space-y-2">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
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
        </div>
    );
}
