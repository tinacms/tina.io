import type { PageBlocksWrappedStat } from 'tina/__generated__/types';

/** The words every stat has, wherever it lives. */
export type StatText = {
  stat?: string | null;
  meaning?: string | null;
  detail?: string | null;
  source?: string | null;
  whoCounted?: string | null;
  period?: string | null;
  articleUrl?: string | null;
};

export type TwoJarsData = {
  takeaway?: string;
  perLlama?: number;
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
    rank?: number;
    note?: string;
  }[];
};

export type ChorusData = {
  mainGreeting?: string;
  mainLanguage?: string;
  mainCount?: number;
  languages?: { language?: string; count?: number; greetings?: string }[];
};

export type ClimbData = {
  takeaway?: string;
  unit?: string;
  points?: { label?: string; name?: string; value?: number }[];
  pickPrompt?: string;
  appsTitle?: string;
  apps?: { app?: string; shares?: string }[];
};

export type CrossoverData = {
  takeaway?: string;
  unit?: string;
  leadName?: string;
  compareName?: string;
  points?: { label?: string; value?: number; compareValue?: number }[];
  events?: { at?: string; text?: string }[];
};

export type RaceData = {
  title?: string;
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
  down?: number;
  downLabel?: string;
  downSticker?: string;
  downNote?: string;
};

export type WeekData = {
  takeaway?: string;
  days?: { label?: string; hours?: string; weekend?: boolean }[];
};

export type ToScaleData = {
  desktop?: number;
  phone?: number;
  phoneLabel?: string;
  phoneNote?: string;
  notification?: string;
};

export type SceneProps<T> = { stat: PageBlocksWrappedStat; data: T };
