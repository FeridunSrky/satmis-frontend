// Backend enum values (see /v3/api-docs). Kept as arrays so Zod schemas and selects share them.
export const CURRENCIES = ['TRY', 'USD', 'EUR'] as const;
export const LISTING_STATUSES = [
  'PENDING_APPROVAL',
  'ACTIVE',
  'PASSIVE',
  'SOLD',
  'REJECTED',
] as const;
export const FUEL_TYPES = ['GASOLINE', 'DIESEL', 'LPG', 'HYBRID', 'ELECTRIC'] as const;
export const GEAR_TYPES = ['MANUAL', 'AUTOMATIC', 'SEMI_AUTOMATIC'] as const;
export const BODY_TYPE_VALUES = [
  'SEDAN',
  'HATCHBACK',
  'SUV',
  'STATION_WAGON',
  'COUPE',
  'CABRIO',
  'PICKUP',
  'MPV',
] as const;
export const TRACTIONS = ['FWD', 'RWD', 'AWD'] as const;
export const VEHICLE_CONDITIONS = ['NEW', 'USED'] as const;
export const FROM_WHO_VALUES = ['OWNER', 'GALLERY', 'AUTHORIZED_DEALER'] as const;
export const REPORT_REASONS = [
  'FAKE_OR_MISLEADING',
  'FRAUD_SUSPECTED',
  'WRONG_INFO',
  'INAPPROPRIATE_CONTENT',
  'ALREADY_SOLD',
  'OTHER',
] as const;
export const REPORT_STATUSES = ['OPEN', 'DISMISSED', 'ACTION_TAKEN'] as const;
export const COMMENT_STATUSES = ['PENDING_APPROVAL', 'APPROVED', 'REJECTED'] as const;
// Ordered as the backend returns them: front to back, then the left side, then the right side
export const BODY_PARTS = [
  'FRONT_BUMPER',
  'HOOD',
  'ROOF',
  'TRUNK_LID',
  'REAR_BUMPER',
  'LEFT_FRONT_FENDER',
  'LEFT_FRONT_DOOR',
  'LEFT_REAR_DOOR',
  'LEFT_REAR_FENDER',
  'RIGHT_FRONT_FENDER',
  'RIGHT_FRONT_DOOR',
  'RIGHT_REAR_DOOR',
  'RIGHT_REAR_FENDER',
] as const;
export const BODY_PART_CONDITIONS = ['ORIGINAL', 'LOCALLY_PAINTED', 'PAINTED', 'REPLACED'] as const;
export const LISTING_SORTS = [
  'NEWEST',
  'OLDEST',
  'PRICE_ASC',
  'PRICE_DESC',
  'YEAR_DESC',
  'YEAR_ASC',
  'KM_ASC',
  'KM_DESC',
] as const;

export type CurrencyType = (typeof CURRENCIES)[number];
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export type FuelType = (typeof FUEL_TYPES)[number];
export type GearType = (typeof GEAR_TYPES)[number];
export type BodyType = (typeof BODY_TYPE_VALUES)[number];
export type Traction = (typeof TRACTIONS)[number];
export type VehicleCondition = (typeof VEHICLE_CONDITIONS)[number];
export type FromWho = (typeof FROM_WHO_VALUES)[number];
export type ReportReason = (typeof REPORT_REASONS)[number];
export type ReportStatus = (typeof REPORT_STATUSES)[number];
export type CommentStatus = (typeof COMMENT_STATUSES)[number];
export type BodyPart = (typeof BODY_PARTS)[number];
export type BodyPartCondition = (typeof BODY_PART_CONDITIONS)[number];
export type ListingSort = (typeof LISTING_SORTS)[number];
/**
 * Same values as ListingSort, so the search URL parsing is shared; on the sold vehicles page
 * NEWEST/OLDEST order by sale date and PRICE_* by sale price.
 */
export type SoldVehicleSort = ListingSort;
