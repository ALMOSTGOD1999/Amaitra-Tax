import { createFileRoute } from "@tanstack/react-router";
import { TaxOfficeApp } from "@/components/tax-office-app";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Arindam Maitra Tax Consultency | Tax Office" },
      {
        name: "description",
        content: "Manage tax clients, filing progress, and office records in the Arindam Maitra Tax Consultency workspace.",
      },
      { property: "og:title", content: "Arindam Maitra Tax Consultency | Tax Office" },
      {
        property: "og:description",
        content: "Manage tax clients, filing progress, and office records in the Arindam Maitra Tax Consultency workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TaxOfficeApp,
});
