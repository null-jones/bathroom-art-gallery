# The J&W Collection gallery project

**Next step** — Review the existing scans and photographs before arranging another capture session. Use *Radishes* to test the workflow from catalogue entry to virtual installation.

Tick items as they are verified. Add a dated note under Decisions for each agreed choice. Keep measurements and object facts in the [catalogue](collection/README.md) so the website and placards share the same records. An unchecked box means verification is pending.

## 1. Review what we have

- [ ] Inspect the local `bathroom_data_dump/` folder. Identify the subject and scale of `12_19_2026.glb`, review both Fossil GLBs and match photos to walls or objects. List missing views before reshooting.
- [ ] Choose a private, backed-up home for scans, original photos, condition reports and provenance documents. Keep raw captures out of public Git history. Review reflections, location metadata and personal details before publishing derivatives.
- [ ] Review the local `brand/explorations/` studies alongside the [brand standards](website/docs/brand.mdx). Shortlist two or three combinations of wall colour, trim, frame finishes and placard design to test in the room.

## 2. Survey the powder room

Start with the iPhone 15 Pro Max and a tape measure. The [gallery plan](collection/gallery.yaml) currently estimates 8 × 5 ft with a 9 ft ceiling. Treat these as provisional.

- [ ] Photograph the room as found from the doorway, then each wall straight on, the floor and ceiling. Record daylight only, vanity only where possible, all lights on and evening conditions. Note bulbs and fixture settings.
- [ ] If coverage is missing, clear clutter, cover the mirror temporarily and use [Polycam Space Mode](https://learn.poly.cam/hc/en-us/articles/36655587097620-How-to-Use-Space-Mode-with-LiDAR-enabled-devices). Move slowly at several heights. Check corners, window recesses, the entrance and beneath the vanity. Save the original capture, textured mesh and available floor plans. Check export options before paying.
- [ ] Measure all four walls, both diagonals and ceiling height at several points. Record raw measurements in mm. Check the mesh scale against at least two measured spans in different directions.
- [ ] Measure openings, trim, sill heights, entrance recess, door swing, baseboards, vanity, toilet, mirror, switches, outlets, accessories, light centres and fan. Include projections into the room.
- [ ] Reconcile discrepancies and update the gallery YAML in its existing feet units. Keep detailed survey notes with the source captures.

For each feature record wall, distance to near edge, width, bottom height above finished floor, height and depth. Measure north and south walls from the west end, east and west walls from the north end. Catalogue artwork positions use the **centre** along the wall.

## 3. Pilot one framed work

- [ ] Re-measure [Radishes](collection/objects/radishes.yaml) to resolve the height and width discrepancy. Record height × width × depth for the outer frame, the visible opening and the work itself where accessible. Leave hidden dimensions unknown.
- [ ] Record frame profile, finish, mat borders, glazing, weight if known, hardware and hanging points measured from the top and left as viewed from the front. For wire, measure under hanging tension.
- [ ] Set the main 1× camera parallel to the work on a tripod. Use two diffused lights at about 45°, flash off and a timer. Take a separate ruler and grey card or colour chart exposure. Use ProRAW Max when available.
- [ ] Capture framed front, artwork detail, reverse, signature or labels, frame corner, side profile, stitching and condition details. Check sharpness, glare and colour before packing up. Crop the visible artwork from the best front view if needed.
- [ ] Archive originals by accession number, using the stable slug until assigned. Separate photography, model, condition and documentation files. Save a corrected master and a smaller website image with alt text.
- [ ] Review the [record template](collection/objects/_template.yaml) against the pilot. Agree fields for frame, sight size, installation offsets, digital assets and dated condition assessments. Keep new measurements in mm with explicit units and preserve existing dimensions and location fields.
- [ ] Verify the catalogue entry, website image and printed placard against the physical work.

## 4. Build and validate the digital twin

- [ ] Import the survey mesh into Blender as a reference. Build editable walls, openings, trim and fixtures at measured scale. Keep reference, architecture, fixtures, artworks, placards, lights and cameras in separate collections.
- [ ] Apply the corrected photograph to a measured frame model with separate glazing. Place *Radishes* and its placard on the south wall as a trial. Keep proposed placements separate from confirmed catalogue locations.
- [ ] Reproduce current finishes and lighting. Save doorway, vanity, seated and south-wall views. Compare renders with matching photographs and correct scale, sightlines and reflections before testing designs.

**Pilot complete when** the virtual frame matches its measured size, the placard fits, and the model yields hanging points that can be checked with a paper template on the wall.

## 5. Complete the collection

Track each milestone with a date or a link. Use “pending” until verified and add rows for newly identified objects.

| Work | Record and dimensions | Photos and condition | Model checked | Placement confirmed |
| --- | --- | --- | --- | --- |
| [Radishes](collection/objects/radishes.yaml) | Pending | Pending | Pending | Pending |
| [Sailboats](collection/objects/sailboats.yaml) | Pending | Pending | Pending | Pending |
| [Soothing](collection/objects/soothing.yaml) | Pending | Pending | Pending | Pending |
| [Acrylic Pour](collection/objects/acrylic-pour.yaml) | Pending | Pending | Pending | Pending |

- [ ] Reconcile the physical inventory with the [cataloguing standards](website/docs/cataloguing.md). Repeat the pilot for flat works.
- [ ] For dimensional objects, try photogrammetry with a stationary subject, diffuse lighting and 60–120 overlapping photos across three elevations. Inspect holes and surface detail, check against measured dimensions and export a textured GLB. Model transparent or reflective parts manually if needed.

## 6. Choose the design and install

- [ ] Compare the shortlisted palettes, single rows and grouped hangs from the same cameras. Start with a 57 in centre for each work or group per the [display standards](website/docs/display.md).
- [ ] Test daylight, vanity lighting and proposed picture lights. Check glare in glass and the mirror, door clearance, placard readability and splash exposure.
- [ ] Verify paint samples in the room by day and night. Measure lux at artwork surfaces against the [lighting limits](website/docs/lighting.md), especially for textiles near windows.
- [ ] Record the chosen palette, layout and lighting. Generate wall elevations and mounting coordinates, test with full-size paper templates, then verify installed locations and photograph the finished exhibition.

Later options include an interactive Three.js gallery, archived exhibition layouts and a private layout editor.

## Decisions

| Date | Decision and rationale | Supporting file or measurement |
| --- | --- | --- |
