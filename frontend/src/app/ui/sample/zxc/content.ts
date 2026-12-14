import { SAMPLE_ZXC_BLOCKS, SAMPLE_ZXC_THEME } from "@/blocks/sample-zxc";

const blocks = SAMPLE_ZXC_BLOCKS as unknown as Record<string, unknown>[];

export const SAMPLE_ZXC_CONTENT = {
  kind: "personal" as const,
  title: "Александр Кулебякин · ZXC",
  theme: SAMPLE_ZXC_THEME,
  seo: { title: "", description: "" },
  pages: [{ path: "", title: "Александр Кулебякин · ZXC", blocks }],
};
