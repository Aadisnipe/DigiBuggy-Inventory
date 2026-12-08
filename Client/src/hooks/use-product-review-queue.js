import { useCallback, useState } from "react";

import api from "../services/api";
import { replaceInventoryProduct } from "../lib/inventory-filters";

export function useProductReviewQueue({
  products,
  responseKey,
  setResponse,
  setFilterOptionProducts,
  filtersRef,
}) {
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [reviewProducts, setReviewProducts] = useState([]);

  const showReviews = useCallback((candidates) => {
    setReviewProducts((candidates ?? products).filter((product) => product.needReview === true));
    setIsReviewDialogOpen(true);
  }, [products]);

  const markReviewed = useCallback(async (id) => {
    await api.patch(`/v1/comp/${id}/review`, { needReview: false });
    const product = reviewProducts.find((item) => item._id === id)
      ?? products.find((item) => item._id === id);

    if (!product) return;

    const updatedProduct = { ...product, needReview: false };
    setResponse((current) => {
      const nextProducts = replaceInventoryProduct(
        current[responseKey] ?? [],
        updatedProduct,
        filtersRef.current,
      );
      return { ...current, length: nextProducts.length, [responseKey]: nextProducts };
    });
    setFilterOptionProducts((current) => replaceInventoryProduct(current, updatedProduct));
  }, [filtersRef, products, responseKey, reviewProducts, setFilterOptionProducts, setResponse]);

  const updateReviewProduct = useCallback((updatedProduct) => {
    setReviewProducts((current) => current.map((product) => (
      product._id === updatedProduct._id ? updatedProduct : product
    )));
  }, []);

  const removeReviewedProduct = useCallback((id) => {
    setReviewProducts((current) => current.filter((product) => product._id !== id));
  }, []);

  const reviewCount = products.filter((product) => product.needReview === true).length;

  return {
    isReviewDialogOpen,
    setIsReviewDialogOpen,
    reviewProducts,
    reviewCount,
    showReviews,
    markReviewed,
    updateReviewProduct,
    removeReviewedProduct,
  };
}
