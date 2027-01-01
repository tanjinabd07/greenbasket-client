"use client";

import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  ShoppingCart,
  CreditCard,
  UserCircle,
  Menu,
  X,
  RefreshCw,
  TrendingUp,
  Clock,
  CheckCircle,
  DollarSign,
  ShieldCheck,
  Search,
} from "lucide-react";
import toast from "react-hot-toast";
import { authFetch } from "@/lib/api";
import AdminList from "@/components/AdminList";

type Tab =
  | "overview"
  | "managers"
  | "customers"
  | "products"
  | "orders"
  | "transactions"
  | "profile";

type Manager = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  isActive: boolean;
  createdAt?: string;
};

type PaymentStatus = "all" | "paid" | "pending" | "failed" | "refunded";

type Transaction = {
  _id: string;
  orderNumber?: string;
  transactionId?: string | null;
  stripeSessionId?: string;
  customerName?: string;
  customerEmail?: string;
  amount: number;
  currency: string;
  paymentMethod?: string;
  paymentStatus: string;
  createdAt?: string;
};

type OverviewStats = {
  totalCustomers: number | null;
  totalManagers: number | null;
  totalStores: number | null;
  totalProducts: number | null;
  totalOrders: number | null;
  pendingOrders: number | null;
  deliveredOrders: number | null;
  totalRevenue: number | null;
};

const initialStats: OverviewStats = {
  totalCustomers: null,
  totalManagers: null,
  totalStores: null,
  totalProducts: null,
  totalOrders: null,
  pendingOrders: null,
  deliveredOrders: null,
  totalRevenue: null,
};

const statItems = [
  {
    title: "Total Customers",
    key: "totalCustomers",
    icon: Users,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Store Managers",
    key: "totalManagers",
    icon: Store,
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Total Stores",
    key: "totalStores",
    icon: Store,
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Total Products",
    key: "totalProducts",
    icon: Package,
    color: "bg-green-100 text-green-600",
  },
  {
    title: "Total Orders",
    key: "totalOrders",
    icon: ShoppingCart,
    color: "bg-indigo-100 text-indigo-600",
  },
  {
    title: "Pending Orders",
    key: "pendingOrders",
    icon: Clock,
    color: "bg-yellow-100 text-yellow-600",
  },
  {
    title: "Delivered Orders",
    key: "deliveredOrders",
    icon: CheckCircle,
    color: "bg-teal-100 text-teal-600",
  },
  {
    title: "Total Revenue",
    key: "totalRevenue",
    icon: DollarSign,
    color: "bg-emerald-100 text-emerald-600",
  },
] as const;

const menuItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "managers", label: "Manage Managers", icon: Users },
  { id: "customers", label: "Customers", icon: UserCircle },
  { id: "products", label: "Products", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: CreditCard },
  { id: "transactions", label: "Transactions", icon: CreditCard },
  { id: "profile", label: "Admin Profile", icon: UserCircle },
] as const;

const formatDate = (date?: string) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleString();
};

const formatAmount = (amount: number, currency: string) => {
  const code = (currency || "bdt").toUpperCase();

  if (code === "BDT") {
    return `৳${Number(amount || 0).toLocaleString()}`;
  }

  return `${code} ${Number(amount || 0).toLocaleString()}`;
};

const getStatusClass = (status: string) => {
  switch (status.toLowerCase()) {
    case "paid":
      return "bg-green-100 text-green-700";
    case "pending":
      return "bg-yellow-100 text-yellow-700";
    case "failed":
      return "bg-red-100 text-red-700";
    case "refunded":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Overview states
  const [overviewStats, setOverviewStats] =
    useState<OverviewStats>(initialStats);
  const [overviewLoading, setOverviewLoading] = useState(true);

  // Manager states
  const [managers, setManagers] = useState<Manager[]>([]);
  const [managerLoading, setManagerLoading] = useState(false);
  const [managerSearch, setManagerSearch] = useState("");
  const [updatingManagerId, setUpdatingManagerId] = useState<string | null>(
    null,
  );

  // Transaction states
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transactionLoading, setTransactionLoading] = useState(false);
  const [transactionStatus, setTransactionStatus] =
    useState<PaymentStatus>("all");
  const [transactionSearch, setTransactionSearch] = useState("");

  const activeTitle =
    menuItems.find((item) => item.id === activeTab)?.label || "Overview";

  // Load Overview Statistics on initial page load.
  // State updates happen only after the API response arrives.
  useEffect(() => {
    let cancelled = false;

    const loadOverview = async () => {
      try {
        const res = await authFetch("/api/admin/overview");
        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.message || "Failed to load dashboard statistics.",
          );
        }

        if (!cancelled) {
          setOverviewStats({
            ...initialStats,
            ...data.stats,
          });
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Failed to load dashboard statistics.",
          );
        }
      } finally {
        if (!cancelled) {
          setOverviewLoading(false);
        }
      }
    };

    void loadOverview();

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch Overview
  const fetchOverview = async () => {
    try {
      setOverviewLoading(true);

      const res = await authFetch("/api/admin/overview");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load dashboard statistics.");
      }

      setOverviewStats({
        ...initialStats,
        ...data.stats,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setOverviewLoading(false);
    }
  };

  // Fetch Managers
  const fetchManagers = useCallback(async () => {
    try {
      setManagerLoading(true);

      const res = await authFetch("/api/admin/managers");
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load managers.");
      }

      setManagers(data.managers || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load managers.",
      );
    } finally {
      setManagerLoading(false);
    }
  }, []);

  // Activate / Deactivate Manager
  const handleManagerStatus = async (manager: Manager) => {
    const nextStatus = !manager.isActive;

    try {
      setUpdatingManagerId(manager._id);

      const res = await authFetch(`/api/admin/managers/${manager._id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: nextStatus,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update manager.");
      }

      setManagers((previous) =>
        previous.map((item) =>
          item._id === manager._id ? { ...item, isActive: nextStatus } : item,
        ),
      );

      toast.success(data.message || "Manager status updated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setUpdatingManagerId(null);
    }
  };

  // Fetch Transactions
  const fetchTransactions = useCallback(
    async (status: PaymentStatus = transactionStatus) => {
      try {
        setTransactionLoading(true);

        const res = await authFetch(
          `/api/admin/transactions?status=${status}&page=1&limit=50`,
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to load transactions.");
        }

        setTransactions(data.transactions || []);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load transactions.",
        );
      } finally {
        setTransactionLoading(false);
      }
    },
    [transactionStatus],
  );

  // Search Managers
  const filteredManagers = managers.filter((manager) => {
    const search = managerSearch.toLowerCase().trim();

    return (
      manager.name?.toLowerCase().includes(search) ||
      manager.email?.toLowerCase().includes(search)
    );
  });

  // Search Transactions
  const filteredTransactions = transactions.filter((transaction) => {
    const search = transactionSearch.toLowerCase().trim();

    return (
      transaction.transactionId?.toLowerCase().includes(search) ||
      transaction.stripeSessionId?.toLowerCase().includes(search) ||
      transaction.orderNumber?.toLowerCase().includes(search) ||
      transaction.customerName?.toLowerCase().includes(search) ||
      transaction.customerEmail?.toLowerCase().includes(search)
    );
  });

  // Change Dashboard Tab
  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);

    if (tab === "managers") {
      void fetchManagers();
    }

    if (tab === "transactions") {
      void fetchTransactions();
    }

    if (tab === "overview") {
      void fetchOverview();
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="flex min-h-screen">
        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-gray-100 bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-gray-100 px-6">
            <div>
              <h2 className="text-2xl font-extrabold text-green-600">
                GreenBasket
              </h2>
              <p className="text-xs font-medium tracking-widest text-gray-400">
                ADMIN PANEL
              </p>
            </div>

            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
            >
              <X size={22} />
            </button>
          </div>

          <div className="px-5 py-6">
            <div className="rounded-xl bg-green-50 p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-green-600 p-2 text-white">
                  <ShieldCheck size={22} />
                </div>

                <div>
                  <p className="font-bold text-gray-800">Administrator</p>
                  <p className="text-xs text-green-700">Dashboard Access</p>
                </div>
              </div>
            </div>
          </div>

          <nav className="flex-1 space-y-2 px-4">
            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-gray-400">
              Main Menu
            </p>

            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition ${
                    active
                      ? "bg-green-600 text-white shadow-md shadow-green-200"
                      : "text-gray-600 hover:bg-green-50 hover:text-green-700"
                  }`}
                >
                  <Icon size={20} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-gray-100 p-5">
            <p className="text-center text-xs text-gray-400">
              GreenBasket Admin Panel
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1">
          {/* Top Navbar */}
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-4 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
              >
                <Menu size={23} />
              </button>

              <div>
                <p className="text-sm text-gray-400">GreenBasket / Admin</p>
                <h1 className="text-xl font-bold text-gray-900">
                  {activeTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold text-gray-800">Admin</p>
                <p className="text-xs text-gray-400">Administrator</p>
              </div>

              <div className="rounded-full bg-green-100 p-2.5 text-green-700">
                <UserCircle size={25} />
              </div>
            </div>
          </header>

          <div className="p-4 sm:p-8">
            {/* Overview */}
            {activeTab === "overview" && (
              <>
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      Dashboard Overview
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Monitor your GreenBasket marketplace.
                    </p>
                  </div>

                  <button
                    onClick={() => void fetchOverview()}
                    disabled={overviewLoading}
                    className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 font-medium text-gray-600 transition hover:border-green-500 hover:text-green-600 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={17}
                      className={overviewLoading ? "animate-spin" : ""}
                    />
                    Refresh
                  </button>
                </div>

                {/* Statistics */}
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {statItems.map((stat) => {
                    const Icon = stat.icon;
                    const value = overviewStats[stat.key];

                    return (
                      <div
                        key={stat.title}
                        className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-500">
                              {stat.title}
                            </p>

                            <h3 className="mt-3 text-3xl font-extrabold text-gray-900">
                              {overviewLoading
                                ? "..."
                                : value === null
                                  ? "—"
                                  : stat.key === "totalRevenue"
                                    ? `৳${value.toLocaleString()}`
                                    : value.toLocaleString()}
                            </h3>
                          </div>

                          <div className={`rounded-xl p-4 ${stat.color}`}>
                            <Icon size={25} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Overview Sections */}
                <div className="mt-8 grid gap-6 lg:grid-cols-2">
                  <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-green-100 p-3 text-green-600">
                        <TrendingUp size={23} />
                      </div>

                      <div>
                        <h3 className="font-bold text-gray-900">
                          Revenue Overview
                        </h3>
                        <p className="text-sm text-gray-500">
                          Successful payment revenue
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 flex h-36 items-center justify-center rounded-lg bg-gray-50 text-center">
                      <div>
                        <p className="text-3xl font-bold text-green-600">
                          {overviewStats.totalRevenue === null
                            ? "—"
                            : `৳${overviewStats.totalRevenue.toLocaleString()}`}
                        </p>
                        <p className="mt-2 text-sm text-gray-400">
                          Total successful revenue
                        </p>
                      </div>
                    </div>
                  </section>

                  <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                        <ShoppingCart size={23} />
                      </div>

                      <div>
                        <h3 className="font-bold text-gray-900">
                          Order Overview
                        </h3>
                        <p className="text-sm text-gray-500">
                          Track marketplace orders
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 grid h-36 grid-cols-2 gap-4 rounded-lg bg-gray-50 p-5">
                      <div className="flex flex-col justify-center text-center">
                        <p className="text-2xl font-bold text-gray-800">
                          {overviewStats.totalOrders ?? "—"}
                        </p>
                        <p className="text-sm text-gray-500">Total Orders</p>
                      </div>

                      <div className="flex flex-col justify-center text-center">
                        <p className="text-2xl font-bold text-yellow-600">
                          {overviewStats.pendingOrders ?? "—"}
                        </p>
                        <p className="text-sm text-gray-500">Pending Orders</p>
                      </div>
                    </div>
                  </section>
                </div>
              </>
            )}

            {/* Manage Managers */}
            {activeTab === "managers" && (
              <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    Manage Store Managers
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    View and manage registered store managers.
                  </p>
                </div>

                {/* Search and Refresh */}
                <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      className="absolute left-3 top-3.5 text-gray-400"
                      size={18}
                    />

                    <input
                      value={managerSearch}
                      onChange={(e) => setManagerSearch(e.target.value)}
                      placeholder="Search managers by name or email..."
                      className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                    />
                  </div>

                  <button
                    onClick={() => void fetchManagers()}
                    disabled={managerLoading}
                    className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-3 font-medium text-gray-600 transition hover:border-green-500 hover:text-green-600 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={17}
                      className={managerLoading ? "animate-spin" : ""}
                    />
                    Refresh
                  </button>
                </div>

                {/* Manager Statistics */}
                <div className="mb-4 flex flex-wrap gap-3 text-sm">
                  <span className="rounded-lg bg-green-50 px-3 py-2 font-medium text-green-700">
                    Total Managers: {managers.length}
                  </span>

                  <span className="rounded-lg bg-blue-50 px-3 py-2 font-medium text-blue-700">
                    Active: {managers.filter((m) => m.isActive).length}
                  </span>

                  <span className="rounded-lg bg-red-50 px-3 py-2 font-medium text-red-700">
                    Inactive: {managers.filter((m) => !m.isActive).length}
                  </span>
                </div>

                {/* Manager Table */}
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                      <tr>
                        <th className="rounded-l-lg px-4 py-4">Manager</th>
                        <th className="px-4 py-4">Email</th>
                        <th className="px-4 py-4">Status</th>
                        <th className="rounded-r-lg px-4 py-4">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {managerLoading ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="py-14 text-center text-gray-500"
                          >
                            Loading managers...
                          </td>
                        </tr>
                      ) : filteredManagers.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="py-14 text-center text-gray-400"
                          >
                            No managers found.
                          </td>
                        </tr>
                      ) : (
                        filteredManagers.map((manager) => (
                          <tr
                            key={manager._id}
                            className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                          >
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                {manager.image ? (
                                  <img
                                    src={manager.image}
                                    alt={manager.name}
                                    className="h-10 w-10 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-bold text-green-700">
                                    {manager.name?.charAt(0).toUpperCase() ||
                                      "M"}
                                  </div>
                                )}

                                <div>
                                  <p className="font-semibold text-gray-800">
                                    {manager.name}
                                  </p>
                                  <p className="text-xs text-gray-400">
                                    Store Manager
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-4 text-gray-600">
                              {manager.email}
                            </td>

                            <td className="px-4 py-4">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                  manager.isActive
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-600"
                                }`}
                              >
                                {manager.isActive ? "Active" : "Inactive"}
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              <button
                                onClick={() =>
                                  void handleManagerStatus(manager)
                                }
                                disabled={updatingManagerId === manager._id}
                                className={`rounded-lg px-4 py-2 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                  manager.isActive
                                    ? "bg-red-500 hover:bg-red-600"
                                    : "bg-green-600 hover:bg-green-700"
                                }`}
                              >
                                {updatingManagerId === manager._id
                                  ? "Updating..."
                                  : manager.isActive
                                    ? "Deactivate"
                                    : "Activate"}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Transactions */}
            {activeTab === "transactions" && (
              <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Payment Transactions
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      View and filter all payment transactions.
                    </p>
                  </div>

                  <button
                    onClick={() => void fetchTransactions()}
                    disabled={transactionLoading}
                    className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-3 font-medium text-gray-600 transition hover:border-green-500 hover:text-green-600 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={17}
                      className={transactionLoading ? "animate-spin" : ""}
                    />
                    Refresh
                  </button>
                </div>

                {/* Search and Status Filter */}
                <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      className="absolute left-3 top-3.5 text-gray-400"
                      size={18}
                    />

                    <input
                      value={transactionSearch}
                      onChange={(e) => setTransactionSearch(e.target.value)}
                      placeholder="Search transaction, order or customer..."
                      className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                    />
                  </div>

                  <select
                    value={transactionStatus}
                    onChange={(e) => {
                      const nextStatus = e.target.value as PaymentStatus;
                      setTransactionStatus(nextStatus);
                      void fetchTransactions(nextStatus);
                    }}
                    className="rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-green-500"
                  >
                    <option value="all">All Payment Status</option>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>

                <div className="mb-4 text-sm text-gray-500">
                  Showing {filteredTransactions.length} transactions
                </div>

                {/* Transactions Table */}
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1050px] text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                      <tr>
                        <th className="px-4 py-4">Transaction ID</th>
                        <th className="px-4 py-4">Order Number</th>
                        <th className="px-4 py-4">Customer</th>
                        <th className="px-4 py-4">Amount</th>
                        <th className="px-4 py-4">Method</th>
                        <th className="px-4 py-4">Payment Status</th>
                        <th className="px-4 py-4">Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {transactionLoading ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-14 text-center text-gray-500"
                          >
                            Loading transactions...
                          </td>
                        </tr>
                      ) : filteredTransactions.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-14 text-center text-gray-400"
                          >
                            No transactions found.
                          </td>
                        </tr>
                      ) : (
                        filteredTransactions.map((transaction) => (
                          <tr
                            key={transaction._id}
                            className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                          >
                            <td className="px-4 py-4 font-medium text-gray-700">
                              <span className="block max-w-[180px] truncate">
                                {transaction.transactionId ||
                                  transaction.stripeSessionId ||
                                  "—"}
                              </span>
                            </td>

                            <td className="px-4 py-4 font-medium text-gray-700">
                              {transaction.orderNumber || "—"}
                            </td>

                            <td className="px-4 py-4">
                              <p className="font-semibold text-gray-800">
                                {transaction.customerName || "Unknown Customer"}
                              </p>
                              <p className="text-xs text-gray-400">
                                {transaction.customerEmail || "—"}
                              </p>
                            </td>

                            <td className="px-4 py-4 font-semibold text-gray-800">
                              {formatAmount(
                                transaction.amount,
                                transaction.currency,
                              )}
                            </td>

                            <td className="px-4 py-4 capitalize text-gray-600">
                              {transaction.paymentMethod || "Card"}
                            </td>

                            <td className="px-4 py-4">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClass(
                                  transaction.paymentStatus,
                                )}`}
                              >
                                {transaction.paymentStatus}
                              </span>
                            </td>

                            <td className="px-4 py-4 text-gray-500">
                              {formatDate(transaction.createdAt)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {(activeTab === "customers" ||
              activeTab === "products" ||
              activeTab === "orders") && (
              <AdminList key={activeTab} type={activeTab} />
            )}

            {/* Admin Profile */}
            {activeTab === "profile" && (
              <section className="mx-auto max-w-3xl rounded-xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-7">
                  <h2 className="text-xl font-bold text-gray-900">
                    Admin Profile
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Administrator account information.
                  </p>
                </div>

                <div className="mb-7 flex items-center gap-4">
                  <div className="rounded-full bg-green-100 p-5 text-green-600">
                    <UserCircle size={42} />
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-800">Administrator</h3>
                    <p className="text-sm text-gray-500">GreenBasket Admin</p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Full Name
                    </label>

                    <input
                      disabled
                      placeholder="Admin name"
                      className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Email Address
                    </label>

                    <input
                      disabled
                      type="email"
                      placeholder="Admin email"
                      className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3"
                    />
                  </div>

                  <p className="text-sm text-gray-400">
                    Profile editing will be connected separately.
                  </p>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
