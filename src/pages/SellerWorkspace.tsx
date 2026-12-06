import React, { useState } from 'react';
import {
  LayoutDashboard,
  Radio,
  MessageSquare,
  Package,
  CreditCard,
  Truck,
  Sparkles,
  Users,
  Workflow,
  RotateCcw,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { useHaatFlow } from '../context/HaatFlowContext';
import { ASSET_IMAGES } from '../data/seedData';
import { DashboardModule } from '../components/workspace/DashboardModule';
import { LiveStudioModule } from '../components/workspace/LiveStudioModule';
import { InboxModule } from '../components/workspace/InboxModule';
import { InventoryModule } from '../components/workspace/InventoryModule';
import { OrdersPaymentsModule } from '../components/workspace/OrdersPaymentsModule';
import { ShippingCourierModule } from '../components/workspace/ShippingCourierModule';
import { CampaignStudioModule } from '../components/workspace/CampaignStudioModule';
import { ResellersModule } from '../components/workspace/ResellersModule';
import { MemoryWorkflowModule } from '../components/workspace/MemoryWorkflowModule';

export const SellerWorkspace: React.FC<{ isGuidedDemo?: boolean }> = ({ isGuidedDemo = false }) => {
  const { state, t, resetDemo } = useHaatFlow();
  const [activeTab, setActiveTab] = useState<string>(isGuidedDemo ? 'live' : 'dashboard');
  const [campaignSku, setCampaignSku] = useState<string>('JMD-BLUE-01');

  const seller = state.sellers[0];

  const tabs = [
    { id: 'dashboard', label: t('Dashboard', 'ড্যাশবোর্ড'), icon: LayoutDashboard },
    { id: 'live', label: t('FB Live Studio', 'ফেসবুক লাইভ'), icon: Radio },
    { id: 'inbox', label: t('Omnichannel Inbox', 'ইনবক্স'), icon: MessageSquare },
    { id: 'inventory', label: t('Inventory & SKUs', 'ইনভেন্টরি'), icon: Package },
    { id: 'orders', label: t('Orders & bKash', 'অর্ডার ও পেমেন্ট'), icon: CreditCard },
    { id: 'shipping', label: t('Courier & Dispatch', 'কুরিয়ার'), icon: Truck },
    { id: 'campaigns', label: t('AI Post Studio', 'AI ক্যাম্পেইন'), icon: Sparkles },
    { id: 'resellers', label: t('Resellers', 'রিসেলার'), icon: Users },
    { id: 'workflows', label: t('Memory & Workflows', 'মেমোরি ও অটোমেশন'), icon: Workflow },
  ];

  return (
    <Layout>
      {/* Guided Seller Sandbox Banner on /demo-user */}
      {isGuidedDemo && (
        <div className="mb-6 rounded-xl border border-emerald-300 bg-emerald-50/80 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={ASSET_IMAGES.avatarNusrat}
                alt="Nusrat Jahan"
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-full object-cover border border-emerald-700/30"
              />
              <div>
                <h1 className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                  {t(
                    "Guided Seller Sandbox · Nusrat's Jamdani & Heritage Crafts (Dhaka)",
                    'গাইডেড সেলার স্যান্ডবক্স · নুসরাতের জামদানি ও হেরিটেজ ক্রাফটস (ঢাকা)',
                  )}
                </h1>
                <p className="text-xs text-emerald-800 dark:text-emerald-300">
                  {t(
                    'Tour: 1. Click "Simulate FB Live Order Burst" below -> 2. Test Banglish in Inbox -> 3. Verify TrxID & Book Pathao -> 4. Check /audit SHA-256 Chain.',
                    'গাইড: ১. লাইভ অর্ডার বার্স্ট সিমুলেট করুন -> ২. ইনবক্সে বাংলিশ চ্যাট দেখুন -> ৩. কুরিয়ার বুক করুন -> ৪. অডিট লগ দেখুন।',
                  )}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {tabs.slice(0, 5).map((step, i) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveTab(step.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    activeTab === step.id
                      ? 'bg-emerald-800 text-white'
                      : 'bg-white text-emerald-900 border border-emerald-200 dark:bg-slate-900 dark:text-emerald-300 dark:border-slate-700'
                  }`}
                >
                  {i + 1}. {step.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Workspace Sidebar */}
        <aside className="lg:w-60 shrink-0 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <img
                src={ASSET_IMAGES.avatarNusrat}
                alt={seller.owner_name}
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-full object-cover"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{seller.shop_name}</p>
                <p className="text-[11px] text-slate-500 truncate">{seller.city}</p>
              </div>
            </div>

            <nav className="mt-4 flex flex-row flex-wrap gap-1 lg:flex-col">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-emerald-800 text-white'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={resetDemo}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t('Reset Demo Data', 'ডেমো রিসেট')}</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace Content */}
        <div className="min-w-0 flex-1">
          {activeTab === 'dashboard' && <DashboardModule onNavigateTab={setActiveTab} />}
          {activeTab === 'live' && <LiveStudioModule />}
          {activeTab === 'inbox' && <InboxModule />}
          {activeTab === 'inventory' && (
            <InventoryModule
              onGeneratePostForSku={(sku) => {
                setCampaignSku(sku);
                setActiveTab('campaigns');
              }}
            />
          )}
          {activeTab === 'orders' && <OrdersPaymentsModule />}
          {activeTab === 'shipping' && <ShippingCourierModule />}
          {activeTab === 'campaigns' && <CampaignStudioModule initialSku={campaignSku} />}
          {activeTab === 'resellers' && <ResellersModule />}
          {activeTab === 'workflows' && <MemoryWorkflowModule />}
        </div>
      </div>
    </Layout>
  );
};
