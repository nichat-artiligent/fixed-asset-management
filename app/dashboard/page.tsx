import { StatsGrid } from "@/components/dashboard/stats-grid";
import { RecentActivityTable } from "@/components/dashboard/recent-activity-table";
import { getAssetStats, getRecentTransactions } from "@/lib/actions/dashboard";
import { CardSkeleton } from "@/components/skeletons/card-skeleton";
import { Suspense } from "react";

async function DashboardStats() {
    const statsResult = await getAssetStats();
    const stats = statsResult.success
        ? statsResult.data
        : { total: 0, available: 0, inUse: 0, maintenance: 0, retired: 0 };

    return <StatsGrid stats={stats!} />;
}

async function DashboardActivity() {
    const transactionsResult = await getRecentTransactions(10);
    const transactions = transactionsResult.success ? transactionsResult.data : [];

    return <RecentActivityTable transactions={transactions!} />;
}

export default function DashboardPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 font-heading">Dashboard</h1>
                <p className="text-gray-600 mt-1">
                    Welcome to Fixed Asset Management System
                </p>
            </div>

            <Suspense fallback={<CardSkeleton count={4} />}>
                <DashboardStats />
            </Suspense>

            <Suspense fallback={<div className="text-center py-8 text-gray-500">Loading activity...</div>}>
                <DashboardActivity />
            </Suspense>
        </div>
    );
}
