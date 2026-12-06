/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { SharedModals } from './components/SharedModals';
import { HomeScreen } from './screens/HomeScreen';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { ShopScreen } from './screens/ShopScreen';
import { CategoriesDirectoryScreen } from './screens/CategoriesDirectoryScreen';
import { CategoryPageScreen } from './screens/CategoryPageScreen';
import { ProductDetailScreen, getProductSpecs } from './screens/ProductDetailScreen';
import { FaceScanScreen } from './screens/FaceScanScreen';
import { SkinPassportScreen } from './screens/SkinPassportScreen';
import { CommunityScreen } from './screens/CommunityScreen';
import { ShoppableReelsScreen } from './screens/ShoppableReelsScreen';
import { CheckoutScreen } from './screens/CheckoutScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { BundleBuilderScreen } from './screens/BundleBuilderScreen';
import { BarcodeRecycleScreen } from './screens/BarcodeRecycleScreen';
import { DermConsultScreen } from './screens/DermConsultScreen';
import { LabSafetyScreen } from './screens/LabSafetyScreen';
import { LiveDropsScreen } from './screens/LiveDropsScreen';
import { SkinDiaryScreen } from './screens/SkinDiaryScreen';
import { PolicyScreen } from './screens/PolicyScreen';
import { useSeoHead } from './hooks/useSeoHead';
import { buildSeoMetadata, getCategoryEditorialMeta } from './utils/seo';

function SeoManager() {
  const {
    screen,
    selectedProductId,
    getProductById,
    products,
    catalogProducts,
    collections,
    selectedShopCollectionId,
    activeCategoryMeta,
    activeReelId,
    activePolicy,
    getReviewsForProduct,
  } = useApp();

  const seoMeta = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://lumea.in';
    const activeProduct =
      screen === 'product'
        ? getProductById(selectedProductId) || products[0]
        : undefined;
    const isCollectionScreen = screen === 'category' || screen === 'shop';
    const activeCollection =
      isCollectionScreen && selectedShopCollectionId
        ? collections.find((c) => c.id === selectedShopCollectionId)
        : undefined;
    const colHandle =
      activeCollection?.handle || (screen === 'category' ? activeCategoryMeta?.handle : null);
    const colTitle =
      activeCollection?.title || (screen === 'category' ? activeCategoryMeta?.title : undefined);
    const categoryEditorial =
      screen === 'category'
        ? getCategoryEditorialMeta(colHandle || 'all', colTitle)
        : undefined;

    return buildSeoMetadata({
      origin,
      screen,
      product: activeProduct,
      collectionTitle: colTitle,
      collectionHandle: colHandle,
      catalogItems: catalogProducts,
      reelId: activeReelId,
      policySlug: activePolicy,
      reviews: activeProduct ? getReviewsForProduct(activeProduct.id) : undefined,
      faqs: activeProduct
        ? getProductSpecs(activeProduct).faqs
        : categoryEditorial?.faqs,
    });
  }, [
    screen,
    selectedProductId,
    getProductById,
    products,
    catalogProducts,
    collections,
    selectedShopCollectionId,
    activeCategoryMeta,
    activeReelId,
    activePolicy,
    getReviewsForProduct,
  ]);

  useSeoHead(seoMeta);
  return null;
}

function ActiveScreen() {
  const { screen } = useApp();

  switch (screen) {
    case 'home':
      return <HomeScreen />;
    case 'discover':
      return <DiscoverScreen />;
    case 'shop':
      return <ShopScreen />;
    case 'categories':
      return <CategoriesDirectoryScreen />;
    case 'category':
      return <CategoryPageScreen />;
    case 'product':
      return <ProductDetailScreen />;
    case 'face-scan':
      return <FaceScanScreen />;
    case 'skin-passport':
      return <SkinPassportScreen />;
    case 'community':
      return <CommunityScreen />;
    case 'reels':
      return <ShoppableReelsScreen />;
    case 'checkout':
      return <CheckoutScreen />;
    case 'profile':
      return <ProfileScreen />;
    case 'bundle-builder':
      return <BundleBuilderScreen />;
    case 'barcode-recycle':
      return <BarcodeRecycleScreen />;
    case 'derm-consult':
      return <DermConsultScreen />;
    case 'lab-safety':
      return <LabSafetyScreen />;
    case 'live-drops':
      return <LiveDropsScreen />;
    case 'skin-diary':
      return <SkinDiaryScreen />;
    case 'policy':
      return <PolicyScreen />;
    default:
      return <HomeScreen />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <SeoManager />
      <AppShell>
        <ActiveScreen />
      </AppShell>
      <SharedModals />
    </AppProvider>
  );
}
