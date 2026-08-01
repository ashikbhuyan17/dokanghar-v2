'use server';

type ApiMessageResponse = {
  success?: boolean | string | number;
  status?: boolean | string | number;
  message?: string;
  errors?: Record<string, string[] | string>;
  data?: unknown;
};

export type FormActionResult = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
  data?: unknown;
};

function parseApiSuccess(data: ApiMessageResponse): boolean {
  const value = data.success ?? data.status;
  if (value === true || value === 1) return true;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === 'true' || normalized === '1' || normalized === 'success';
  }
  return false;
}

function parseApiErrors(
  errors?: Record<string, string[] | string>,
): Record<string, string[]> | undefined {
  if (!errors || typeof errors !== 'object') return undefined;

  const result: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(errors)) {
    if (Array.isArray(value)) {
      const messages = value.filter((item) => typeof item === 'string' && item.trim());
      if (messages.length) result[key] = messages;
    } else if (typeof value === 'string' && value.trim()) {
      result[key] = [value];
    }
  }

  return Object.keys(result).length ? result : undefined;
}

async function postFormData(
  slug: string,
  formData: FormData,
): Promise<FormActionResult> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!apiUrl) {
    return { success: false, message: 'API URL is not configured.' };
  }

  try {
    const res = await fetch(`${apiUrl}${slug}`, {
      method: 'POST',
      body: formData,
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
      },
    });

    let data: ApiMessageResponse = {};
    try {
      data = (await res.json()) as ApiMessageResponse;
    } catch {
      data = {};
    }

    const success = parseApiSuccess(data);
    const errors = parseApiErrors(data.errors);
    const message =
      data.message?.trim() ||
      (success
        ? 'Request completed successfully.'
        : errors
          ? Object.values(errors).flat()[0] ||
            'Validation failed. Please check your input.'
          : 'Request failed. Please try again.');

    return {
      success,
      message,
      errors,
      data: data.data,
    };
  } catch {
    return { success: false, message: 'Network error. Please try again.' };
  }
}
export async function subscribeNewsletter(formData: FormData): Promise<FormActionResult> {
  const email = formData.get('email')?.toString().trim() ?? '';
  if (!email) {
    return { success: false, message: 'Email is required.' };
  }

  const payload = new FormData();
  payload.append('email', email);
  return postFormData('/newsletter', payload);
}

export async function submitContactMessage(
  formData: FormData,
): Promise<FormActionResult> {
  const name = formData.get('name')?.toString().trim() ?? '';
  const email = formData.get('email')?.toString().trim() ?? '';
  const subject = formData.get('subject')?.toString().trim() ?? '';
  const message = formData.get('message')?.toString().trim() ?? '';

  if (!name || !email || !message) {
    return { success: false, message: 'Name, email, and message are required.' };
  }

  const payload = new FormData();
  payload.append('name', name);
  payload.append('email', email);
  payload.append('subject', subject);
  payload.append('message', message);
  return postFormData('/contact-message', payload);
}

export async function submitPreOrder(
  formData: FormData,
): Promise<FormActionResult> {
  const productNameOrUrl =
    formData.get('product_name_or_url')?.toString().trim() ?? '';
  const fullName = formData.get('full_name')?.toString().trim() ?? '';
  const phone = formData.get('phone')?.toString().trim() ?? '';
  const email = formData.get('email')?.toString().trim() ?? '';
  const address = formData.get('address')?.toString().trim() ?? '';
  const termsAccepted = formData.get('terms_accepted')?.toString() === 'true';

  if (!productNameOrUrl) {
    return { success: false, message: 'Product name or URL is required.' };
  }
  if (!fullName) {
    return { success: false, message: 'Full name is required.' };
  }
  if (!phone) {
    return { success: false, message: 'Phone number is required.' };
  }
  if (!address) {
    return { success: false, message: 'Address is required.' };
  }
  if (!termsAccepted) {
    return { success: false, message: 'Please accept the Terms & Conditions.' };
  }

  const payload = new FormData();
  payload.append('product_name_or_url', productNameOrUrl);
  payload.append('full_name', fullName);
  payload.append('phone', phone);
  payload.append('email', email);
  payload.append('address', address);
  payload.append('terms_accepted', 'true');

  const image = formData.get('image');
  if (image instanceof File && image.size > 0) {
    payload.append('image', image, image.name);
  }

  return postFormData('/preorders', payload);
}
