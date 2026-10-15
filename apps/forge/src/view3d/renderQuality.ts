/** Motion preference controls motion; actual hardware and software backends control cost. */
export function usesSoftwareGraphics(renderer: string): boolean {
  return /swiftshader|llvmpipe|softpipe|software rasterizer|software renderer/i.test(renderer);
}
