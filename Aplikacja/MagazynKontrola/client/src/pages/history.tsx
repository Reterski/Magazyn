import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown, Calendar, Download, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SimpleOperationDialog } from "@/components/simple-operation-dialog";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";
import type { InventoryOperation } from "@shared/schema";

type OperationWithUser = InventoryOperation & { userName?: string };

export default function History() {
  const [searchQuery, setSearchQuery] = useState("");
  const [operationDialogOpen, setOperationDialogOpen] = useState(false);
  const [operationType, setOperationType] = useState<"receipt" | "issue">("receipt");
  const { toast } = useToast();

  const { data: operations, isLoading: operationsLoading } = useQuery<
    OperationWithUser[]
  >({
    queryKey: ["/api/operations"],
  });

  const filteredOperations = operations?.filter(
    (op) =>
      op.productName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      op.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      op.userName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddOperation = (type: "receipt" | "issue") => {
    setOperationType(type);
    setOperationDialogOpen(true);
  };

  const exportToExcel = () => {
    if (!operations || operations.length === 0) {
      toast({
        variant: "destructive",
        title: "Brak danych",
        description: "Nie ma operacji do eksportu.",
      });
      return;
    }

    const dataToExport = operations.map((op) => ({
      "Data": new Date(op.createdAt).toLocaleString("pl-PL"),
      "Typ": op.type === "receipt" ? "Przyjęcie" : "Wydanie",
      "Produkt": op.productName,
      "Ilość": op.quantity,
      "Opis": op.description || "",
      "Użytkownik": op.userName || "",
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Historia operacji");
    
    const fileName = `historia_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);

    toast({
      title: "Sukces!",
      description: `Plik ${fileName} został pobrany.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="text-page-title">
            Historia operacji
          </h1>
          <p className="text-muted-foreground mt-1">
            Kompletna historia wszystkich operacji magazynowych
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={exportToExcel}
            data-testid="button-export"
          >
            <Download className="h-4 w-4 mr-2" />
            Eksport do Excel
          </Button>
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

      <div className="relative">
        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Szukaj w historii..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search"
        />
      </div>

      {operationsLoading ? (
        <div className="space-y-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-md" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-4 w-64" />
                  </div>
                  <Skeleton className="h-8 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredOperations && filteredOperations.length > 0 ? (
        <div className="space-y-4">
          {filteredOperations.map((operation) => (
            <Card
              key={operation.id}
              className="hover-elevate"
              data-testid={`card-operation-${operation.id}`}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-md shrink-0 ${
                      operation.type === "receipt"
                        ? "bg-chart-2/10"
                        : "bg-chart-5/10"
                    }`}
                  >
                    {operation.type === "receipt" ? (
                      <TrendingUp className="h-6 w-6 text-chart-2" />
                    ) : (
                      <TrendingDown className="h-6 w-6 text-chart-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold text-lg">
                        {operation.productName}
                      </h3>
                      <Badge
                        variant={
                          operation.type === "receipt" ? "default" : "secondary"
                        }
                      >
                        {operation.type === "receipt" ? "+" : "-"}
                        {operation.quantity}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      <span>
                        {operation.type === "receipt" ? "Przyjęcie" : "Wydanie"}
                      </span>
                      <span>•</span>
                      <span>{operation.userName}</span>
                      <span>•</span>
                      <span>
                        {new Date(operation.createdAt).toLocaleDateString("pl-PL", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    {operation.description && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        {operation.description}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-4">
              <Calendar className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">
              {searchQuery ? "Brak wyników" : "Brak operacji"}
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              {searchQuery
                ? "Nie znaleziono operacji pasujących do wyszukiwania."
                : "Nie wykonano jeszcze żadnych operacji magazynowych. Historia będzie się wyświetlać tutaj po dodaniu produktów i wykonaniu operacji przyjęć lub wydań."}
            </p>
          </CardContent>
        </Card>
      )}

      <SimpleOperationDialog
        open={operationDialogOpen}
        onOpenChange={setOperationDialogOpen}
        operationType={operationType}
      />
    </div>
  );
}
