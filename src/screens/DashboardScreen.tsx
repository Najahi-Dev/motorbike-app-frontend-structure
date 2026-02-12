// ============================================
// Dashboard Screen - Overview & Charts with Animations
// ============================================

import { useMemo, useState, useEffect } from "react";
import {
  Bike,
  DollarSign,
  TrendingDown,
  TrendingUp,
  ShoppingCart,
  Package,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useStore } from "@/store/useStore";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardTitle } from "@/components/ui/Card";
import { SkeletonCard } from "@/components/ui/Loader";
import { formatCurrency } from "@/utils/helpers";

const PIE_COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
];

export function DashboardScreen() {
  const { bikes, sales, expenses, selectedBranch, currentUser, stockLimit } =
    useStore();

  const branchBikes = useMemo(
    () =>
      selectedBranch === "all"
        ? bikes
        : bikes.filter((b) => b.branch === selectedBranch),
    [bikes, selectedBranch],
  );
  const branchSales = useMemo(
    () =>
      selectedBranch === "all"
        ? sales
        : sales.filter((s) => s.branch === selectedBranch),
    [sales, selectedBranch],
  );
  const branchExpenses = useMemo(
    () =>
      selectedBranch === "all"
        ? expenses
        : expenses.filter((e) => e.branch === selectedBranch),
    [expenses, selectedBranch],
  );

  const totalBikesInStock = branchBikes.filter(
    (b) => b.status === "in_stock",
  ).length;
  const totalSalesAmount = branchSales.reduce(
    (sum, s) => sum + s.sellingPrice,
    0,
  );
  const totalProfit = branchSales.reduce((sum, s) => sum + s.profit, 0);
  const totalExpensesAmount = branchExpenses.reduce(
    (sum, e) => sum + e.amount,
    0,
  );
  const netProfit = totalProfit - totalExpensesAmount;
  const stockValue = branchBikes
    .filter((b) => b.status === "in_stock")
    .reduce((sum, b) => sum + b.costPrice, 0);
  // Simulate data loading
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    setIsLoading(true);
    const t = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(t);
  }, [selectedBranch]);
  // Sales chart data by month
  const salesChartData = useMemo(() => {
    const months = ["Sep", "Oct", "Nov", "Dec"];
    return months.map((m, i) => {
      const monthStr = `2024-${String(i + 9).padStart(2, "0")}`;
      const monthSales = branchSales.filter((s) => s.date.startsWith(monthStr));
      const monthExpenses = branchExpenses.filter((e) =>
        e.date.startsWith(monthStr),
      );
      return {
        month: m,
        sales: monthSales.reduce((s, sale) => s + sale.sellingPrice, 0),
        expenses: monthExpenses.reduce((s, exp) => s + exp.amount, 0),
        profit: monthSales.reduce((s, sale) => s + sale.profit, 0),
      };
    });
  }, [branchSales, branchExpenses]);

  // Expense breakdown by category
  const expenseByCategory = useMemo(() => {
    const catMap: Record<string, number> = {};
    branchExpenses.forEach((e) => {
      catMap[e.category] = (catMap[e.category] || 0) + e.amount;
    });
    return Object.entries(catMap).map(([name, value]) => ({ name, value }));
  }, [branchExpenses]);

  // Bike status distribution
  const bikeStatusData = useMemo(() => {
    const statusMap: Record<string, number> = {
      "In Stock": 0,
      Sold: 0,
      Transferred: 0,
    };
    branchBikes.forEach((b) => {
      if (b.status === "in_stock") statusMap["In Stock"]++;
      else if (b.status === "sold") statusMap["Sold"]++;
      else statusMap["Transferred"]++;
    });
    return Object.entries(statusMap)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }));
  }, [branchBikes]);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome, {currentUser?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-slate-500">Here's your showroom overview</p>
      </div>

      {/* Stats Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          <div className="animate-slide-up stagger-1">
            <StatCard
              title="Bikes In Stock"
              value={`${totalBikesInStock} / ${stockLimit.totalImported}`}
              icon={Bike}
              color="blue"
              trend={`${branchBikes.length} total imported`}
              trendUp={totalBikesInStock > 0}
            />
          </div>
          <div className="animate-slide-up stagger-2">
            <StatCard
              title="Total Sales"
              value={formatCurrency(totalSalesAmount)}
              icon={ShoppingCart}
              color="green"
              trend={`${branchSales.length} transactions`}
              trendUp
            />
          </div>
          <div className="animate-slide-up stagger-3">
            <StatCard
              title="Total Expenses"
              value={formatCurrency(totalExpensesAmount)}
              icon={TrendingDown}
              color="amber"
            />
          </div>
          <div className="animate-slide-up stagger-4">
            <StatCard
              title="Net Profit"
              value={formatCurrency(netProfit)}
              icon={netProfit >= 0 ? TrendingUp : TrendingDown}
              color={netProfit >= 0 ? "green" : "red"}
              trend={netProfit >= 0 ? "Profitable" : "Loss"}
              trendUp={netProfit >= 0}
            />
          </div>
          <div className="animate-slide-up stagger-5">
            <StatCard
              title="Stock Value"
              value={formatCurrency(stockValue)}
              icon={Package}
              color="purple"
            />
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Sales vs Expenses Bar Chart */}
        <Card className="animate-slide-up stagger-6">
          <CardTitle>Sales vs Expenses (Monthly)</CardTitle>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(value?: number | string) =>
                    formatCurrency(Number(value ?? 0))
                  }
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="sales"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                  name="Sales"
                />
                <Bar
                  dataKey="expenses"
                  fill="#f59e0b"
                  radius={[4, 4, 0, 0]}
                  name="Expenses"
                />
                <Bar
                  dataKey="profit"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                  name="Profit"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Expense Breakdown Pie Chart */}
        <Card className="animate-slide-up stagger-7">
          <CardTitle>Expense Breakdown</CardTitle>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseByCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                  }
                >
                  {expenseByCategory.map((_, index) => (
                    <Cell
                      key={index}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value?: number | string) =>
                    formatCurrency(Number(value ?? 0))
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bike Status & Recent Sales */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Bike Status */}
        <Card className="animate-fade-in stagger-7">
          <CardTitle>Inventory Status</CardTitle>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={bikeStatusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {bikeStatusData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={["#3b82f6", "#10b981", "#f59e0b"][index % 3]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Recent Sales */}
        <Card className="lg:col-span-2 animate-fade-in stagger-8">
          <CardTitle>Recent Sales</CardTitle>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-3 font-medium">Bike</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Payment</th>
                  <th className="pb-3 font-medium text-right">Amount</th>
                  <th className="pb-3 font-medium text-right">Profit</th>
                </tr>
              </thead>
              <tbody>
                {branchSales
                  .slice(-5)
                  .reverse()
                  .map((sale) => (
                    <tr
                      key={sale.id}
                      className="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50"
                    >
                      <td className="py-3 font-medium text-slate-900">
                        {sale.bikeModel}
                      </td>
                      <td className="py-3 text-slate-600">
                        {sale.customerName}
                      </td>
                      <td className="py-3">
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium capitalize text-blue-700">
                          {sale.paymentType}
                        </span>
                      </td>
                      <td className="py-3 text-right text-slate-900">
                        {formatCurrency(sale.sellingPrice)}
                      </td>
                      <td className="py-3 text-right font-medium text-emerald-600">
                        +{formatCurrency(sale.profit)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Quick Stats */}
      <Card className="animate-fade-in stagger-8">
        <CardTitle className="flex items-center gap-2">
          <DollarSign size={20} className="text-blue-600" />
          Financial Summary
        </CardTitle>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-lg bg-blue-50 p-4 text-center">
            <p className="text-xs font-medium text-blue-600">Avg Sale Price</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {branchSales.length > 0
                ? formatCurrency(totalSalesAmount / branchSales.length)
                : "N/A"}
            </p>
          </div>
          <div className="rounded-lg bg-emerald-50 p-4 text-center">
            <p className="text-xs font-medium text-emerald-600">
              Avg Profit/Sale
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {branchSales.length > 0
                ? formatCurrency(totalProfit / branchSales.length)
                : "N/A"}
            </p>
          </div>
          <div className="rounded-lg bg-amber-50 p-4 text-center">
            <p className="text-xs font-medium text-amber-600">Profit Margin</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {totalSalesAmount > 0
                ? `${((totalProfit / totalSalesAmount) * 100).toFixed(1)}%`
                : "N/A"}
            </p>
          </div>
          <div className="rounded-lg bg-purple-50 p-4 text-center">
            <p className="text-xs font-medium text-purple-600">Total Bikes</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {branchBikes.length}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
