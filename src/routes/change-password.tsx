import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/change-password")({
  beforeLoad: ({ search }) => {
    const params = search as Record<string, unknown>;
    const email =
      typeof params.email === "string"
        ? params.email
        : typeof params.Email === "string"
          ? params.Email
          : undefined;
    const token =
      typeof params.token === "string"
        ? params.token
        : typeof params.Token === "string"
          ? params.Token
          : typeof params.code === "string"
            ? params.code
            : undefined;

    if (email && token) {
      throw redirect({
        to: "/reset-password",
        search: { email, token },
        replace: true,
      });
    }

    throw redirect({ to: "/forget-password", replace: true });
  },
  component: () => null,
});
