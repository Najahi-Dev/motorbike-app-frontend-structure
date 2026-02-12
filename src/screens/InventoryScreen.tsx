// ============================================
// Inventory Screen - Bike Management (Full CRUD)
// ============================================

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Search,
  Plus,
  Trash2,
  Edit3,
  Bike,
  Filter,
  Eye,
  Package,
  AlertTriangle,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { toast } from "@/components/ui/Toast";
import { formatCurrency, formatDate, generateId } from "@/utils/helpers";
import { BIKE_COLORS, BIKE_STATUS_LABELS } from "@/constants";
import type { BikeStatus } from "@/types";

const schema = yup.object({
  model: yup.string().required("Model is required"),
  engineNumber: yup.string().required("Engine number is required"),
  chassisNumber: yup.string().required("Chassis number is required"),
  color: yup.string().required("Color is required"),
  costPrice: yup
    .number()
    .positive("Must be positive")
    .required("Cost price is required"),
  sellingPrice: yup
    .number()
    .positive("Must be positive")
    .required("Selling price is required"),
  stockLimit: yup
    .number()
    .min(0, "Must be at least 0")
    .required("Stock limit is required"),
  imageUrl: yup.string().url("Must be a valid URL").notRequired().default(""),
});

type BikeFormData = yup.InferType<typeof schema>;

const statusVariant: Record<string, "success" | "warning" | "info" | "danger"> =
  {
    in_stock: "success",
    sold: "info",
    transferred: "warning",
  };

export function InventoryScreen() {
  const {
    bikes,
    addBike,
    updateBike,
    deleteBike,
    selectedBranch,
    branches,
    stockLimit,
    setStockLimit,
  } = useStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewBike, setViewBike] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [newStockLimit, setNewStockLimit] = useState(
    String(stockLimit.totalImported),
  );
  const [imgError, setImgError] = useState<Record<string, boolean>>({});

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<BikeFormData>({
    resolver: yupResolver(schema),
  });

  const filteredBikes = useMemo(() => {
    let list =
      selectedBranch === "all"
        ? bikes
        : bikes.filter((b) => b.branch === selectedBranch);
    if (statusFilter !== "all") {
      list = list.filter((b) => b.status === statusFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (b) =>
          b.model.toLowerCase().includes(q) ||
          b.engineNumber.toLowerCase().includes(q) ||
          b.chassisNumber.toLowerCase().includes(q) ||
          b.color.toLowerCase().includes(q),
      );
    }
    return list;
  }, [bikes, selectedBranch, statusFilter, search]);

  const openAdd = () => {
    setEditingId(null);
    reset({
      model: "",
      engineNumber: "",
      chassisNumber: "",
      color: "",
      costPrice: 0,
      sellingPrice: 0,
      stockLimit: 0,
      imageUrl: "",
    });
    setShowModal(true);
  };

  const openEdit = (id: string) => {
    const bike = bikes.find((b) => b.id === id);
    if (!bike) return;
    setEditingId(id);
    setValue("model", bike.model);
    setValue("engineNumber", bike.engineNumber);
    setValue("chassisNumber", bike.chassisNumber);
    setValue("color", bike.color);
    setValue("costPrice", bike.costPrice);
    setValue("sellingPrice", bike.sellingPrice);
    setValue("stockLimit", bike.stockLimit);
    setValue("imageUrl", bike.imageUrl || "");
    setShowModal(true);
  };

  const onSubmit = async (data: BikeFormData) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    if (editingId) {
      const existing = bikes.find((b) => b.id === editingId)!;
      updateBike({
        ...existing,
        ...data,
        imageUrl: data.imageUrl || undefined,
      });
      toast("Bike updated successfully", "success");
    } else {
      addBike({
        id: generateId(),
        ...data,
        imageUrl: data.imageUrl || undefined,
        status: "in_stock" as BikeStatus,
        branch: selectedBranch === "all" ? "branch-1" : selectedBranch,
        addedAt: new Date().toISOString().split("T")[0],
      });
      toast("Bike added to inventory", "success");
    }
    setSaving(false);
    setShowModal(false);
    reset();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await new Promise((r) => setTimeout(r, 400));
    deleteBike(deleteId);
    toast("Bike removed from inventory", "warning");
    setDeleteId(null);
  };

  const viewBikeData = bikes.find((b) => b.id === viewBike);
  const branchName = (id: string) =>
    branches.find((b) => b.id === id)?.name || id;

  const totalInStock = bikes.filter((b) => b.status === "in_stock").length;
  const stockPercentage =
    stockLimit.totalImported > 0
      ? (totalInStock / stockLimit.totalImported) * 100
      : 0;
  const isLowStock = stockPercentage < 30;
  const isOverStock = totalInStock > stockLimit.totalImported;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inventory</h1>
          <p className="text-sm text-slate-500">
            {filteredBikes.length} bikes found
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setNewStockLimit(String(stockLimit.totalImported));
              setShowStockModal(true);
            }}
          >
            <Package size={18} />
            Set Stock Limit
          </Button>
          <Button onClick={openAdd}>
            <Plus size={18} />
            Add Bike
          </Button>
        </div>
      </div>

      {/* Stock Limit Indicator */}
      <Card className="animate-slide-up stagger-1">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Package
              size={18}
              className={
                isLowStock
                  ? "text-amber-500"
                  : isOverStock
                    ? "text-red-500"
                    : "text-blue-600"
              }
            />
            <span className="text-sm font-semibold text-slate-700">
              Stock Status
            </span>
          </div>
          <div className="flex items-center gap-2">
            {isLowStock && (
              <span className="flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                <AlertTriangle size={12} /> Low Stock
              </span>
            )}
            {isOverStock && (
              <span className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">
                <AlertTriangle size={12} /> Over Limit
              </span>
            )}
            <span
              className={`text-sm font-bold ${
                isLowStock
                  ? "text-amber-600"
                  : isOverStock
                    ? "text-red-600"
                    : "text-blue-600"
              }`}
            >
              {totalInStock} / {stockLimit.totalImported}
            </span>
          </div>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${
              isLowStock
                ? "bg-amber-500"
                : isOverStock
                  ? "bg-red-500"
                  : "bg-blue-500"
            }`}
            style={{ width: `${Math.min(stockPercentage, 100)}%` }}
          />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-[10px] text-slate-400">Available Stock</span>
          <span className="text-[10px] text-slate-400">
            {stockPercentage.toFixed(0)}% filled
          </span>
        </div>
      </Card>

      {/* Filters */}
      <Card className="animate-slide-up stagger-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search by model, engine, chassis..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">All Status</option>
              <option value="in_stock">In Stock</option>
              <option value="sold">Sold</option>
              <option value="transferred">Transferred</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Bikes Grid */}
      {filteredBikes.length === 0 ? (
        <EmptyState
          icon={Bike}
          title="No bikes found"
          description="Try adjusting your search or add a new bike to inventory."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredBikes.map((bike, i) => (
            <Card
              key={bike.id}
              hoverable
              className={`animate-slide-up stagger-${Math.min(i + 1, 8)}`}
            >
              {/* Bike Image */}
              <div className="relative -mx-4 -mt-4 mb-3 h-40 overflow-hidden rounded-t-xl bg-slate-100">
                {bike.imageUrl && !imgError[bike.id] ? (
                  <img
                    src={bike.imageUrl}
                    alt={bike.model}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
                    onError={() =>
                      setImgError((prev) => ({ ...prev, [bike.id]: true }))
                    }
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                    <Bike size={48} className="text-slate-300" />
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <Badge variant={statusVariant[bike.status]}>
                    {BIKE_STATUS_LABELS[bike.status]}
                  </Badge>
                </div>
              </div>

              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-slate-900">{bike.model}</h3>
                  <p className="text-xs text-slate-500">
                    {branchName(bike.branch)}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Color</span>
                  <span className="font-medium text-slate-900">
                    {bike.color}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Cost Price</span>
                  <span className="font-medium text-slate-900">
                    {formatCurrency(bike.costPrice)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Selling Price</span>
                  <span className="font-medium text-emerald-600">
                    {formatCurrency(bike.sellingPrice)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Added</span>
                  <span className="text-slate-500">
                    {formatDate(bike.addedAt)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewBike(bike.id)}
                >
                  <Eye size={14} /> View
                </Button>
                {bike.status === "in_stock" && (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(bike.id)}
                    >
                      <Edit3 size={14} /> Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteId(bike.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 size={14} /> Delete
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? "Edit Bike" : "Add New Bike"}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Model Name"
            placeholder="e.g. Honda CB 150R"
            {...register("model")}
            error={errors.model?.message}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Engine Number"
              placeholder="ENG-XXXX"
              {...register("engineNumber")}
              error={errors.engineNumber?.message}
            />
            <Input
              label="Chassis Number"
              placeholder="CHS-XXXX"
              {...register("chassisNumber")}
              error={errors.chassisNumber?.message}
            />
          </div>
          <Select
            label="Color"
            {...register("color")}
            error={errors.color?.message}
            options={BIKE_COLORS.map((c) => ({ value: c, label: c }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Cost Price (PKR)"
              type="number"
              {...register("costPrice")}
              error={errors.costPrice?.message}
            />
            <Input
              label="Selling Price (PKR)"
              type="number"
              {...register("sellingPrice")}
              error={errors.sellingPrice?.message}
            />
          </div>
          <Input
            label="Stock Limit"
            type="number"
            placeholder="e.g. 5"
            {...register("stockLimit")}
            error={errors.stockLimit?.message}
          />
          <Input
            label="Image URL (optional)"
            placeholder="https://example.com/bike-image.jpg"
            {...register("imageUrl")}
            error={errors.imageUrl?.message}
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
              {editingId ? "Update Bike" : "Add Bike"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={!!viewBike}
        onClose={() => setViewBike(null)}
        title="Bike Details"
        size="md"
      >
        {viewBikeData && (
          <div className="space-y-4">
            {/* Bike Image in View Modal */}
            <div className="rounded-xl overflow-hidden bg-gradient-to-r from-blue-50 to-indigo-50 animate-fade-in-scale">
              {viewBikeData.imageUrl && !imgError[viewBikeData.id] ? (
                <img
                  src={viewBikeData.imageUrl}
                  alt={viewBikeData.model}
                  className="w-full h-48 object-cover"
                  onError={() =>
                    setImgError((prev) => ({
                      ...prev,
                      [viewBikeData.id]: true,
                    }))
                  }
                />
              ) : (
                <div className="flex h-48 w-full items-center justify-center">
                  <Bike size={56} className="text-blue-300" />
                </div>
              )}
              <div className="p-4 text-center">
                <h3 className="text-lg font-bold text-slate-900">
                  {viewBikeData.model}
                </h3>
                <Badge variant={statusVariant[viewBikeData.status]}>
                  {BIKE_STATUS_LABELS[viewBikeData.status]}
                </Badge>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              {[
                ["Engine Number", viewBikeData.engineNumber],
                ["Chassis Number", viewBikeData.chassisNumber],
                ["Color", viewBikeData.color],
                ["Branch", branchName(viewBikeData.branch)],
                ["Cost Price", formatCurrency(viewBikeData.costPrice)],
                ["Selling Price", formatCurrency(viewBikeData.sellingPrice)],
                ["Stock Limit", viewBikeData.stockLimit.toString()],
                ["Added", formatDate(viewBikeData.addedAt)],
                ...(viewBikeData.soldAt
                  ? [["Sold On", formatDate(viewBikeData.soldAt)]]
                  : []),
              ].map(([label, value], i) => (
                <div
                  key={i}
                  className={`flex justify-between py-2 border-b border-slate-100 last:border-0 animate-fade-in stagger-${Math.min(i + 1, 8)}`}
                >
                  <span className="text-slate-500">{label}</span>
                  <span className="font-medium text-slate-900">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Bike"
        message="Are you sure you want to remove this bike from inventory? This action cannot be undone."
      />

      {/* Stock Limit Modal */}
      <Modal
        isOpen={showStockModal}
        onClose={() => setShowStockModal(false)}
        title="Set Stock Limit"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            Set the total imported stock count. This helps track available stock
            against total imports.
          </p>
          <div className="rounded-lg bg-blue-50 p-3 text-center">
            <p className="text-xs text-blue-600 font-medium">Current Stock</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {totalInStock}{" "}
              <span className="text-sm font-normal text-slate-500">
                in stock
              </span>
            </p>
          </div>
          <Input
            label="Total Imported Stock"
            type="number"
            value={newStockLimit}
            onChange={(e) => setNewStockLimit(e.target.value)}
            placeholder="Enter total stock limit"
          />
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => setShowStockModal(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                const val = parseInt(newStockLimit, 10);
                if (val > 0) {
                  setStockLimit(val);
                  toast("Stock limit updated successfully", "success");
                  setShowStockModal(false);
                } else {
                  toast("Please enter a valid number", "error");
                }
              }}
            >
              Save Limit
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
