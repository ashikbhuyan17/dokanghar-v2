'use server';

import type {
  CheckVariantResponse,
  ProductDetailData,
  ProductDetailResponse,
} from '@/lib/product-api-types';

function getApiUrl(): string | null {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  return apiUrl || null;
}

export async function fetchProductDetail(
  slug: string,
): Promise<ProductDetailData | null> {
  const apiUrl = getApiUrl();
  if (!apiUrl || !slug.trim()) return null;

  try {
    const res = await fetch(`${apiUrl}/product/${encodeURIComponent(slug)}`, {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      next: { revalidate: 300 },
    });

    const contentType = res.headers.get('content-type') ?? '';
    if (!res.ok || !contentType.includes('application/json')) {
      return null;
    }

    const json = (await res.json()) as ProductDetailResponse;
    if (!json.success || !json.data) return null;
    return json.data;
  } catch {
    return null;
  }
}

export async function checkProductVariant(
  slug: string,
  productcolorId: number,
  regionVariantId: number,
  specificationId: number,
): Promise<CheckVariantResponse> {
  const apiUrl = getApiUrl();
  if (!apiUrl) {
    return {
      success: false,
      message: 'API URL is not configured.',
      data: {
        available: false,
        product_id: 0,
        productcolor_id: productcolorId,
        region_variant_id: regionVariantId,
        specification_id: specificationId,
      },
    };
  }

  const formData = new FormData();
  formData.append('productcolor_id', String(productcolorId));
  formData.append('region_variant_id', String(regionVariantId));
  formData.append('specification_id', String(specificationId));

  try {
    const res = await fetch(
      `${apiUrl}/product/${encodeURIComponent(slug)}/check-variant`,
      {
        method: 'POST',
        body: formData,
        cache: 'no-store',
        headers: {
          Accept: 'application/json',
        },
      },
    );

    const json = (await res.json()) as CheckVariantResponse;
    return json;
  } catch {
    return {
      success: false,
      message: 'Could not verify variant availability.',
      data: {
        available: false,
        product_id: 0,
        productcolor_id: productcolorId,
        region_variant_id: regionVariantId,
        specification_id: specificationId,
      },
    };
  }
}
