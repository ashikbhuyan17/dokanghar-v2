import { cache } from 'react';
import type { Metadata } from 'next';
import { publicFetcher } from '@/lib/fetcher';

export const SITE_BRAND_SHORT = 'Livewire';

export type WeAcceptItem = {
  id?: number;
  title?: string;
  image?: string;
};

export type SiteSettingsData = {
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  fav_icon?: string;
  light_logo?: string;
  about_text?: string;
  phone_1?: string;
  mail?: string;
  address?: string;
  copyright_text?: string;
  fb_link?: string;
  insta_link?: string;
  twitter_link?: string;
  youtube_link?: string;
  linkedin_link?: string;
  whatsapp?: string;
  tiktok_link?: string;
  pinterest_link?: string;
  weaccept?: WeAcceptItem[];
};

const SETTINGS_REVALIDATE = 300;

type SettingsResponse = {
  success?: boolean;
  status?: boolean;
  data?: SiteSettingsData;
};

type BusinessSettingsData = {
  business_name?: string;
  business_email?: string;
  business_phone?: string;
  business_address?: string;
  about_text?: string;
  about?: string;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  title?: string;
  logo?: string;
  fav_icon?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
  linkedin?: string;
  youtube?: string;
  whatsapp?: string;
  tiktok?: string;
  pinterest?: string;
  weaccept?: SiteSettingsData['weaccept'];
};

type BusinessSettingsResponse = {
  success?: boolean;
  message?: string;
  data?: BusinessSettingsData;
};

function buildCopyrightText(businessName?: string): string {
  const name = businessName?.trim() || SITE_BRAND_SHORT;
  return `© ${new Date().getFullYear()} ${name}. All rights reserved.`;
}

function emptySiteSettings(): SiteSettingsData {
  return {
    copyright_text: buildCopyrightText(),
    weaccept: [],
  };
}

function mapBusinessSettings(data: BusinessSettingsData): SiteSettingsData {
  return {
    meta_title: data.meta_title?.trim() || data.title?.trim() || undefined,
    meta_description: data.meta_description?.trim() || undefined,
    meta_keywords: data.meta_keywords?.trim() || undefined,
    about_text:
      data.about_text?.trim() || data.about?.trim() || undefined,
    phone_1: data.business_phone?.trim() || undefined,
    mail: data.business_email?.trim() || undefined,
    address: data.business_address?.trim() || undefined,
    copyright_text: buildCopyrightText(data.business_name || data.title),
    light_logo: data.logo?.trim() || undefined,
    fav_icon: data.fav_icon?.trim() || undefined,
    fb_link: data.facebook?.trim() || undefined,
    insta_link: data.instagram?.trim() || undefined,
    twitter_link: data.twitter?.trim() || undefined,
    youtube_link: data.youtube?.trim() || undefined,
    linkedin_link: data.linkedin?.trim() || undefined,
    whatsapp: data.whatsapp?.trim() || undefined,
    tiktok_link: data.tiktok?.trim() || undefined,
    pinterest_link: data.pinterest?.trim() || undefined,
    weaccept: Array.isArray(data.weaccept) ? data.weaccept : [],
  };
}

function mapLegacySettings(data: SiteSettingsData): SiteSettingsData {
  return {
    ...data,
    meta_title: data.meta_title?.trim() || undefined,
    meta_description: data.meta_description?.trim() || undefined,
    meta_keywords: data.meta_keywords?.trim() || undefined,
    about_text: data.about_text?.trim() || undefined,
    phone_1: data.phone_1?.trim() || undefined,
    mail: data.mail?.trim() || undefined,
    address: data.address?.trim() || undefined,
    copyright_text:
      data.copyright_text?.trim() || buildCopyrightText(),
    weaccept: Array.isArray(data.weaccept) ? data.weaccept : [],
  };
}

/** Single cached settings fetch shared by layout + metadata. */
export const getSiteSettingsPublic = cache(
  async (): Promise<SiteSettingsData> => {
    const businessRes = await publicFetcher<BusinessSettingsResponse>(
      '/business-settings',
      {},
      SETTINGS_REVALIDATE,
    );

    if (businessRes?.success && businessRes.data) {
      return mapBusinessSettings(businessRes.data);
    }

    const res = await publicFetcher<SettingsResponse>(
      '/settings',
      {},
      SETTINGS_REVALIDATE,
    );

    if (res?.data) {
      return mapLegacySettings(res.data);
    }

    return emptySiteSettings();
  },
);

export function resolveMetadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    try {
      return new URL(raw.endsWith('/') ? raw.slice(0, -1) : raw);
    } catch {
      /* fallthrough */
    }
  }
  if (process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`);
  }
  return new URL('http://localhost:3000');
}

export function getAbsoluteImageFilename(
  filename?: string | null,
): string | undefined {
  if (!filename?.trim()) return undefined;
  const base = process.env.NEXT_PUBLIC_IMG_URL?.replace(/\/$/, '');
  if (!base) return undefined;
  return `${base}/${String(filename).replace(/^\//, '')}`;
}

export function getSiteLogoUrl(lightLogo?: string | null): string {
  return getAbsoluteImageFilename(lightLogo) || '/livewire.png';
}

export function slugToLabel(slug: string): string {
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

/** Per-page defaults merged with layout (title uses root template suffix). */
export function buildPageMeta(input: {
  title: string;
  description: string;
  pathname: string;
  keywords?: string[];
  robots?: Metadata['robots'];
  ogImage?: string | null;
}): Metadata {
  const {
    title,
    description,
    pathname,
    keywords,
    robots = { index: true, follow: true },
    ogImage,
  } = input;
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const meta: Metadata = {
    title,
    description,
    robots,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: 'website',
      siteName: SITE_BRAND_SHORT,
    },
    twitter: {
      card: ogImage ? 'summary_large_image' : 'summary',
      title,
      description,
    },
  };
  if (keywords?.length) meta.keywords = keywords;
  if (ogImage) {
    meta.openGraph = {
      ...meta.openGraph,
      images: [{ url: ogImage, alt: title }],
    };
    meta.twitter = { ...meta.twitter, images: [ogImage] };
  }
  return meta;
}

/** Account, checkout — avoid indexing transactional / personal URLs. */
export const PRIVATE_ROUTE_ROBOTS: Metadata['robots'] = {
  index: false,
  follow: false,
  googleBot: { index: false, follow: false },
};
