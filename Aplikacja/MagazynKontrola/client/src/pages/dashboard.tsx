import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Package, AlertTriangle, TrendingUp, TrendingDown, History, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { SimpleOperationDialog } from "@/components/simple-operation-dialog";
import type { Product, InventoryOperation } from "@shared/schema";

export default function Dashboard() {
  const [operationDialogOpen, setOperationDialogOpen] = useState(false);
  const [operationType, setOperationType] = useState<"receipt" | "issue">("receipt");

  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: recentOperations, isLoading: operationsLoading } = useQuery<
    (InventoryOperation & { userName?: string })[]
  >({
    queryKey: ["/api/operations/recent"],
  });

  const handleAddOperation = (type: "receipt" | "issue") => {
    setOperationType(type);
    setOperationDialogOpen(true);
  };

  const totalProducts = products?.length || 0;
  const lowStockProducts =
    products?.filter((p) => p.quantity <= p.minQuantity).length || 0;
  const totalStock = products?.reduce((sum, p) => sum + p.quantity, 0) || 0;

  const recentReceipts =
    recentOperations?.filter((op) => op.type === "receipt").length || 0;
  const recentIssues =
    recentOperations?.filter((op) => op.type === "issue").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="text-page-title">
            Panel główny
          </h1>
          <p className="text-muted-foreground mt-1">
            Przegląd stanu magazynu i ostatnich operacji
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => handleAddOperation("receipt")}
            data-testid="button-add-receipt"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Przyjęcie
          </Button>
          <Button
            variant="outline"
            onClick={() => handleAddOperation("issue")}
            data-testid="button-add-issue"
          >
            <TrendingDown className="h-4 w-4 mr-2" />
            Wydanie
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Wszystkie produkty
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {productsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div
                  className="text-2xl font-semibold"
                  data-testid="text-total-products"
                >
                  {totalProducts}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  produktów w bazie
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Niski stan
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            {productsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="flex items-baseline gap-2">
                  <div
                    className="text-2xl font-semibold"
                    data-testid="text-low-stock-count"
                  >
                    {lowStockProducts}
                  </div>
                  {lowStockProducts > 0 && (
                    <Badge variant="outline" className="text-chart-3 border-chart-3">
                      Uwaga
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  produktów wymaga uzupełnienia
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Całkowity stan
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            {productsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div
                  className="text-2xl font-semibold"
                  data-testid="text-total-stock"
                >
                  {totalStock.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  sztuk łącznie
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Ostatnie operacje
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {operationsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <TrendingUp className="h-4 w-4 text-chart-2" />
                    <span
                      className="text-xl font-semibold"
                      data-testid="text-recent-receipts"
                    >
                      {recentReceipts}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingDown className="h-4 w-4 text-chart-5" />
                    <span
                      className="text-xl font-semibold"
                      data-testid="text-recent-issues"
                    >
                      {recentIssues}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  przyjęcia / wydania
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ostatnie operacje</CardTitle>
        </CardHeader>
        <CardContent>
          {operationsLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-md" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-60" />
                  </div>
                  <Skeleton className="h-6 w-16" />
                </div>
              ))}
            </div>
          ) : recentOperations && recentOperations.length > 0 ? (
            <div className="space-y-4">
              {recentOperations.slice(0, 10).map((operation) => (
                <div
                  key={operation.id}
                  className="flex items-center gap-4 pb-4 border-b last:border-b-0 last:pb-0"
                  data-testid={`operation-${operation.id}`}
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-md ${
                      operation.type === "receipt"
                        ? "bg-chart-2/10"
                        : "bg-chart-5/10"
                    }`}
                  >
                    {operation.type === "receipt" ? (
                      <TrendingUp className="h-5 w-5 text-chart-2" />
                    ) : (
                      <TrendingDown className="h-5 w-5 text-chart-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">
                      {operation.productName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {operation.type === "receipt" ? "Przyjęcie" : "Wydanie"} •{" "}
                      {operation.userName} •{" "}
                      {new Date(operation.createdAt).toLocaleDateString("pl-PL", {
                        day: "numeric",
                        month: "long",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <Badge
                    variant={operation.type === "receipt" ? "default" : "secondary"}
                    className="shrink-0"
                  >
                    {operation.type === "receipt" ? "+" : "-"}
                    {operation.quantity}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                <History className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-1">Brak operacji</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Nie wykonano jeszcze żadnych operacji magazynowych. Dodaj produkty
                i rozpocznij zarządzanie magazynem.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <SimpleOperationDialog
        open={operationDialogOpen}
        onOpenChange={setOperationDialogOpen}
        operationType={operationType}
      />
    </div>
  );
}
