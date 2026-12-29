export type ColumnsData = {
  takeaway?: string;
  unit?: string;
  columns?: { label?: string; value?: number; highlight?: boolean }[];
};

export type TrendData = {
  takeaway?: string;
  unit?: string;
  leadName?: string;
  compareName?: string;
  points?: { label?: string; value?: number; compareValue?: number }[];
  events?: { at?: string; text?: string }[];
};

export type BeforeAfterData = {
  takeaway?: string;
  unit?: string;
  beforeName?: string;
  afterName?: string;
  separateScales?: boolean;
  rows?: {
    label?: string;
    before?: number;
    after?: number;
    highlight?: boolean;
  }[];
};

export type RankingData = {
  takeaway?: string;
  unit?: string;
  ranks?: { label?: string; value?: number }[];
};

export type OutOfHundredData = {
  takeaway?: string;
  groups?: {
    label?: string;
    value?: number;
    colour?: string;
    icon?: string;
  }[];
};

export type GlobeData = {
  takeaway?: string;
  unit?: string;
  places?: {
    country?: string;
    city?: string;
    value?: number;
    latitude?: number;
    longitude?: number;
  }[];
};
