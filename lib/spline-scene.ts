/**
 * Homepage Spline scene.
 *
 * Set NEXT_PUBLIC_SPLINE_SCENE_URL to a scene exported from Spline, for example
 * https://prod.spline.design/<id>/scene.splinecode
 *
 * Leave it unset and the cover keeps the static dark poster. The scene is
 * loaded only in the browser, and only when a URL is set, the viewport is
 * wide enough, and the visitor has not asked for reduced motion.
 */
export function getSplineSceneUrl() {
  return process.env.NEXT_PUBLIC_SPLINE_SCENE_URL?.trim() ?? "";
}
