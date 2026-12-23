import type { ListingDetail, ListingSummary } from '@/features/listings/types';
import { http } from '@/shared/api/http';
import type { PageResponse } from '@/shared/api/types';
import type { AdminListingQuery, ApproveListingRequest, RejectListingRequest } from '../types';

export async function getAdminListings(
  query: AdminListingQuery,
): Promise<PageResponse<ListingSummary>> {
  const response = await http.get<PageResponse<ListingSummary>>('/admin/listings', {
    params: query,
  });
  return response.data;
}

export async function getAdminListing(listingId: number): Promise<ListingDetail> {
  const response = await http.get<ListingDetail>(`/admin/listings/${listingId}`);
  return response.data;
}

export async function approveListing(
  listingId: number,
  request: ApproveListingRequest,
): Promise<ListingDetail> {
  const response = await http.post<ListingDetail>(`/admin/listings/${listingId}/approve`, request);
  return response.data;
}

export async function rejectListing(
  listingId: number,
  request: RejectListingRequest,
): Promise<ListingDetail> {
  const response = await http.post<ListingDetail>(`/admin/listings/${listingId}/reject`, request);
  return response.data;
}

/** Removes the sale from the sold vehicles page; the listing stays SOLD. */
export async function hideSoldVehicle(listingId: number): Promise<ListingDetail> {
  const response = await http.post<ListingDetail>(`/admin/sold-vehicles/${listingId}/hide`);
  return response.data;
}

/** Puts a hidden sale back on the sold vehicles page with its original price and date. */
export async function unhideSoldVehicle(listingId: number): Promise<ListingDetail> {
  const response = await http.post<ListingDetail>(`/admin/sold-vehicles/${listingId}/unhide`);
  return response.data;
}
