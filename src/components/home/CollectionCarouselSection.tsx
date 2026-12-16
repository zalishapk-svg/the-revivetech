import React, { useEffect, useMemo, useState } from "react";
import { useShopify } from "../../context/ShopifyContext";
import { getCollectionByHandleFromShopify } from "../../lib/shopify";
import { Collection } from "../../types";
import { ProductCarousel } from "../common/ProductCarousel";

interface CollectionCarouselSectionProps {
  handle: string;
  title?: string;
  subtitle?: string;
  viewAllText?: string;
  initialLimit?: number;
}

const homepageCollectionCache = new Map<string, Collection>();
const inFlightCollectionRequests = new Map<string, Promise<Collection | null>>();

function fetchHomepageCollectionCached(handle: string): Promise<Collection | null> {
  const key = handle.toLowerCase();
  const cached = homepageCollectionCache.get(key);
  if (cached) {
    return Promise.resolve(cached);
  }

  const inFlight = inFlightCollectionRequests.get(key);
  if (inFlight) {
    return inFlight;
  }

  const req = getCollectionByHandleFromShopify(handle, { first: 12 })
    .then((res) => {
      if (res?.collection && res.collection.products && res.collection.products.length > 0) {
        homepageCollectionCache.set(key, res.collection);
        return res.collection;
      }
      return res?.collection || null;
    })
    .catch((err) => {
      console.warn(`Error loading collection "${handle}":`, err);
      return null;
    })
    .finally(() => {
      inFlightCollectionRequests.delete(key);
    });

  inFlightCollectionRequests.set(key, req);
  return req;
}

export const CollectionCarouselSection: React.FC<CollectionCarouselSectionProps> = ({
  handle,
  title,
  subtitle,
  viewAllText,
  initialLimit = 5,
}) => {
  const { collections, isLoadingData, navigateToCollection } = useShopify();
  const cacheKey = handle.toLowerCase();

  const contextCollection = useMemo(
    () => collections.find((c) => c.handle.toLowerCase() === cacheKey) || null,
    [collections, cacheKey]
  );

  const [fetchedCollection, setFetchedCollection] = useState<Collection | null>(
    () => homepageCollectionCache.get(cacheKey) || null
  );
  const [isFetchingSection, setIsFetchingSection] = useState<boolean>(
    () => !homepageCollectionCache.has(cacheKey)
  );

  useEffect(() => {
    let isMounted = true;
    const cached = homepageCollectionCache.get(cacheKey);
    if (cached) {
      setFetchedCollection(cached);
      setIsFetchingSection(false);
      return;
    }

    setIsFetchingSection(true);
    fetchHomepageCollectionCached(handle).then((col) => {
      if (!isMounted) return;
      if (col) {
        setFetchedCollection(col);
      }
      setIsFetchingSection(false);
    });

    return () => {
      isMounted = false;
    };
  }, [handle, cacheKey]);

  const activeCollection =
    fetchedCollection && fetchedCollection.products && fetchedCollection.products.length > 0
      ? fetchedCollection
      : contextCollection;

  const sectionProducts = activeCollection?.products || [];
  const stillLoading = sectionProducts.length === 0 && (isFetchingSection || isLoadingData);

  if (stillLoading) {
    return (
      <ProductCarousel
        title={title || "Loading Collection..."}
        subtitle={subtitle}
        badgeText="SHOPIFY"
        products={[]}
        isLoading={true}
        initialLimit={initialLimit}
      />
    );
  }

  if (sectionProducts.length === 0) {
    return null;
  }

  const resolvedTitle = title || activeCollection?.title || handle;
  const productCount = activeCollection?.productsCount || sectionProducts.length;

  return (
    <ProductCarousel
      title={resolvedTitle}
      subtitle={subtitle}
      badgeText={`${productCount} ITEMS`}
      products={sectionProducts}
      onViewAll={() => navigateToCollection(handle)}
      viewAllText={viewAllText || `Explore ${resolvedTitle}`}
      initialLimit={initialLimit}
    />
  );
};
