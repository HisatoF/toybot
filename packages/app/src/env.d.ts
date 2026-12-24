/** 組み立てるときの値（vite の .env・--mode）。vite が埋める */
interface ImportMeta {
  readonly env?: Record<string, string | undefined>;
}
