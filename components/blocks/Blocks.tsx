'use client';
import dynamic from 'next/dynamic';
import React from 'react';

const OfficeMap = dynamic(() =>
  import('@/component/blocks-v2/map/map').then((mod) => mod.OfficeMap),
);

import type {
  PageBlocks,
  PostConnection,
} from '../../tina/__generated__/types';
import FeatureCard from '../blocks-v2/featureCard/featureCard';
import HeroV2 from '../blocks-v2/hero/hero';
import MarkdownFeature from '../blocks-v2/markdownFeature/markdownFeature';
import { WrappedCards } from '../blocks-v2/wrapped/WrappedCards';
import { WrappedHero } from '../blocks-v2/wrapped/WrappedHero';
import { WrappedStat } from '../blocks-v2/wrapped/WrappedStat';
import { WrappedThanks } from '../blocks-v2/wrapped/WrappedThanks';
import {
  BlockWrapper,
  ContentBlock,
  FaqBlock,
  FeatureGridBlock,
  FeaturesBlock,
  FlyingBlock,
  FooterLinkContentBlock,
  HeroBlock,
  LogoGridBlock,
  PricingBlock,
  QuoteBlock,
  StoryBlock,
} from './';
import CallToAction from './CallToAction/call-to-action';
import { ColumnsBlock } from './Columns/Columns';
import { VerticalCardsBlock } from './Events/Events';
import { HighlightsSection } from './HighlightsSection/HighlightsSection';
import { ImageBandBlock } from './ImageBand/ImageBand';
import { MediaComponent } from './Media/MediaComponent';
import { PartnerGridBlock } from './PartnerGrid/PartnerGrid';
import { ProfessionalServices } from './ProfessionalServices/ProfessionalServices';
import { RecentPostsBlock } from './RecentPosts/RecentPosts';
import RecipeBlock from './Recipe';
import { RoadmapGridBlock } from './RoadMap/RoadmapGrid';
import { ShowcaseItemsBlock } from './Showcase/Showcase';
import { SpacerComponent } from './Spacer/Spacer';
import { StatsBlock } from './Stats/Stats';
import TableBox from './Table/table';
import TestimonialsBlock from './Testimonial/Testimonials';
import { TextAndMediaColumnsComponent } from './TextAndMediaColumn/TextAndMediaColumns';
import { TinaBanner } from './TinaBanner/TinaBanner';
import TripleBox from './TripleBox/TripleBox';
import { VersionsBlock } from './Versions/Versions';
import VideoDisplay from './VideoEmbed/videoEmbed';

const CarouselFeatureBlock = dynamic(
  () => import('./FeatureCarousel/CarouselFeature'),
  { ssr: false },
);
const BookingBlock = dynamic(() => import('./Booking/Booking'), { ssr: false });
const CompareBoxBlock = dynamic(() => import('./CompareBox/CompareBox'), {
  ssr: false,
});

const blockByType = (block: PageBlocks, index: number, recentPosts?) => {
  switch (block.__typename) {
    case 'PageBlocksFeatures':
      return <FeaturesBlock data={block} index={index} />;
    case 'PageBlocksCompareBox':
      return <CompareBoxBlock data={block} />;
    case 'PageBlocksFlying':
      return <FlyingBlock data={block} index={index} />;
    case 'PageBlocksEvents':
      return <VerticalCardsBlock />;
    case 'PageBlocksTable':
      return <TableBox data={block} index={index} />;
    case 'PageBlocksMediaComponent':
      return <MediaComponent data={block} />;
    case 'PageBlocksBooking':
      return <BookingBlock data={block} />;
    case 'PageBlocksHero':
      return <HeroBlock data={block} index={index} />;
    case 'PageBlocksPricing':
      return <PricingBlock data={block} />;
    case 'PageBlocksFaq':
      return <FaqBlock data={block} index={index} />;
    case 'PageBlocksContent':
      return <ContentBlock data={block} />;
    case 'PageBlocksColumns':
      return <ColumnsBlock data={block} />;
    case 'PageBlocksRecipeBlock':
      return <RecipeBlock data={block} />;
    case 'PageBlocksShowcase':
      return <ShowcaseItemsBlock data={block} index={index} />;
    case 'PageBlocksStory':
      return <StoryBlock index={index} />;
    case 'PageBlocksFeatureGrid':
      return <FeatureGridBlock data={block} index={index} />;
    case 'PageBlocksPartnerGrid':
      return <PartnerGridBlock data={block} index={index} />;
    case 'PageBlocksImageBand':
      return <ImageBandBlock data={block} index={index} />;
    case 'PageBlocksLogoGrid':
      return <LogoGridBlock data={block} index={index} />;
    case 'PageBlocksCarouselFeature':
      return <CarouselFeatureBlock data={block} index={index} />;
    case 'PageBlocksRoadmapGrid':
      return <RoadmapGridBlock data={block} index={index} />;
    case 'PageBlocksRecentPosts':
      return (
        <RecentPostsBlock
          data={block}
          index={index}
          recentPosts={recentPosts}
        />
      );
    case 'PageBlocksQuote':
      return <QuoteBlock data={block} index={index} />;
    case 'PageBlocksTextMediaColumnComponent':
      return <TextAndMediaColumnsComponent data={block} />;
    case 'PageBlocksTinaBanner':
      return <TinaBanner data={block} />;
    case 'PageBlocksHighlightsSection':
      return <HighlightsSection data={block} />;
    case 'PageBlocksSpacer':
      return <SpacerComponent data={block} />;
    case 'PageBlocksVideoEmbed':
      return <VideoDisplay data={block} />;
    case 'PageBlocksFooterLinkContent':
      return <FooterLinkContentBlock data={block} />;
    case 'PageBlocksHeroV2':
      return <HeroV2 data={block} />;
    case 'PageBlocksFeatureCard':
      return <FeatureCard data={block} />;
    case 'PageBlocksMarkdownFeature':
      return <MarkdownFeature data={block} />;
    case 'PageBlocksCallToAction':
      return <CallToAction data={block} />;
    case 'PageBlocksMap':
      return <OfficeMap data={block} />;
    case 'PageBlocksTripleBox':
      return <TripleBox data={block} />;
    case 'PageBlocksProfessionalServices':
      return <ProfessionalServices data={block} />;
    case 'PageBlocksTestimonials':
      return <TestimonialsBlock data={block} />;
    case 'PageBlocksVersions':
      return <VersionsBlock data={block} />;
    case 'PageBlocksWrappedHero':
      return <WrappedHero data={block} />;
    case 'PageBlocksWrappedStat':
      return <WrappedStat data={block} />;
    case 'PageBlocksWrappedCards':
      return <WrappedCards data={block} />;
    case 'PageBlocksWrappedThanks':
      return <WrappedThanks data={block} />;
    case 'PageBlocksStats':
      return <StatsBlock data={block} />;
    default:
      return null;
  }
};

/** Blocks that draw their own full-width band, so BlockWrapper's gap would show between them. */
const UNWRAPPED_BLOCKS = [
  'PageBlocksFooterLinkContent',
  'PageBlocksWrappedHero',
  'PageBlocksWrappedStat',
  'PageBlocksWrappedCards',
  'PageBlocksWrappedThanks',
];

export const Blocks = ({
  blocks,
  recentPosts,
}: {
  blocks: PageBlocks[];
  recentPosts: PostConnection;
}) => {
  if (!blocks) {
    return null;
  }

  return blocks.map((block, index) => {
    if (UNWRAPPED_BLOCKS.includes(block.__typename)) {
      return (
        <React.Fragment key={`${block.__typename}-${index}`}>
          {blockByType(block, index, recentPosts)}
        </React.Fragment>
      );
    }

    return (
      <BlockWrapper
        data={block.blockSettings}
        key={`${block.__typename}-${index}`}
      >
        {blockByType(block, index, recentPosts)}
      </BlockWrapper>
    );
  });
};
