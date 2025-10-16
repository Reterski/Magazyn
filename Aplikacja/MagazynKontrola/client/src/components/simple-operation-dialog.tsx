import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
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

const operationSchema = z.object({
  productName: z.string().min(1, "Nazwa produktu jest wymagana"),
  quantity: z.coerce.number().int().positive("Ilość musi być większa od 0"),
  description: z.string().optional(),
});

type OperationForm = z.infer<typeof operationSchema>;

interface SimpleOperationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  operationType: "receipt" | "issue";
}

export function SimpleOperationDialog({
  open,
  onOpenChange,
  operationType,
}: SimpleOperationDialogProps) {
  const { toast } = useToast();

  const form = useForm<OperationForm>({
    resolver: zodResolver(operationSchema),
    defaultValues: {
      productName: "",
      quantity: 1,
      description: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        productName: "",
        quantity: 1,
        description: "",
      });
    }
  }, [open, form]);

  const mutation = useMutation({
    mutationFn: async (data: OperationForm) => {
      return await apiRequest("POST", "/api/operations", {
        productName: data.productName,
        type: operationType,
        quantity: data.quantity,
        description: data.description,
      });
    },
    onSuccess: () => {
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

  const onSubmit = (data: OperationForm) => {
    mutation.mutate(data);
  };

  const isReceipt = operationType === "receipt";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="dialog-simple-operation">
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

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="productName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nazwa produktu</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="np. Rura stalowa 50mm"
                      {...field}
                      data-testid="input-product-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
                      {...field}
                      data-testid="input-quantity"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Opis</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Dodaj opis operacji..."
                      className="resize-none"
                      rows={3}
                      {...field}
                      data-testid="input-description"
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
