export type Role =
  | 'NATIONAL_ADMIN' | 'CEO' | 'EDITORIAL' | 'IT_MEDIA_CELL' | 'STATE_REVIEWER'
  | 'DFO' | 'INSTITUTION';

export const ROLE_LABELS: Record<Role, string> = {
  NATIONAL_ADMIN: 'National Admin',
  CEO: 'CEO, National CAMPA',
  EDITORIAL: 'National Editorial Team',
  IT_MEDIA_CELL: 'NCAMPA IT & Social Media Cell',
  STATE_REVIEWER: 'State/UT CAMPA (CEO)',
  DFO: 'DFO / Implementing Agency',
  INSTITUTION: 'Institution',
};

export const NATIONAL: Role[] = ['NATIONAL_ADMIN', 'CEO', 'EDITORIAL', 'IT_MEDIA_CELL'];

export interface User {
  id: number;
  username: string;
  fullName: string;
  email?: string;
  mobile?: string;
  designation?: string;
  organisation?: string;
  role: Role;
  roleLabel: string;
  source: string;
  stateName?: string;
  circleName?: string;
  divisionName?: string;
  active: boolean;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface Activity {
  id: number;
  code: string;
  name: string;
  category: string;
  groupName?: string;
  workType?: string;
  unit?: string;
  source: string;
  active: boolean;
}

export type ContentStatus = 'DRAFT' | 'SUBMITTED' | 'RETURNED' | 'REJECTED' | 'APPROVED';

export interface ContentItem {
  id: number;
  title: string;
  category?: string;
  activityName?: string;
  schemeName?: string;
  component?: string;
  componentLabel?: string;
  quarter?: string;
  finYear?: string;
  theme?: string;
  stateName?: string;
  circleName?: string;
  divisionName?: string;
  siteName?: string;
  summary?: string;
  body?: string;
  achievements?: string;
  outcomes?: string;
  latitude?: number;
  longitude?: number;
  media: MediaRef[];
  contributors: Contributor[];
  dataTable?: DataTable | null;
  tags?: string;
  status: ContentStatus;
  reviewChannel?: string;
  reviewComment?: string;
  declarationAccepted: boolean;
  podcastNominated: boolean;
  submittedById?: number;
  submittedByName?: string;
  submittedByRole?: string;
  reviewedByName?: string;
  usedInNewsletters: number;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  reviewedAt?: string;
  language?: string;
  activityArea?: string;
  subActivity?: string;
  sections?: Record<string, string> | null;
}

export interface MediaRef {
  fileId: number;
  caption?: string;
  credit?: string;
  fileName?: string;
  contentType?: string;
  sizeBytes?: number | null;
}

export interface Contributor {
  group: string;
  name: string;
  designation?: string;
  organisation?: string;
  role?: string;
  contact?: string;
  contribution?: string;
}

export interface DataTable {
  columns: string[];
  rows: any[][];
}

export type NewsletterStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'RETURNED' | 'PUBLISHED' | 'ARCHIVED';

export interface NewsletterSection {
  id?: number;
  component?: string;
  componentLabel?: string;
  title?: string;
  body?: string;
  contentItemId?: number;
  media: MediaRef[];
  dataTable?: DataTable | null;
  stateName?: string;
  divisionName?: string;
  credit?: string;
  orderNo?: number;
  blockType?: BlockType;
  width?: BlockWidth;
  mediaCols?: number | null;
  style?: BlockStyle;
  bgColor?: string | null;
  textColor?: string | null;
  align?: 'left' | 'center' | 'right';
  videoUrl?: string | null;
}

export type BlockType = 'STORY' | 'BANNER' | 'GALLERY' | 'VIDEO' | 'DOCUMENTS' | 'QUOTE' | 'STATS' | 'TEXT' | 'DIVIDER';
export type BlockWidth = 'full' | '3/4' | '2/3' | '1/2' | '1/3' | '1/4';
export type BlockStyle = 'plain' | 'card' | 'tinted' | 'bordered' | 'dark' | 'overlay';

export interface PortalItem {
  id?: number;
  type: 'SLIDE' | 'NOTICE' | 'EVENT' | 'DIGNITARY' | 'MINISTER' | 'LINK' | 'BULLETIN';
  title: string;
  subtitle?: string | null;
  description?: string | null;
  itemDate?: string | null;
  url?: string | null;
  attachmentId?: number | null;
  attachmentName?: string | null;
  attachmentType?: string | null;
  attachmentSize?: number | null;
  imageId?: number | null;
  highlight?: boolean;
  sortOrder?: number;
  active?: boolean;
  media?: PortalMedia[];
  mediaIds?: number[];
  updatedAt?: string;
}

export interface PortalMedia {
  id: number;
  fileName: string;
  contentType?: string | null;
  size?: number | null;
  caption?: string | null;
}

export interface Newsletter {
  id: number;
  title: string;
  slug: string;
  subtitle?: string;
  issueLabel?: string;
  quarter?: string;
  finYear?: string;
  theme?: string;
  templateId: number;
  status: NewsletterStatus;
  headline: boolean;
  headlineText?: string;
  coverAttachmentId?: number;
  editorialNote?: string;
  socialText?: string;
  socialStatus?: any;
  reviewComment?: string;
  views: number;
  createdByName?: string;
  approvedByName?: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  sections: NewsletterSection[];
  language?: 'en' | 'hi' | string;
  translationOfId?: number | null;
  editions?: { id: number; language: string; slug: string; status: string }[];
}

export interface NewsletterTemplate {
  id: number;
  name: string;
  layout: string;
  primary: string;
  accent: string;
  description: string;
}

export interface Attachment {
  id: number;
  fileName: string;
  contentType?: string;
  sizeBytes: number;
  latitude?: number;
  longitude?: number;
  capturedAt?: string;
  caption?: string;
  credit?: string;
  publicFile: boolean;
}

export interface AppNotification {
  id: number;
  title: string;
  body?: string;
  url?: string;
  read: boolean;
  createdAt: string;
}

export const NEWS_COMPONENTS: { value: string; label: string }[] = [
  { value: 'SNAPSHOTS', label: 'Snapshots / CAMPA at a Glance' },
  { value: 'GIS_CORNER', label: 'GIS Corner' },
  { value: 'SUCCESS_STORY', label: 'Success Story' },
  { value: 'SCHEME_SPOTLIGHT', label: 'Scheme Spotlight' },
  { value: 'FLORA_FAUNA', label: 'Flora & Fauna Corner' },
  { value: 'COMMUNITY_LIVELIHOOD', label: 'Community & Livelihood' },
  { value: 'SCIENCE_INNOVATION', label: 'Science & Innovation' },
  { value: 'POLICY_GOVERNANCE', label: 'Policy & Governance' },
  { value: 'EVENTS_OPPORTUNITIES', label: 'Upcoming Events & Opportunities' },
];

export const QUARTERS = [
  { value: 'Q1', label: 'Q1 (Apr-Jun)', theme: 'Preparing the Ground for Restoration' },
  { value: 'Q2', label: 'Q2 (Jul-Sep)', theme: 'Season of Restoration' },
  { value: 'Q3', label: 'Q3 (Oct-Dec)', theme: 'Nurturing Forest Recovery' },
  { value: 'Q4', label: 'Q4 (Jan-Mar)', theme: 'Measuring Impact, Inspiring Change' },
];

export const FIN_YEARS = ['2023-2024', '2024-2025', '2025-2026', '2026-2027'];

export const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
];
