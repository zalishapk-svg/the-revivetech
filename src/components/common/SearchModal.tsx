import React, { useState, useEffect, useMemo, useDeferredValue } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, X, ArrowRight, Tag, BookOpen, Layers } from "lucide-react";
import { useShopify } from "../../context/ShopifyContext";
import { formatMoney } from "../../lib/utils";
import {
  searchProducts,
  searchCollections,
  searchArticles,
  findExactCollectionMatch,
} from "../../lib/search";

export const SearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    products,
    collections,
    articles,
    hasMoreCollections,
    fetchAllCollections,
    isLoadingCatalogIndex,
    ensureFullCatalogLoaded,
    navigateToProduct,
    navigateToCollection,
    navigateToArticle,
    navigateToSearch,
  } = useShopify();
  const [searchTerm, setSearchTerm] = useState("");
  const deferredTerm = useDeferredValue(searchTerm.trim());

  useEffect(() => {
    if (!isSearchOpen) {
      setSearchTerm("");
    } else {
      ensureFullCatalogLoaded();
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isSearchOpen, ensureFullCatalogLoaded]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  const matchingProducts = useMemo(() => {
    if (!isSearchOpen) return [];
    return deferredTerm ? searchProducts(products, deferredTerm) : products.slice(0, 4);
  }, [isSearchOpen, products, deferredTerm]);

  const matchingCollections = useMemo(() => {
    if (!isSearchOpen) return [];
    return deferredTerm ? searchCollections(collections, deferredTerm) : collections.slice(0, 3);
  }, [isSearchOpen, collections, deferredTerm]);

  const exactCollectionMatch = useMemo(() => {
    if (!isSearchOpen || !deferredTerm) return null;
    return findExactCollectionMatch(collections, deferredTerm);
  }, [isSearchOpen, collections, deferredTerm]);

  const matchingArticles = useMemo(() => {
    if (!isSearchOpen) return [];
    return deferredTerm ? searchArticles(articles, deferredTerm) : articles.slice(0, 2);
  }, [isSearchOpen, articles, deferredTerm]);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (!trimmed) return;

    const availableCollections = hasMoreCollections
      ? await fetchAllCollections()
      : collections;

    const matchedCollection = findExactCollectionMatch(availableCollections, trimmed);
    if (matchedCollection) {
      navigateToCollection(matchedCollection.handle);
      setIsSearchOpen(false);
      return;
    }

    navigateToSearch(trimmed);
    setIsSearchOpen(false);
  };

  if (!isSearchOpen) return null;

  const term = deferredTerm;
  const displayedProducts = matchingProducts.slice(0, 40);
  const prioritizeCollections = Boolean(term && matchingCollections.length > 0);

  const collectionsSection = matchingCollections.length > 0 && (
    <div>
      <div className="flex items-center justify-between text-xs font-bold text-emerald-400 uppercase tracking-widest mb-3">
        <span className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" /> Collections ({matchingCollections.length})
        </span>
        {exactCollectionMatch && (
          <span className="text-[10px] text-emerald-300/80 font-mono">
            Press Enter to open {exactCollectionMatch.title}
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {matchingCollections.map((col) => {
          const isExact = exactCollectionMatch?.id === col.id;
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => {
                navigateToCollection(col.handle);
                setIsSearchOpen(false);
              }}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors flex items-center gap-1.5 ${
                isExact
                  ? "bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/70 text-emerald-300 font-semibold"
                  : "bg-emerald-950/40 hover:bg-emerald-900/50 border-emerald-800/40 text-slate-200 hover:text-emerald-300"
              }`}
            >
              <span>{col.title}</span>
              <ArrowRight className="w-3 h-3 text-emerald-500" />
            </button>
          );
        })}
      </div>
    </div>
  );

  const productsSection = (
    <div>
      <div className="flex items-center justify-between text-xs font-bold text-emerald-400 uppercase tracking-widest mb-3">
        <span className="flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5" />
          Products ({matchingProducts.length})
        </span>
        {!term && <span className="text-[10px] text-slate-400 font-mono">Popular Items</span>}
      </div>

      {matchingProducts.length === 0 ? (
        <p className="text-xs text-slate-400 italic py-2">
          {isLoadingCatalogIndex
            ? `Searching full catalog for "${searchTerm}"...`
            : `No products found matching "${searchTerm}"`}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {displayedProducts.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => {
                navigateToProduct(product.handle);
                setIsSearchOpen(false);
              }}
              className="flex items-center gap-3 p-2 rounded-xl bg-emerald-950/30 hover:bg-emerald-900/40 border border-emerald-900/30 hover:border-emerald-500/40 transition-all text-left group"
            >
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#161616] shrink-0">
                {product.featuredImage?.url ? (
                  <img
                    src={product.featuredImage.url}
                    alt={product.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="w-full h-full bg-emerald-950 flex items-center justify-center text-xs">TRT</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-semibold text-white truncate group-hover:text-emerald-300">
                  {product.title}
                </h4>
                <div className="flex items-center gap-2 text-[11px] mt-0.5">
                  <span className="font-mono text-emerald-400 font-bold">
                    {formatMoney(product.priceRange.minVariantPrice.amount)}
                  </span>
                  <span className="text-slate-400">{product.vendor}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsSearchOpen(false)}
          className="fixed inset-0 bg-[#161616]/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          transition={{ duration: 0.15 }}
          className="relative w-full max-w-2xl bg-[#1c1c1c] border border-emerald-800/40 rounded-2xl shadow-2xl overflow-hidden text-slate-100"
        >
          {/* Search Input Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-3 px-4 py-3.5 border-b border-emerald-900/40 bg-emerald-950/40"
          >
            <Search className="w-5 h-5 text-emerald-400 shrink-0" />
            <input
              type="text"
              enterKeyHint="search"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products, collections, or tech articles... (e.g. OLED, Mouse, 8000Hz)"
              className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="text-slate-400 hover:text-white p-1"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <kbd className="hidden sm:inline-block bg-[#161616] border border-emerald-800/60 text-[10px] text-slate-400 px-2 py-0.5 rounded font-mono">
              ESC
            </kbd>
          </form>

          {/* Search Results Area */}
          <div className="max-h-[60vh] overflow-y-auto p-4 space-y-6">
            {prioritizeCollections ? (
              <>
                {collectionsSection}
                {productsSection}
              </>
            ) : (
              <>
                {productsSection}
                {collectionsSection}
              </>
            )}

            {/* Articles Section */}
            {matchingArticles.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-3">
                  <BookOpen className="w-3.5 h-3.5" /> Journal Articles ({matchingArticles.length})
                </div>
                <div className="space-y-2">
                  {matchingArticles.map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => {
                        navigateToArticle(art.handle);
                        setIsSearchOpen(false);
                      }}
                      className="w-full text-left p-2.5 rounded-xl bg-emerald-950/20 hover:bg-emerald-900/40 border border-emerald-900/20 hover:border-emerald-500/30 transition-all flex items-center justify-between group"
                    >
                      <div>
                        <h5 className="text-xs font-semibold text-slate-200 group-hover:text-emerald-300">
                          {art.title}
                        </h5>
                        <p className="text-[11px] text-slate-400 line-clamp-1">{art.excerpt}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-emerald-500/50 group-hover:text-emerald-400 shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Modal Footer */}
          <div className="px-4 py-2.5 bg-[#161616] border-t border-emerald-900/40 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Search Pakistan's Premier Tech Catalog</span>
            <span>Press <kbd className="font-mono text-emerald-400">ENTER</kbd> to search · <kbd className="font-mono text-emerald-400">ESC</kbd> to exit</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
