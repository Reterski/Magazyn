import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown } from "lucide-react";

const stockOperationSchema = z.object({
  quantity: z.coerce.number().int().positive("Ilość musi być większa od 0"),
  notes: z.string().optional(),
});

type StockOperationForm = z.infer<typeof stockOperationSchema>;

interface StockOperationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  operationType: "receipt" | "issue";
}

export function StockOperationDialog({
  open,
  onOpenChange,
  product,
  operationType,
}: StockOperationDialogProps) {
  const { toast } = useToast();

  const form = useForm<StockOperationForm>({
    resolver: zodResolver(stockOperationSchema),
    defaultValues: {
      quantity: 1,
      notes: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        quantity: 1,
        notes: "",
      });
    }
  }, [open, form]);

  const mutation = useMutation({
    mutationFn: async (data: StockOperationForm) => {
      return await apiRequest("POST", "/api/operations", {
        productId: product!.id,
        type: operationType,
        quantity: data.quantity,
        notes: data.notes,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/operations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/operations/recent"] });
      toast({
        title: "Sukces!",
        description: `${operationType === "receipt" ? "Przyjęcie" : "Wydanie"} zostało zarejestrowane.`,
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Błąd",
        description: "Nie udało się zarejestrować operacji. Spróbuj ponownie.",
      });
    },
  });

  const onSubmit = (data: StockOperationForm) => {
    mutation.mutate(data);
  };

  if (!product) return null;

  const isReceipt = operationType === "receipt";
  const maxQuantity = isReceipt ? undefined : product.quantity;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="dialog-stock-operation">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isReceipt ? (
              <TrendingUp className="h-5 w-5 text-chart-2" />
            ) : (
              <TrendingDown className="h-5 w-5 text-chart-5" />
            )}
            {isReceipt ? "Przyjęcie towaru" : "Wydanie towaru"}
          </DialogTitle>
          <DialogDescription>
            {isReceipt
              ? "Zarejestruj przyjęcie towaru do magazynu"
              : "Zarejestruj wydanie towaru z magazynu"}
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-md bg-muted p-4 mb-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold">{product.name}</p>
              <p className="text-sm text-muted-foreground font-mono">{product.sku}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Aktualny stan</p>
              <p className="text-2xl font-semibold">{product.quantity}</p>
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ilość</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      max={maxQuantity}
                      {...field}
                      data-testid="input-operation-quantity"
                    />
                  </FormControl>
                  {!isReceipt && maxQuantity !== undefined && (
                    <p className="text-sm text-muted-foreground">
                      Maksymalna ilość: {maxQuantity}
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notatki (opcjonalnie)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Dodaj notatki dotyczące tej operacji..."
                      className="resize-none"
                      rows={3}
                      {...field}
                      data-testid="input-operation-notes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={mutation.isPending}
                data-testid="button-cancel"
              >
                Anuluj
              </Button>
              <Button
                type="submit"
                disabled={mutation.isPending}
                data-testid="button-submit"
              >
                {mutation.isPending ? "Zapisywanie..." : "Zatwierdź"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
