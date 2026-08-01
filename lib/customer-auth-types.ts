export type CustomerProfile = {
  phone?: string | null;
  avatar?: string | null;
  profession?: string | null;
  company?: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  address?: string | null;
  thana?: string | null;
  district?: string | null;
  division?: string | null;
  postal_code?: string | null;
  country?: string | null;
};

export type CustomerUser = {
  id: number;
  name: string;
  email: string;
  account_type?: string;
  status?: boolean;
  profile?: CustomerProfile | null;
  created_at?: string;
};

export type CustomerAuthData = {
  token_type?: string;
  access_token?: string;
  user?: CustomerUser;
};

export type CustomerAuthResponse = {
  success: boolean;
  message?: string;
  data?: CustomerAuthData;
  errors?: Record<string, string[]>;
};

export type CustomerRegisterInput = {
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
  address: string;
  thana: string;
  district: string;
  country: string;
};

export function mapCustomerUserToCookie(user: CustomerUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.profile?.phone ?? null,
    profile_image: user.profile?.avatar ?? null,
  };
}

export function firstCustomerFieldError(
  errors?: Record<string, string[]>,
): string | undefined {
  if (!errors) return undefined;
  for (const messages of Object.values(errors)) {
    const message = messages?.[0]?.trim();
    if (message) return message;
  }
  return undefined;
}

export function mapCustomerFieldErrors(
  errors?: Record<string, string[]>,
): Record<string, string> {
  const map: Record<string, string> = {};
  if (!errors) return map;
  for (const [field, messages] of Object.entries(errors)) {
    const message = messages?.[0]?.trim();
    if (message) map[field] = message;
  }
  return map;
}

/** Prefer field errors from API; fall back to message only when no field errors. */
export function formatCustomerApiErrorMessage(
  message?: string,
  errors?: Record<string, string[]>,
): string {
  const fieldMessages: string[] = [];
  if (errors) {
    for (const messages of Object.values(errors)) {
      for (const msg of messages ?? []) {
        const trimmed = msg?.trim();
        if (trimmed) fieldMessages.push(trimmed);
      }
    }
  }
  if (fieldMessages.length > 0) return fieldMessages.join(' ');
  return message?.trim() ?? '';
}
