import type { Metadata } from 'next';
import { JsonLd } from '@/components/en/JsonLd';
import { graph } from '@/lib/enJsonLd';
import { jaOrganizationJsonLd, webSiteJsonLd } from '@/lib/jaJsonLd';
import { jaMetadata } from '@/lib/jaMetadata';
import HeroHeader from '@/components/HeroHeader';
import ProfileSection from '@/components/ProfileSection';
import { WhatWeCanMake } from '@/components/WhatWeCanMake';
import { FeaturedItemsSection } from '@/components/FeaturedItemsSection';
import { FeaturedWorksSection } from '@/components/FeaturedWorksSection';
import { ConsultExamplesSection } from '@/components/ConsultExamplesSection';
import { PricingSection } from '@/components/PricingSection';
import Process from '@/components/Process';
import TestimonialSection from '@/components/TestimonialSection';
import FAQ from '@/components/FAQ';
import NoteSection from '@/components/NoteSection';
import Footer from '@/components/Footer';

export const metadata: Metadata = jaMetadata({
  title: '馬主デザイン | UMANUSI Design - 馬主・厩舎向けオリジナルグッズ制作',
  absoluteTitle: true,
  description:
    '馬主・牧場・厩舎の皆さまへ。愛馬との一勝を、一生の誇りに。記念品・ロゴ・名刺など、競馬にまつわるオリジナルデザイン制作はUMANUSI Designへ。',
  path: '/',
});

export default function Home() {
  return (
    <>
      <JsonLd data={graph(jaOrganizationJsonLd(), webSiteJsonLd())} />
      <HeroHeader />
      <main className="w-full p-0 m-0">
        <ProfileSection />
        <WhatWeCanMake />
        <FeaturedItemsSection />
        <FeaturedWorksSection />
        <ConsultExamplesSection />
        <PricingSection />
        <Process />
        <TestimonialSection />
        <FAQ />
        <NoteSection />
      </main>
      <Footer />
    </>
  );
}
