import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-background">
            <Sidebar />
            <div className="md:pl-64">
                <div className="sticky top-0 z-10 flex h-16 flex-shrink-0 bg-white border-b md:hidden">
                    <div className="flex items-center justify-between w-full px-4">
                        <div className="flex items-center">
                            <MobileNav />
                            <span className="ml-2 text-lg font-bold text-gray-900 font-heading">
                                Asset Manager
                            </span>
                        </div>
                    </div>
                </div>
                <main className="flex-1">
                    <div className="py-8 px-4 sm:px-6 lg:px-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
