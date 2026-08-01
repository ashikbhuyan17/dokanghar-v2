'use server';

import { cookies } from 'next/headers';
import { AUTH_TOKEN_COOKIE } from '@/lib/auth-cookies';
import type { CustomerUser } from '@/lib/customer-auth-types';

export type CustomerProfileResponse = {
  success?: boolean;
  message?: string;
  data?: {
    user?: CustomerUser;
  };
  errors?: Record<string, string[]>;
};

function apiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL?.trim() ?? '';
}

async function authHeaders(): Promise<Record<string, string>> {
  const token = (await cookies()).get(AUTH_TOKEN_COOKIE)?.value?.trim();
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchCustomerProfile(): Promise<CustomerProfileResponse> {
  const apiUrl = apiBaseUrl();
  if (!apiUrl) {
    return { success: false, message: 'API URL is not configured.' };
  }

  try {
    const res = await fetch(`${apiUrl}/customer/profile`, {
      method: 'GET',
      headers: await authHeaders(),
      cache: 'no-store',
    });

    try {
      return (await res.json()) as CustomerProfileResponse;
    } catch {
      return { success: false, message: 'Invalid response from server.' };
    }
  } catch {
    return { success: false, message: 'Network error. Please try again.' };
  }
}

export async function updateCustomerProfile(
  formData: FormData,
): Promise<CustomerProfileResponse> {
  const apiUrl = apiBaseUrl();
  if (!apiUrl) {
    return { success: false, message: 'API URL is not configured.' };
  }

  try {
    const res = await fetch(`${apiUrl}/customer/profile`, {
      method: 'POST',
      headers: await authHeaders(),
      body: formData,
      cache: 'no-store',
    });

    try {
      return (await res.json()) as CustomerProfileResponse;
    } catch {
      return { success: false, message: 'Invalid response from server.' };
    }
  } catch {
    return { success: false, message: 'Network error. Please try again.' };
  }
}
