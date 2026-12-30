import { screen } from '@testing-library/react';
import { http as mockHttp, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';
import { apiUrl, server } from '@/test/server';

const SOLD_LINK = { name: 'Satışları gör' };
const FOR_SALE_LINK = { name: 'Araçlara göz at' };

describe('SideBannerLayout', () => {
  it('rightBanner_onListingsPage_leadsToSoldVehicles', async () => {
    server.use(mockHttp.get(apiUrl('/*'), () => HttpResponse.json({}, { status: 500 })));
    renderApp('/ilanlar');

    expect(await screen.findByRole('link', SOLD_LINK)).toHaveAttribute('href', '/satilmis-araclar');
    expect(screen.getByRole('link', { name: 'Aracını ilana koy' })).toHaveAttribute(
      'href',
      '/ilan-ver',
    );
  });

  it('rightBanner_onSoldVehiclesPage_leadsToListingsInstead', async () => {
    server.use(mockHttp.get(apiUrl('/*'), () => HttpResponse.json({}, { status: 500 })));
    renderApp('/satilmis-araclar');

    expect(await screen.findByRole('link', FOR_SALE_LINK)).toHaveAttribute('href', '/ilanlar');
    expect(screen.queryByRole('link', SOLD_LINK)).not.toBeInTheDocument();
  });
});
