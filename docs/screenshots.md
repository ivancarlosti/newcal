# Screenshots

The screenshots in `docs/screenshots/` are real captures of a running New Cal
instance, not mockups. They are taken from the Docker image with the repository's
demo seed data (`scripts/seed.ts`), which uses the reserved `example.com` domain
and fictional names such as `Pro Example`.

## Main screens

| Screen | Light | Dark |
| --- | --- | --- |
| Event types | `light-event-types.png` | `dark-event-types.png` |
| Bookings | `light-bookings.png` | `dark-bookings.png` |
| Availability | `light-availability.png` | `dark-availability.png` |
| App store | `light-apps.png` | `dark-apps.png` |
| Public booking page | `light-booking-page.png` | `dark-booking-page.png` |

Every image is linked from the [README](../README.md#screenshots).

## Capturing them again

1. Start the stack from `docker/` with the image built from this commit.
2. Run the demo seed inside the app container:

   ```bash
   docker compose exec -T newcal sh -lc \
     'cd /calcom && node_modules/.bin/ts-node --transpile-only ./scripts/seed.ts'
   ```

3. Sign in as `pro@example.com` with the demo password `pro` and open the screens
   listed above.
4. For the dark captures set the app theme to **Dark** in
   **Settings → Appearance** (and the booking theme to **Dark** for the public
   page), or use the browser's saved `app-theme` preference.
5. Use demo data only. Do not capture a real e-mail address, token, customer
   record or internal hostname. Crop or retake if any of those end up in frame.
6. Update both the image files and the [README](../README.md#screenshots) when a
   screen changes.
