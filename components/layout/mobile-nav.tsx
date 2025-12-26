"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Package,
    ArrowLeftRight,
    Settings,
} from "lucide-react";

const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Assets", href: "/dashboard/assets", icon: Package },
    { name: "Operations", href: "/dashboard/operations", icon: ArrowLeftRight },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function MobileNav() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    return (
        <div className="md:hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
                <h1 className="text-lg font-bold text-indigo-600">Asset Manager</h1>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label="Toggle menu"
                >
                    {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </Button>
            </div>

            {isOpen && (
                <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-b border-gray-200">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={() => setIsOpen(false)}
                                className={cn(
                                    isActive
                                        ? "bg-indigo-50 text-indigo-600"
                                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900",
                                    "group flex items-center px-3 py-2 text-base font-medium rounded-md"
                                )}
                            >
                                <item.icon
                                    className={cn(
                                        isActive ? "text-indigo-600" : "text-gray-400",
                                        "mr-3 flex-shrink-0 h-6 w-6"
                                    )}
                                    aria-hidden="true"
                                />
                                {item.name}
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
