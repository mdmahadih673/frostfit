import { HomeProductShowcase } from "./home-product-showcase";

export function TrendingNow() {
  return (
    <HomeProductShowcase
      eyebrow="Featured edit"
      title="Trending now"
      mode="featured"
      variant="dark"
      emptyMessage="No featured products available right now."
    />
  );
}
