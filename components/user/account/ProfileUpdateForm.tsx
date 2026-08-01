'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { updateCustomerProfile } from '@/lib/customer-profile';
import {
  formatCustomerApiErrorMessage,
  mapCustomerFieldErrors,
  mapCustomerUserToCookie,
  type CustomerUser,
} from '@/lib/customer-auth-types';
import type { CustomerProfileResponse } from '@/lib/customer-profile';
import { setUser } from '@/action/token';
import { toast } from 'sonner';
import {
  isImageFileSizeValid,
  getImageFileTooLargeMessage,
} from '@/lib/fileUpload';
import { User, Upload, Eye, Loader2 } from 'lucide-react';
import Select, { toSelectOptions } from '@/components/common/Select';

type Props = {
  user: CustomerUser | null;
};

const GENDER_OPTIONS = ['Male', 'Female', 'Other'] as const;

function apiDateToInputValue(apiDate?: string | null): string {
  const raw = (apiDate ?? '').trim();
  if (!raw) return '';

  const dmy = raw.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (dmy) {
    const [, day, month, year] = dmy;
    return `${year}-${month}-${day}`;
  }

  const ymd = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (ymd) return raw;

  return '';
}

function inputDateToApiValue(inputDate: string): string {
  const raw = inputDate.trim();
  if (!raw) return '';

  const ymd = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (ymd) {
    const [, year, month, day] = ymd;
    return `${day}-${month}-${year}`;
  }

  return raw;
}

function profileAvatarUrl(avatar?: string | null) {
  if (!avatar?.trim()) return null;
  const trimmed = avatar.trim().replace(/^\/+/, '');
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const base = (process.env.NEXT_PUBLIC_IMG_URL ?? '').replace(/\/+$/, '');
  return base ? `${base}/${trimmed}` : `/${trimmed}`;
}

export default function ProfileUpdateForm({ user }: Props) {
  const profile = user?.profile;
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [dateOfBirth, setDateOfBirth] = useState(
    apiDateToInputValue(profile?.date_of_birth),
  );
  const [gender, setGender] = useState(profile?.gender ?? '');
  const [address, setAddress] = useState(profile?.address ?? '');
  const [thana, setThana] = useState(profile?.thana ?? '');
  const [district, setDistrict] = useState(profile?.district ?? '');
  const [division, setDivision] = useState(profile?.division ?? '');
  const [postalCode, setPostalCode] = useState(profile?.postal_code ?? '');
  const [country, setCountry] = useState(profile?.country ?? 'Bangladesh');

  const [nameError, setNameError] = useState('');
  const [apiFieldErrors, setApiFieldErrors] = useState<Record<string, string>>(
    {},
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const validate = () => {
    if (!name.trim()) {
      setNameError('Name is required');
      return false;
    }
    setNameError('');
    return true;
  };

  const buildFormData = (avatarFile?: File) => {
    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('email', email.trim());
    formData.append('phone', phone.trim());
    const apiDob = inputDateToApiValue(dateOfBirth);
    if (apiDob) formData.append('date_of_birth', apiDob);
    if (gender.trim()) formData.append('gender', gender.trim());
    formData.append('address', address.trim());
    formData.append('thana', thana.trim());
    formData.append('district', district.trim());
    if (division.trim()) formData.append('division', division.trim());
    if (postalCode.trim()) formData.append('postal_code', postalCode.trim());
    formData.append('country', country.trim());
    if (avatarFile) formData.append('avatar', avatarFile);
    return formData;
  };

  const syncUserCookie = async (updated?: CustomerUser) => {
    if (!updated) return;
    await setUser(mapCustomerUserToCookie(updated));
  };

  const showProfileApiError = (res: CustomerProfileResponse) => {
    setApiFieldErrors(mapCustomerFieldErrors(res.errors));
    const message = formatCustomerApiErrorMessage(res.message, res.errors);
    if (message) toast.error(message);
  };

  const clearApiFieldError = (field: string) => {
    setApiFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsUpdating(true);
    try {
      const res = await updateCustomerProfile(buildFormData());

      if (res.success) {
        setApiFieldErrors({});
        toast.success(res.message ?? 'Profile updated');
        await syncUserCookie(res.data?.user);
        router.refresh();
      } else {
        showProfileApiError(res);
      }
    } catch {
      /* network — server action already returns a message when possible */
    } finally {
      setIsUpdating(false);
    }
  };

  const savedAvatarUrl = profileAvatarUrl(profile?.avatar);
  const displayImageUrl = previewUrl ?? savedAvatarUrl;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      e.target.value = '';
      return;
    }
    if (!isImageFileSizeValid(file)) {
      toast.error(getImageFileTooLargeMessage());
      e.target.value = '';
      return;
    }
    if (!validate()) {
      toast.error('Please enter your name before uploading a photo');
      e.target.value = '';
      return;
    }

    if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setIsUploading(true);
    e.target.value = '';

    try {
      const res = await updateCustomerProfile(buildFormData(file));
      if (res.success) {
        setApiFieldErrors({});
        toast.success(res.message ?? 'Photo updated');
        await syncUserCookie(res.data?.user);
        setPreviewUrl(null);
        setTimeout(() => URL.revokeObjectURL(url), 0);
        router.refresh();
      } else {
        setPreviewUrl(null);
        setTimeout(() => URL.revokeObjectURL(url), 0);
        showProfileApiError(res);
      }
    } catch {
      setPreviewUrl(null);
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } finally {
      setIsUploading(false);
    }
  };

  if (!user) {
    return (
      <p className="text-sm text-muted-foreground">
        Could not load your profile. Please refresh the page.
      </p>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col items-center gap-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label="Upload profile photo"
          onChange={handlePhotoChange}
          disabled={isUploading}
        />
        <div className="group relative">
          <Dialog>
            <DialogTrigger asChild>
              <button
                type="button"
                className="relative rounded-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              >
                <Avatar className="size-28 rounded-full border-4 border-white bg-primary shadow-md">
                  {displayImageUrl ? (
                    <AvatarImage
                      src={displayImageUrl}
                      alt={name}
                      className="object-cover"
                    />
                  ) : null}
                  <AvatarFallback className="rounded-full bg-primary text-gray-300">
                    <User className="size-14" />
                  </AvatarFallback>
                </Avatar>
                {displayImageUrl ? (
                  <div className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                    <Eye className="size-8 text-white" />
                    <span className="sr-only">Preview photo</span>
                  </div>
                ) : null}
              </button>
            </DialogTrigger>
            <DialogContent className="aspect-square max-w-md overflow-hidden p-0">
              <DialogTitle className="sr-only">Profile photo preview</DialogTitle>
              <DialogDescription className="sr-only">
                Preview of your profile photo
              </DialogDescription>
              <div className="relative min-h-70 h-full w-full">
                {displayImageUrl ? (
                  <Image
                    src={displayImageUrl}
                    alt={name || 'Profile'}
                    fill
                    className="rounded-lg object-contain"
                    sizes="(max-width: 448px) 100vw, 448px"
                    unoptimized={displayImageUrl.startsWith('blob:')}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-lg bg-primary">
                    <User className="size-24 text-gray-300" />
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
        <Button
          type="button"
          variant="outline"
          className="rounded-md border-gray-300 bg-white text-black hover:bg-gray-50"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Upload className="size-4" aria-hidden />
          )}
          {isUploading ? 'Uploading…' : 'Change Photo'}
        </Button>
        {apiFieldErrors.avatar ? (
          <p className="text-sm text-red-500">{apiFieldErrors.avatar}</p>
        ) : null}
      </div>

      <form
        onSubmit={handleUpdate}
        className="space-y-4 sm:space-y-6"
        aria-busy={isUpdating}
      >
        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="min-w-0 space-y-2">
            <Label htmlFor="name">
              <span className="text-red-500">*</span> Name
            </Label>
            <Input
              id="name"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearApiFieldError('name');
              }}
              aria-invalid={Boolean(nameError || apiFieldErrors.name)}
            />
            {nameError ? (
              <p className="text-sm text-red-500">{nameError}</p>
            ) : apiFieldErrors.name ? (
              <p className="text-sm text-red-500">{apiFieldErrors.name}</p>
            ) : null}
          </div>

          <div className="min-w-0 space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearApiFieldError('email');
              }}
              aria-invalid={Boolean(apiFieldErrors.email)}
            />
            {apiFieldErrors.email ? (
              <p className="text-sm text-red-500">{apiFieldErrors.email}</p>
            ) : null}
          </div>

          <div className="min-w-0 space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              placeholder="e.g. 017xxxxxxxx"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clearApiFieldError('phone');
              }}
              aria-invalid={Boolean(apiFieldErrors.phone)}
            />
            {apiFieldErrors.phone ? (
              <p className="text-sm text-red-500">{apiFieldErrors.phone}</p>
            ) : null}
          </div>

          <div className="min-w-0 space-y-2">
            <Label htmlFor="date_of_birth">Date of birth</Label>
            <Input
              id="date_of_birth"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="w-full"
            />
          </div>

          <div className="min-w-0 space-y-2">
            <Label htmlFor="gender">Gender</Label>
            <Select
              id="gender"
              value={gender}
              invalid={Boolean(apiFieldErrors.gender)}
              placeholder="Select gender"
              options={toSelectOptions(GENDER_OPTIONS)}
              onValueChange={(value) => {
                setGender(value);
                clearApiFieldError('gender');
              }}
            />
            {apiFieldErrors.gender ? (
              <p className="text-sm text-red-500">{apiFieldErrors.gender}</p>
            ) : null}
          </div>

          <div className="min-w-0 space-y-2">
            <Label htmlFor="country">Country</Label>
            <Input
              id="country"
              placeholder="Country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="address">Address</Label>
          <Textarea
            id="address"
            placeholder="Enter full address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="min-h-24 resize-y"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="thana">Thana</Label>
            <Input
              id="thana"
              value={thana}
              onChange={(e) => setThana(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="district">District</Label>
            <Input
              id="district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="division">Division</Label>
            <Input
              id="division"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="postal_code">Postal code</Label>
            <Input
              id="postal_code"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={isUpdating || isUploading}
          className="w-full rounded-md py-3 text-base font-medium"
        >
          {isUpdating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Updating…
            </>
          ) : (
            'Update'
          )}
        </Button>
      </form>
    </div>
  );
}
