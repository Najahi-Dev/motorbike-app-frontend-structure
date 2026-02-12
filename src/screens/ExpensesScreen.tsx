// ============================================
// Expenses Screen - Track & Manage Expenses
// ============================================

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Search,
  Plus,
  Trash2,
  Receipt,
  Filter,
  Calendar,
  TrendingDown,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";

import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { toast } from "@/components/ui/Toast";
import { formatCurrency, formatDate, generateId } from "@/utils/helpers";
import { EXPENSE_CATEGORIES } from "@/constants";

const schema = yup.object({
  category: yup.string().required("Category is required"),
  amount: yup
    .number()
    .positive("Must be positive")
    .required("Amount is required"),
  description: yup.string().required("Description is required"),
  date: yup.string().required("Date is required"),
});

type ExpenseFormData = yup.InferType<typeof schema>;

const categoryColors: Record<string, string> = {
  Rent: "bg-blue-100 text-blue-700",
  Utilities: "bg-amber-100 text-amber-700",
  Salaries: "bg-purple-100 text-purple-700",
  Marketing: "bg-pink-100 text-pink-700",
  Maintenance: "bg-orange-100 text-orange-700",
  Insurance: "bg-teal-100 text-teal-700",
  Transportation: "bg-indigo-100 text-indigo-700",
  "Office Supplies": "bg-cyan-100 text-cyan-700",
  Miscellaneous: "bg-slate-100 text-slate-700",
};

export function ExpensesScreen() {
  const { expenses, addExpense, deleteExpense, selectedBranch, currentUser } =
    useStore();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExpenseFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
    },
  });

  const filteredExpenses = useMemo(() => {
    let list =
      selectedBranch === "all"
        ? expenses
        : expenses.filter((e) => e.branch === selectedBranch);
    if (categoryFilter !== "all") {
      list = list.filter((e) => e.category === categoryFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q),
      );
    }
    return list.slice().reverse();
  }, [expenses, selectedBranch, categoryFilter, search]);

  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  // Category breakdown for mini chart
  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    filteredExpenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });
    return Object.entries(map)
      .sort(([, a], [, b]) => b - a)
      .map(([cat, amount]) => ({
        category: cat,
        amount,
        percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
      }));
  }, [filteredExpenses, totalExpenses]);

  const onSubmit = async (data: ExpenseFormData) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    addExpense({
      id: generateId(),
      category: data.category,
      amount: data.amount,
      description: data.description,
      date: data.date,
      branch: selectedBranch === "all" ? "branch-1" : selectedBranch,
      addedBy: currentUser?.id || "",
    });
    toast("Expense recorded successfully", "success");
    setSaving(false);
    setShowModal(false);
    reset({ date: new Date().toISOString().split("T")[0] });
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await new Promise((r) => setTimeout(r, 400));
    deleteExpense(deleteId);
    toast("Expense deleted", "warning");
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Expenses</h1>
          <p className="text-sm text-slate-500">
            {filteredExpenses.length} records
          </p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus size={18} />
          Add Expense
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="animate-slide-up stagger-1">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3">
              <TrendingDown size={24} className="text-red-500" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Expenses</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatCurrency(totalExpenses)}
              </p>
            </div>
          </div>
        </Card>

        {/* Category Breakdown */}
        <Card className="lg:col-span-2 animate-slide-up stagger-2">
          <CardTitle className="text-sm">Category Breakdown</CardTitle>
          <div className="mt-3 space-y-2">
            {categoryBreakdown.slice(0, 4).map((item, i) => (
              <div
                key={item.category}
                className={`animate-fade-in stagger-${i + 1}`}
              >
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-slate-600">{item.category}</span>
                  <span className="font-medium text-slate-900">
                    {formatCurrency(item.amount)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 progress-bar"
                    style={
                      {
                        "--progress-width": `${item.percentage}%`,
                      } as React.CSSProperties
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="animate-slide-up stagger-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search expenses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">All Categories</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Expenses List */}
      {filteredExpenses.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No expenses found"
          description="Add your first expense to start tracking."
        />
      ) : (
        <div className="space-y-3">
          {filteredExpenses.map((expense, i) => (
            <Card
              key={expense.id}
              hoverable
              className={`animate-slide-up stagger-${Math.min(i + 1, 8)}`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${categoryColors[expense.category] || "bg-slate-100 text-slate-700"}`}
                >
                  {expense.category}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {expense.description}
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <Calendar size={12} /> {formatDate(expense.date)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-red-600">
                    -{formatCurrency(expense.amount)}
                  </p>
                </div>
                <button
                  onClick={() => setDeleteId(expense.id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Expense Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add Expense"
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select
            label="Category"
            {...register("category")}
            error={errors.category?.message}
            options={EXPENSE_CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <Input
            label="Amount (PKR)"
            type="number"
            placeholder="0"
            {...register("amount")}
            error={errors.amount?.message}
          />
          <Textarea
            label="Description"
            placeholder="What was this expense for?"
            {...register("description")}
            error={errors.description?.message}
          />
          <Input
            label="Date"
            type="date"
            {...register("date")}
            error={errors.date?.message}
          />
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setShowModal(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={saving}>
              Add Expense
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Expense"
        message="Are you sure you want to delete this expense record?"
      />
    </div>
  );
}
