import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Package } from "lucide-react";

const loginSchema = z.object({
  username: z.string().min(1, "Nazwa użytkownika jest wymagana"),
  password: z.string().min(1, "Hasło jest wymagane"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function AuthPage() {
  const { user, loginMutation, isLoading } = useAuth();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  useEffect(() => {
    // Reset form on mount
    form.reset();
  }, [form]);

  if (user) {
    return <Redirect to="/" />;
  }

  const onSubmit = (data: LoginForm) => {
    loginMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Package className="h-12 w-12 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Ładowanie...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex items-center justify-center p-8">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary">
                <Package className="h-7 w-7 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="text-2xl">Magazyn BT Stal</CardTitle>
                <CardDescription>System zarządzania magazynem</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nazwa użytkownika</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="wprowadź nazwę użytkownika"
                          {...field}
                          data-testid="input-username"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hasło</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="wprowadź hasło"
                          {...field}
                          data-testid="input-password"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full"
                  disabled={loginMutation.isPending}
                  data-testid="button-login"
                >
                  {loginMutation.isPending ? "Logowanie..." : "Zaloguj się"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
      <div className="hidden lg:flex items-center justify-center bg-muted p-8">
        <div className="max-w-md text-center space-y-4">
          <h2 className="text-3xl font-semibold">Witaj w systemie Magazyn BT Stal</h2>
          <p className="text-muted-foreground text-lg">
            Profesjonalny system do zarządzania magazynem. Śledź operacje przyjęć i wydań,
            kontroluj stany magazynowe i generuj raporty.
          </p>
          <div className="grid gap-4 pt-8">
            <div className="flex items-start gap-3 text-left">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Zarządzanie produktami</h3>
                <p className="text-sm text-muted-foreground">
                  Dodawaj i edytuj produkty z kodami SKU
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-left">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Operacje magazynowe</h3>
                <p className="text-sm text-muted-foreground">
                  Rejestruj przyjęcia i wydania towarów
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-left">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Eksport danych</h3>
                <p className="text-sm text-muted-foreground">
                  Eksportuj raporty do formatu Excel
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
