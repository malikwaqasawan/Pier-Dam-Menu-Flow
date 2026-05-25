export interface LocationDto {
  id: string;
  name: string;
  timezone: string;
  addressLine: string | null;
}

export interface MoneyDto {
  amount: number;
  currency: string;
}

export interface VariationDto {
  id: string;
  name: string;
  price: MoneyDto | null;
}

export interface CategoryDto {
  id: string;
  name: string;
  isAvailableNow: boolean;
  scheduleLabel: string | null;
}

export interface MenuItemDto {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  categoryIds: string[];
  variations: VariationDto[];
  displayPrice: MoneyDto | null;
  isAvailableNow: boolean;
  scheduleLabel: string | null;
  isOrderable: boolean;
}

export interface CatalogResponseDto {
  categories: CategoryDto[];
  items: MenuItemDto[];
  locationTimezone: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
  };
  retryAfterMs?: number;
}
