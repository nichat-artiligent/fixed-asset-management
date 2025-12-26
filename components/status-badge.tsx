import { Badge } from "@/components/ui/badge";
import { AssetStatus } from "@prisma/client";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
    status: AssetStatus;
    className?: string;
}

const statusConfig = {
    AVAILABLE: {
        label: "Available",
        className: "bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
    },
    IN_USE: {
        label: "In Use",
        className: "bg-blue-100 text-blue-700 hover:bg-blue-100",
    },
    MAINTENANCE: {
        label: "Maintenance",
        className: "bg-amber-100 text-amber-700 hover:bg-amber-100",
    },
    RETIRED: {
        label: "Retired",
        className: "bg-red-100 text-red-700 hover:bg-red-100",
    },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
    const config = statusConfig[status];

    return (
        <Badge className={cn(config.className, className)} variant="secondary">
            {config.label}
        </Badge>
    );
}
