# Gallery study

Choose **Explore in 3D** on the home page to load the room in place. **Open full gallery** carries the selected piece or view into the larger viewer. Each modelled record links to its position with `/gallery?work=<slug>`. The gallery also accepts `?wall=south`, `?view=plan` and `?view=ceiling`. Keep proposed renovations in separate studies so the existing arrangement stays available for comparison.

Open `/gallery` on the local site to rotate the cutaway, inspect a wall, select a work or switch between millimetres and inches. Choose **Ceiling** to look up at the round light and the vanity shades. The [coin guide](../collection/signage/coin-case.yaml) supplies the six rows at `/coins` and the 18 pieces in the [web model](../website/static/models/gallery.glb).

The working file at `output/private/gallery.blend` contains the original room scan, including adjoining space. Keep this file private. Enable the **Reference** collection in Blender to compare the geometry with the scan. The other collections separate architecture, fixtures, artworks, labels, lights and cameras. Four cameras cover the doorway, vanity, seated view and south wall. Save hand edits under a different filename before rebuilding.

## Survey basis

All dimensions in the [survey block](../collection/gallery.yaml) and [placement study](../collection/layout.yaml) are estimates. The original feet values remain as a record of the early plan. The website and Blender use the millimetre survey block. No physical measurements were inferred from the original frame dimensions.

The room GLB uses metres with Y up. Approximate interior planes are X = −1.82 m at the west wall, +0.53 m at the east window wall and +0.71 m above the door. Z runs from −0.72 m at the vanity to +0.72 m opposite. Floor and ceiling cluster near Y = −1.36 and +1.74 m. These rounded planes exclude the space beyond the entrance. The floor plan scale bar supports a similar footprint, but the east opening and window are unreliable there.

Blender uses the north-west floor corner as origin, +X east, −Y south and +Z up. The scan translates by (1.82, −0.72, 1.36) m after import. Orthographic views of the textured scan provided approximate display centres and outer bounds. For either long wall measure from the west. For the short walls measure from the north. Heights start at the finished floor.

The room shows the existing arrangement. *The Goldfinch* is unplaced. The wall finishes, blank labels and flat photo panels are stand-ins. The two specimen meshes retain their shape at a display scale. Coin sizes are illustrative. The east photograph and the pieces below the coin case need placement checks. The model does not establish door swing, clearances or mounting points.

### Fixtures and windows

The top and side views of the scan guided the oval undermount basin, two-lever faucet, toilet profile, paper holder and lights. The three flared shades are also visible in the reflection in IMG_0136. The granite pattern, hardware profiles and lighting are approximations. The faucet and bowl centres use the basin coordinates in the survey.

Window reveal depth runs outward from the finished wall to the inside face of the glass. The scan gives uneven returns near the glass. The model uses 180 mm west and 220 mm east with a 39 mm sill nose measured into the room. Negative projections in the layout place the sill frame, pendant and bust inside the recesses. The model retains the original interior wall planes.

## Verify and rebuild

1. Use the [fillable room sheet](../output/pdf/room-survey.pdf). Start with clear north and west spans and ceiling heights. Check the return and south span independently. Record both diagonals before assuming square corners.
2. Preserve raw readings separately. Update the survey, then revise frame sizes and centres from tape readings. Catalogue fields for actual object dimensions and verified positions are independent.
3. Run the commands below at the repository root with the three original GLBs in the ignored `bathroom_data_dump/` directory. The generator writes the web GLB before loading the private room reference. The public site builds from the exported GLB without Blender or the original scans.

```sh
uv run --python 3.11 --with bpy==4.5.3 --with pyyaml python model/build.py
uv run --with-requirements requirements.txt python placards/make_room_survey.py
cd website
npm run build
```

Check the wall views and refresh the home page preview at `website/static/img/gallery.png` after a layout change.
