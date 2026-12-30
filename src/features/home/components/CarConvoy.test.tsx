import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CarConvoy } from './CarConvoy';

describe('CarConvoy', () => {
  it('pauseButton_clickedTwice_stopsAndRestartsTheCars', async () => {
    const { container } = render(<CarConvoy />);
    const user = userEvent.setup();
    const convoy = container.querySelector('[data-paused]');
    expect(convoy).toHaveAttribute('data-paused', 'false');

    await user.click(screen.getByRole('button', { name: 'Araç geçişini durdur' }));
    expect(convoy).toHaveAttribute('data-paused', 'true');

    await user.click(screen.getByRole('button', { name: 'Araç geçişini başlat' }));
    expect(convoy).toHaveAttribute('data-paused', 'false');
  });

  it('cars_areDecorative_hiddenFromScreenReaders', () => {
    render(<CarConvoy />);

    expect(screen.queryAllByRole('img')).toHaveLength(0);
  });
});
