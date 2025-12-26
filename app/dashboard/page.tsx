import { StatsGrid } from "@/components/dashboard/stats-grid";
import { RecentActivityTable } from "@/components/dashboard/recent-activity-table";
import { getAssetStats, getRecentTransactions } from "@/lib/actions/dashboard";

export default async function DashboardPage() {
    const [statsResult, transactionsResult] = await Promise.all([
        getAssetStats(),
        getRecentTransactions(10),
    ]);

    const stats = statsResult.success
        ? statsResult.data
        : { total: 0, available: 0, inUse: 0, maintenance: 0, retired: 0 };

    const transactions = transactionsResult.success ? transactionsResult.data : [];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600 mt-1">
                    Welcome to Fixed Asset Management System
                </p>
            </div>

            <StatsGrid stats={stats!} />

            <RecentActivityTable transactions={transactions!} />
        </div>
    );
}
