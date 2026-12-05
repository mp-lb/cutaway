import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  LoadingState,
  RetryErrorState,
  SuccessState,
} from "@/components/ui-states/ui-states";
import { fetchGreeting } from "@/lib/api";

type GreetingResult = {
  message: string;
};

type RequestState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: GreetingResult };

type AppProps = {
  loadGreeting?: (name?: string) => Promise<GreetingResult>;
};

export function App({ loadGreeting = fetchGreeting }: AppProps) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<RequestState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    loadGreeting("Cutaway")
      .then((data) => {
        if (active) {
          setState({ status: "success", data });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Could not reach the Cutaway backend.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [attempt, loadGreeting]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((current) => current + 1);
  };

  return (
    <main className="grid min-h-dvh place-items-center bg-background p-6 text-foreground">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Cutaway 🍰</CardTitle>
          <CardDescription>
            Visual full-stack playground — backend connection check.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {state.status === "loading" ? (
            <LoadingState label="Contacting backend" />
          ) : null}
          {state.status === "error" ? (
            <RetryErrorState
              description={state.message}
              onRetry={retry}
              title="Backend connection failed"
            />
          ) : null}
          {state.status === "success" ? (
            <SuccessState
              action={
                <Button onClick={retry} type="button" variant="outline">
                  Check again
                </Button>
              }
              description={state.data.message}
              title="Connected to backend"
            />
          ) : null}
        </CardContent>
      </Card>
    </main>
  );
}
