// ============================================
// Sales Screen - Record & View Sales (Full CRUD)
// ============================================

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Search,
  Plus,
  ShoppingCart,
  Eye,
  Phone,
  User,
  Calendar,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { toast } from "@/components/ui/Toast";
import { formatCurrency, formatDate, generateId } from "@/utils/helpers";
import { PAYMENT_TYPES } from "@/constants";

const schema = yup.object({
  bikeId: yup.string().required("Select a bike"),
  customerName: yup.string().required("Customer name is required"),
  customerPhone: yup.string().required("Phone is required"),
  paymentType: yup
    .string()
    .oneOf(["cash", "finance", "installment"])
    .required("Payment type is required"),
  sellingPrice: yup
    .number()
    .positive("Must be positive")
    .required("Price is required"),
});

type SaleFormData = yup.InferType<typeof schema>;

export function SalesScreen() {
  const { sales, bikes, addSale, selectedBranch, currentUser, branches } =
    useStore();
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [viewSale, setViewSale] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SaleFormData>({
    resolver: yupResolver(schema),
  });

  const selectedBikeId = watch("bikeId");

  const branchSales = useMemo(() => {
    let list =
      selectedBranch === "all"
        ? sales
        : sales.filter((s) => s.branch === selectedBranch);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.bikeModel.toLowerCase().includes(q) ||
          s.customerName.toLowerCase().includes(q) ||
          s.customerPhone.includes(q),
      );
    }
    return list.slice().reverse();
  }, [sales, selectedBranch, search]);

  const availableBikes = useMemo(
    () =>
      bikes.filter(
        (b) =>
          b.status === "in_stock" &&
          (selectedBranch === "all" || b.branch === selectedBranch),
      ),
    [bikes, selectedBranch],
  );

  const totalRevenue = branchSales.reduce(
    (s, sale) => s + sale.sellingPrice,
    0,
  );
  const totalProfit = branchSales.reduce((s, sale) => s + sale.profit, 0);

  const openNewSale = () => {
    reset({
      bikeId: "",
      customerName: "",
      customerPhone: "",
      paymentType: "cash",
      sellingPrice: 0,
    });
    setShowModal(true);
  };

  // Auto-fill price when bike is selected
  const onBikeChange = (bikeId: string) => {
    const bike = bikes.find((b) => b.id === bikeId);
    if (bike) {
      setValue("sellingPrice", bike.sellingPrice);
    }
  };

  const onSubmit = async (data: SaleFormData) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    const bike = bikes.find((b) => b.id === data.bikeId);
    if (!bike) {
      toast("Bike not found", "error");
      setSaving(false);
      return;
    }

    addSale({
      id: generateId(),
      bikeId: data.bikeId,
      bikeModel: bike.model,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      paymentType: data.paymentType as "cash" | "finance" | "installment",
      sellingPrice: data.sellingPrice,
      costPrice: bike.costPrice,
      profit: data.sellingPrice - bike.costPrice,
      branch: bike.branch,
      soldBy: currentUser?.id || "",
      date: new Date().toISOString().split("T")[0],
    });

    toast(
      `Sale recorded! Profit: ${formatCurrency(data.sellingPrice - bike.costPrice)}`,
      "success",
    );
    setSaving(false);
    setShowModal(false);
    reset();
  };

  const viewSaleData = sales.find((s) => s.id === viewSale);
  const branchName = (id: string) =>
    branches.find((b) => b.id === id)?.name || id;

  const paymentBadge: Record<string, "success" | "info" | "warning"> = {
    cash: "success",
    finance: "info",
    installment: "warning",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sales</h1>
          <p className="text-sm text-slate-500">
            {branchSales.length} transactions
          </p>
        </div>
        <Button onClick={openNewSale} disabled={availableBikes.length === 0}>
          <Plus size={18} />
          New Sale
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="animate-slide-up stagger-1">
          <p className="text-sm text-slate-500">Total Revenue</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {formatCurrency(totalRevenue)}
          </p>
        </Card>
        <Card className="animate-slide-up stagger-2">
          <p className="text-sm text-slate-500">Total Profit</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {formatCurrency(totalProfit)}
          </p>
        </Card>
        <Card className="animate-slide-up stagger-3">
          <p className="text-sm text-slate-500">Available Bikes</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {availableBikes.length}
          </p>
        </Card>
      </div>

      {/* Search */}
      <Card className="animate-slide-up stagger-4">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search by bike, customer, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </Card>

      {/* Sales Table */}
      {branchSales.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="No sales yet"
          description="Record your first sale by clicking 'New Sale' above."
        />
      ) : (
        <Card className="animate-fade-in stagger-5">
          <CardTitle>Sales Records</CardTitle>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-3 font-medium">Bike</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Payment</th>
                  <th className="pb-3 font-medium text-right">Amount</th>
                  <th className="pb-3 font-medium text-right">Profit</th>
                  <th className="pb-3 font-medium text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {branchSales.map((sale, i) => (
                  <tr
                    key={sale.id}
                    className={`border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50 animate-fade-in stagger-${Math.min(i + 1, 8)}`}
                  >
                    <td className="py-3 font-medium text-slate-900">
                      {sale.bikeModel}
                    </td>
                    <td className="py-3 text-slate-600">{sale.customerName}</td>
                    <td className="py-3 text-slate-500">
                      {formatDate(sale.date)}
                    </td>
                    <td className="py-3">
                      <Badge variant={paymentBadge[sale.paymentType] || "info"}>
                        {sale.paymentType}
                      </Badge>
                    </td>
                    <td className="py-3 text-right text-slate-900">
                      {formatCurrency(sale.sellingPrice)}
                    </td>
                    <td className="py-3 text-right font-medium text-emerald-600">
                      +{formatCurrency(sale.profit)}
                    </td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => setViewSale(sale.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* New Sale Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Record New Sale"
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Select Bike
            </label>
            <select
              {...register("bikeId")}
              onChange={(e) => {
                register("bikeId").onChange(e);
                onBikeChange(e.target.value);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">Select a bike...</option>
              {availableBikes.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.model} - {b.color} ({formatCurrency(b.sellingPrice)})
                </option>
              ))}
            </select>
            {errors.bikeId && (
              <p className="mt-1 text-xs text-red-500">
                {errors.bikeId.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Customer Name"
              placeholder="Full name"
              {...register("customerName")}
              error={errors.customerName?.message}
            />
            <Input
              label="Phone Number"
              placeholder="03XX-XXXXXXX"
              {...register("customerPhone")}
              error={errors.customerPhone?.message}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Payment Type"
              {...register("paymentType")}
              error={errors.paymentType?.message}
              options={PAYMENT_TYPES.map((p) => ({
                value: p.value,
                label: p.label,
              }))}
            />
            <Input
              label="Selling Price (PKR)"
              type="number"
              {...register("sellingPrice")}
              error={errors.sellingPrice?.message}
            />
          </div>

          {selectedBikeId &&
            (() => {
              const bike = bikes.find((b) => b.id === selectedBikeId);
              if (!bike) return null;
              const price = watch("sellingPrice") || 0;
              const profit = price - bike.costPrice;
              return (
                <div
                  className={`rounded-lg p-3 text-sm ${profit >= 0 ? "bg-emerald-50 border border-emerald-200" : "bg-red-50 border border-red-200"} animate-fade-in`}
                >
                  <span className="font-medium">Estimated Profit: </span>
                  <span
                    className={
                      profit >= 0
                        ? "text-emerald-700 font-bold"
                        : "text-red-700 font-bold"
                    }
                  >
                    {formatCurrency(profit)}
                  </span>
                </div>
              );
            })()}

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
              Record Sale
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Sale Modal */}
      <Modal
        isOpen={!!viewSale}
        onClose={() => setViewSale(null)}
        title="Sale Details"
        size="md"
      >
        {viewSaleData && (
          <div className="space-y-4">
            <div className="rounded-xl bg-gradient-to-r from-emerald-50 to-blue-50 p-4 text-center animate-fade-in-scale">
              <ShoppingCart
                size={36}
                className="mx-auto mb-2 text-emerald-500"
              />
              <h3 className="text-lg font-bold text-slate-900">
                {viewSaleData.bikeModel}
              </h3>
              <Badge variant={paymentBadge[viewSaleData.paymentType] || "info"}>
                {viewSaleData.paymentType}
              </Badge>
            </div>
            <div className="space-y-3 text-sm">
              {[
                [<User size={14} />, "Customer", viewSaleData.customerName],
                [<Phone size={14} />, "Phone", viewSaleData.customerPhone],
                [<Calendar size={14} />, "Date", formatDate(viewSaleData.date)],
                [null, "Branch", branchName(viewSaleData.branch)],
                [
                  null,
                  "Selling Price",
                  formatCurrency(viewSaleData.sellingPrice),
                ],
                [null, "Cost Price", formatCurrency(viewSaleData.costPrice)],
              ].map(([icon, label, value], i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between py-2 border-b border-slate-100 last:border-0 animate-fade-in stagger-${Math.min(i + 1, 8)}`}
                >
                  <span className="flex items-center gap-2 text-slate-500">
                    {icon} {label as string}
                  </span>
                  <span className="font-medium text-slate-900">
                    {value as string}
                  </span>
                </div>
              ))}
              <div className="rounded-lg bg-emerald-50 p-3 text-center border border-emerald-200 animate-bounce-in">
                <p className="text-xs text-emerald-600 font-medium">Profit</p>
                <p className="text-xl font-bold text-emerald-700">
                  {formatCurrency(viewSaleData.profit)}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
