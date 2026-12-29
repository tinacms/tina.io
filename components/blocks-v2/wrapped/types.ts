import type { PageBlocksWrappedStat } from 'tina/__generated__/types';

export type CommitDotsData = {
  takeaway?: string;
  perDot?: number;
  months?: {
    label?: string;
    days?: number;
    perDay?: number;
    highlight?: boolean;
  }[];
};

export type TwoJarsData = {
  takeaway?: string;
  perDot?: number;
  beforeName?: string;
  afterName?: string;
  what?: string;
  before?: number;
  after?: number;
  secondWhat?: string;
  secondBefore?: number;
  secondAfter?: number;
};

export type PlanetData = {
  takeaway?: string;
  unit?: string;
  places?: {
    country?: string;
    city?: string;
    value?: number;
    latitude?: number;
    longitude?: number;
    clip?: string;
  }[];
};

export type HelloWallData = {
  mainGreeting?: string;
  mainLanguage?: string;
  mainCount?: number;
  languages?: { language?: string; count?: number; greetings?: string }[];
};

export type ClimbData = {
  takeaway?: string;
  unit?: string;
  points?: { label?: string; value?: number }[];
  appsTitle?: string;
  beforeName?: string;
  afterName?: string;
  apps?: { app?: string; before?: number; after?: number }[];
};

export type TakeoverData = {
  takeaway?: string;
  unit?: string;
  leadName?: string;
  compareName?: string;
  points?: { label?: string; value?: number; compareValue?: number }[];
  events?: { at?: string; text?: string }[];
};

export type ClosingGapData = {
  takeaway?: string;
  unit?: string;
  beforeName?: string;
  afterName?: string;
  rows?: {
    label?: string;
    before?: number;
    after?: number;
    highlight?: boolean;
  }[];
};

export type LiftOffData = {
  up?: number;
  upLabel?: string;
  down?: number;
  downLabel?: string;
};

export type WeekData = {
  takeaway?: string;
  days?: { label?: string; hours?: string; weekend?: boolean }[];
};

export type ToScaleData = {
  desktop?: number;
  phone?: number;
  phoneLabel?: string;
  scaleNote?: string;
};

export type SceneProps<T> = { stat: PageBlocksWrappedStat; data: T };
