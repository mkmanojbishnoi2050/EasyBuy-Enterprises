/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { SharedModals } from './components/SharedModals';
import { HomeScreen } from './screens/HomeScreen';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { ShopScreen } from './screens/ShopScreen';
import { ProductDetailScreen } from './screens/ProductDetailScreen';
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

function ActiveScreen() {
  const { screen } = useApp();

  switch (screen) {
    case 'home':
      return <HomeScreen />;
    case 'discover':
      return <DiscoverScreen />;
    case 'shop':
      return <ShopScreen />;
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
      <AppShell>
        <ActiveScreen />
      </AppShell>
      <SharedModals />
    </AppProvider>
  );
}
