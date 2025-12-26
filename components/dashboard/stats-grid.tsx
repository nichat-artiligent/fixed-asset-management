"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Package, CheckCircle, User, Wrench } from "lucide-react";

interface StatsGridProps {
    stats: {
        total: number;
        available: number;
        inUse: number;
        maintenance: number;
        retired: number;
    };
}

export function StatsGrid({ stats }: StatsGridProps) {
    const cards = [
        {
            title: "Total Assets",
            value: stats.total,
            icon: Package,
            color: "text-gray-600",
            bgColor: "bg-gray-100",
            href: "/dashboard/assets",
            gradient: "from-gray-50 to-gray-100",
        },
        {
            title: "Available",
            value: stats.available,
            icon: CheckCircle,
            color: "text-emerald-600",
            bgColor: "bg-emerald-100",
            href: "/dashboard/assets?status=AVAILABLE",
            gradient: "from-emerald-50 to-emerald-100",
        },
        {
            title: "In Use",
            value: stats.inUse,
            icon: User,
            color: "text-blue-600",
            bgColor: "bg-blue-100",
            href: "/dashboard/assets?status=IN_USE",
            gradient: "from-blue-50 to-blue-100",
        },
        {
            title: "Maintenance",
            value: stats.maintenance,
            icon: Wrench,
            color: "text-amber-600",
            bgColor: "bg-amber-100",
            href: "/dashboard/assets?status=MAINTENANCE",
            gradient: "from-amber-50 to-amber-100",
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cards.map((card) => (
                <Link key={card.title} href={card.href}>
                    <Card className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-0 shadow-md">
                        <CardContent className={`p-6 bg-gradient-to-br ${card.gradient}`}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                                    <p className="text-4xl font-bold text-gray-900 font-heading">{card.value}</p>
                                </div>
                                <div className={`p-4 rounded-xl ${card.bgColor} shadow-sm`}>
                                    <card.icon className={`h-7 w-7 ${card.color}`} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            ))}
        </div>
    );
}
