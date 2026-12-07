vi.mock("@calcom/lib/next-seo.config", () => ({
  default: {
    headSeo: {
      siteName: "New Cal",
    },
    defaultNextSeo: {
      title: "New Cal",
      description: "Scheduling infrastructure for everyone.",
    },
  },
  seoConfig: {
    headSeo: {
      siteName: "New Cal",
    },
  },
  buildSeoMeta: vi.fn().mockReturnValue({}),
}));
