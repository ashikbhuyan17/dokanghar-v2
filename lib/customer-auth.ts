'use server';

import { cookies } from 'next/headers';
import { AUTH_TOKEN_COOKIE } from '@/lib/auth-cookies';
import type {
  CustomerAuthResponse,
  CustomerRegisterInput,
} from '@/lib/customer-auth-types';

function apiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL?.trim() ?? '';
}

async function postCustomerForm(
  slug: string,
  formData: FormData,
  withBearer = false,
): Promise<CustomerAuthResponse> {
  const apiUrl = apiBaseUrl();
  if (!apiUrl) {
    return { success: false, message: 'API URL is not configured.' };
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (withBearer) {
    const token = (await cookies()).get(AUTH_TOKEN_COOKIE)?.value;
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${apiUrl}${slug}`, {
      method: 'POST',
      body: formData,
      cache: 'no-store',
      headers,
    });

    try {
      return (await res.json()) as CustomerAuthResponse;
    } catch {
      return { success: false, message: 'Invalid response from server.' };
    }
  } catch {
    return { success: false, message: 'Network error. Please try again.' };
  }
}

export async function customerLogin(
  login: string,
  password: string,
): Promise<CustomerAuthResponse> {
  const formData = new FormData();
  formData.append('login', login.trim());
  formData.append('password', password);
  return postCustomerForm('/customer/login', formData);
}

export async function customerRegister(
  input: CustomerRegisterInput,
): Promise<CustomerAuthResponse> {
  const formData = new FormData();
  formData.append('name', input.name.trim());
  formData.append('email', input.email.trim());
  formData.append('phone', input.phone.trim());
  formData.append('password', input.password);
  formData.append('password_confirmation', input.password_confirmation);
  formData.append('address', input.address.trim());
  formData.append('thana', input.thana.trim());
  formData.append('district', input.district.trim());
  formData.append('country', input.country.trim());
  return postCustomerForm('/customer/register', formData);
}

export async function customerLogout(
  login: string,
  password: string,
): Promise<CustomerAuthResponse> {
  const formData = new FormData();
  formData.append('login', login.trim());
  formData.append('password', password);
  return postCustomerForm('/customer/logout', formData, true);
}

export async function customerLogoutAll(
  login: string,
  password: string,
): Promise<CustomerAuthResponse> {
  const formData = new FormData();
  formData.append('login', login.trim());
  formData.append('password', password);
  return postCustomerForm('/customer/logout-all', formData, true);
}
