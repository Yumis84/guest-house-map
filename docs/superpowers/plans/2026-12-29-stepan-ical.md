# Stepan iCal Implementation Plan

**Goal:** Read-only busy nights for house_001.
**Architecture:** Dedicated secret-backed Supabase Edge GET endpoint, safe bounded parser, compact accessible card calendar. No data migration. Existing widget unaffected.
**Tech Stack:** Node test, Deno edge runtime, plain JS/CSS.
**Spec:** docs/superpowers/specs/2026-12-29-stepan-ical-design.md

- [ ] Test malformed/calendar recurrence and dates, cancellation, timezone, checkout exclusive, dedup and future horizon; implement `projectBusyNights`.
- [ ] Test fixed source/secret, only public projection, cache and fail closed; implement handler; configure secret separately, no repo credentials.
- [ ] Test card with synthetic HTTP response and failure, month nav, other houses no block; add component to card only for house_001.
- [ ] Verify actual source and deployed endpoint, confirm no private fields, check owner-approved production rollout with live HTML and mobile rendering.
