// 双击版把素材放在页面内。普通 Vite 构建仍使用缓存友好的站内 URL。
export function media(path) {
  return globalThis.ASKER_MEDIA?.[path] ?? path;
}
