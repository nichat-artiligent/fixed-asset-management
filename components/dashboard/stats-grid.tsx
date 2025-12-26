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
        },
        {
            title: "Available",
            value: stats.available,
            icon: CheckCircle,
            color: "text-emerald-600",
            bgColor: "bg-emerald-100",
            href: "/dashboard/assets?status=AVAILABLE",
        },
        {
            title: "In Use",
            value: stats.inUse,
            icon: User,
            color: "text-blue-600",
            bgColor: "bg-blue-100",
            href: "/dashboard/assets?status=IN_USE",
        },
        {
            title: "Maintenance",
            value: stats.maintenance,
            icon: Wrench,
            color: "text-amber-600",
            bgColor: "bg-amber-100",
            href: "/dashboard/assets?status=MAINTENANCE",
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cards.map((card) => (
                <Link key={card.title} href={card.href}>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">{card.title}</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
                                </div>
                                <div className={`p-3 rounded-lg ${card.bgColor}`}>
                                    <card.icon className={`h-6 w-6 ${card.color}`} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            ))}
        </div>
    );
}
