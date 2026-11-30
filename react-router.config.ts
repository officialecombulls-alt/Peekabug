import type { Config } from "@react-router/dev/config";

export default {
  appDirectory: "app",
  // The deploy script uploads dist/client and dist/server.
  buildDirectory: "dist",
  ssr: true,
  subResourceIntegrity: false,
  future: {
    v8_middleware: true,
    unstable_optimizeDeps: true,
  },
} satisfies Config;
