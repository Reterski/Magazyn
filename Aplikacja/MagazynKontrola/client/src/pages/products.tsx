import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search, Pencil, Trash2, TrendingUp, TrendingDown, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductDialog } from "@/components/product-dialog";
import { StockOperationDialog } from "@/components/stock-operation-dialog";
import { DeleteProductDialog } from "@/components/delete-product-dialog";
import type { Product } from "@shared/schema";

export default function Products() {
  const [searchQuery, setSearchQuery] = useState("");
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [stockOperationProduct, setStockOperationProduct] = useState<Product | null>(null);
  const [operationType, setOperationType] = useState<"receipt" | "issue">("receipt");
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const filteredProducts = products?.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStockStatus = (product: Product) => {
    if (product.quantity === 0) return "out";
    if (product.quantity <= product.minQuantity) return "low";
    return "ok";
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setProductDialogOpen(true);
  };

  const handleStockOperation = (product: Product, type: "receipt" | "issue") => {
    setStockOperationProduct(product);
    setOperationType(type);
  };

  const handleCloseProductDialog = () => {
    setProductDialogOpen(false);
    setEditingProduct(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="text-page-title">
            Produkty
          </h1>
          <p className="text-muted-foreground mt-1">
            Zarządzaj produktami w magazynie
          </p>
        </div>
        <Button
          onClick={() => setProductDialogOpen(true)}
          data-testid="button-add-product"
        >
          <Plus className="h-4 w-4 mr-2" />
          Dodaj produkt
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Szukaj po nazwie lub kodzie SKU..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search"
        />
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-8 w-16" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredProducts && filteredProducts.length > 0 ? (
        <div className="space-y-4">
          {filteredProducts.map((product) => {
            const status = getStockStatus(product);
            return (
              <Card
                key={product.id}
                className="hover-elevate"
                data-testid={`card-product-${product.id}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h3
                          className="text-lg font-semibold"
                          data-testid={`text-product-name-${product.id}`}
                        >
                          {product.name}
                        </h3>
                        <Badge
                          variant="outline"
                          className="font-mono text-xs"
                          data-testid={`text-product-sku-${product.id}`}
                        >
                          {product.sku}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">
                            Stan:
                          </span>
                          <span
                            className={`text-2xl font-semibold ${
                              status === "out"
                                ? "text-chart-5"
                                : status === "low"
                                ? "text-chart-3"
                                : "text-chart-2"
                            }`}
                            data-testid={`text-product-quantity-${product.id}`}
                          >
                            {product.quantity}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Min: {product.minQuantity}
                        </div>
                        {status !== "ok" && (
                          <Badge
                            variant="outline"
                            className={
                              status === "out"
                                ? "text-chart-5 border-chart-5"
                                : "text-chart-3 border-chart-3"
                            }
                          >
                            {status === "out" ? "Brak w magazynie" : "Niski stan"}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStockOperation(product, "receipt")}
                        data-testid={`button-receipt-${product.id}`}
                      >
                        <TrendingUp className="h-4 w-4 mr-2" />
                        Przyjęcie
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStockOperation(product, "issue")}
                        disabled={product.quantity === 0}
                        data-testid={`button-issue-${product.id}`}
                      >
                        <TrendingDown className="h-4 w-4 mr-2" />
                        Wydanie
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(product)}
                        data-testid={`button-edit-${product.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteProduct(product)}
                        data-testid={`button-delete-${product.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-4">
              <Package className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">
              {searchQuery ? "Brak wyników" : "Brak produktów"}
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mb-6">
              {searchQuery
                ? "Nie znaleziono produktów pasujących do wyszukiwania. Spróbuj użyć innych słów kluczowych."
                : "Nie dodano jeszcze żadnych produktów do magazynu. Kliknij przycisk poniżej, aby dodać pierwszy produkt."}
            </p>
            {!searchQuery && (
              <Button onClick={() => setProductDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Dodaj pierwszy produkt
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <ProductDialog
        open={productDialogOpen}
        onOpenChange={handleCloseProductDialog}
        product={editingProduct}
      />

      <StockOperationDialog
        open={stockOperationProduct !== null}
        onOpenChange={(open) => !open && setStockOperationProduct(null)}
        product={stockOperationProduct}
        operationType={operationType}
      />

      <DeleteProductDialog
        open={deleteProduct !== null}
        onOpenChange={(open) => !open && setDeleteProduct(null)}
        product={deleteProduct}
      />
    </div>
  );
}
