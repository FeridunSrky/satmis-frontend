import type {
  BodyPart,
  BodyPartCondition,
  BodyType,
  CurrencyType,
  FromWho,
  FuelType,
  GearType,
  ListingSort,
  ListingStatus,
  ReportReason,
  ReportStatus,
  Traction,
  VehicleCondition,
} from '@/shared/api/enums';

export interface ListingSummary {
  id: number;
  title: string;
  price: number;
  currency: CurrencyType;
  status: ListingStatus;
  createdAt: string;
  cityName: string;
  districtName: string;
  brandName: string;
  modelName: string;
  seriesName: string;
  modelYear: number;
  kilometer: number;
  fuelType: FuelType;
  gearType: GearType;
  coverImageUrl: string | null;
}

/** A row of the owner's own list; no other list says whether the sale is hidden. */
export interface OwnListingSummary extends ListingSummary {
  /** An admin hid the sale, so the listing cannot be relisted; always false unless SOLD. */
  saleHidden: boolean;
}

/** Paint / replacement state of every body panel; always all 13 parts. */
export type BodyPartConditions = Record<BodyPart, BodyPartCondition>;

export interface ListingVehicle {
  brandId: number;
  brandName: string;
  modelId: number;
  modelName: string;
  seriesId: number;
  seriesName: string;
  modelYear: number;
  kilometer: number;
  fuelType: FuelType;
  gearType: GearType;
  bodyType: BodyType | null;
  color: string | null;
  enginePower: number | null;
  engineCapacity: number | null;
  traction: Traction | null;
  vehicleCondition: VehicleCondition;
  fromWho: FromWho;
  hasDamageRecord: boolean;
  exchangeable: boolean;
  /** `null`: the seller did not say. */
  bodyParts: BodyPartConditions | null;
}

export interface ListingImage {
  id: number;
  url: string;
  displayOrder: number;
  cover: boolean;
}

export interface ListingDetail {
  id: number;
  /** Optimistic-locking version; sent back on update. */
  version: number;
  title: string;
  description: string | null;
  price: number;
  currency: CurrencyType;
  status: ListingStatus;
  /** Filled only while `status` is REJECTED; shown to the owner as plain text. */
  rejectionReason: string | null;
  /** Filled only while `status` is SOLD; only the owner and admins see a sold listing. */
  sale: ListingSale | null;
  viewCount: number;
  favoriteCount: number;
  favoritedByMe: boolean;
  createdAt: string;
  updatedAt: string;
  /** `phone` is only sent to signed-in viewers; `phoneVerified` is sent to everyone. */
  seller: {
    id: number;
    firstName: string;
    lastName: string;
    phone: string | null;
    phoneVerified: boolean;
  };
  location: { cityId: number; cityName: string; districtId: number; districtName: string };
  vehicle: ListingVehicle;
  images: ListingImage[];
}

export interface ListingSale {
  /** In the listing's currency. */
  salePrice: number;
  note: string | null;
  /** ISO-8601 UTC; when the server recorded the sale. */
  soldAt: string;
  /** True once an admin removed the sale from the sold vehicles page. */
  hidden: boolean;
}

/** POST /api/listings/{id}/sale. */
export interface MarkSoldRequest {
  salePrice: number;
  /** Trimmed by the backend; blank counts as no note. */
  note?: string;
  /** The detail's version; an outdated one is answered with 409. */
  version: number;
}

export interface ListingVehicleRequest {
  seriesId: number;
  modelYear: number;
  kilometer: number;
  fuelType: FuelType;
  gearType: GearType;
  bodyType?: BodyType;
  color?: string;
  enginePower?: number;
  engineCapacity?: number;
  traction?: Traction;
  vehicleCondition: VehicleCondition;
  fromWho: FromWho;
  hasDamageRecord: boolean;
  exchangeable: boolean;
  /** Left out when the seller does not say; on PUT that clears the stored value. */
  bodyParts?: BodyPartConditions;
}

export interface ListingRequest {
  /** Required on PUT only. */
  version?: number;
  title: string;
  description?: string;
  /** Sent as a string so decimal amounts are never rounded by floating point. */
  price: string;
  currency: CurrencyType;
  districtId: number;
  vehicle: ListingVehicleRequest;
  /** Display order; the first image is the cover. */
  imageIds: number[];
}

export type ImageContentType = 'image/jpeg' | 'image/png' | 'image/webp';

export interface ImageUploadRequest {
  contentType: ImageContentType;
  /** Exact size of the blob that will be PUT; the storage signature covers it. */
  sizeBytes: number;
}

export interface ImageUpload {
  id: number;
  /** Signed storage URL, not an API URL; it must never be logged. */
  uploadUrl: string;
  /** Must be sent on the PUT unchanged and without any other header. */
  uploadHeaders: Record<string, string>;
  expiresAt: string;
}

export interface UploadedImage {
  id: number;
  url: string;
}

export interface ChangeStatusRequest {
  status: ListingStatus;
}

/** Query parameters of GET /api/listings, named as the backend expects them. */
export interface ListingSearchQuery {
  /** Keyword, at most 100 characters; sent as typed apart from trimming. */
  q?: string;
  brandId?: number;
  modelId?: number;
  seriesId?: number;
  cityId?: number;
  districtId?: number;
  minPrice?: number;
  maxPrice?: number;
  currency?: CurrencyType;
  minYear?: number;
  maxYear?: number;
  maxKm?: number;
  fuelType?: FuelType;
  gearType?: GearType;
  bodyType?: BodyType;
  vehicleCondition?: VehicleCondition;
  fromWho?: FromWho;
  hasDamageRecord?: boolean;
  sort?: ListingSort;
  page: number;
  size: number;
}

export interface CreateReportRequest {
  reason: ReportReason;
  /** At most 1000 characters; required when `reason` is OTHER. */
  description?: string;
}

export interface ListingReport {
  id: number;
  listingId: number;
  reason: ReportReason;
  description: string | null;
  status: ReportStatus;
  /** ISO-8601 UTC. */
  createdAt: string;
}
