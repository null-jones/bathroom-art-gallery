# Collection records

Every work in the collection is one YAML file in `objects/`. The website and the
placard generator both read these files, so a work is catalogued once.

The full field reference, the accession-number scheme and the category list are
in the [cataloguing standards](../website/docs/cataloguing.md).

Use the [illustrated inventory](INVENTORY.md) to match the December survey to
records, check open questions and plan reshoots. The website includes drafts.
Keep raw scans, originals and private notes outside the public catalogue.
If only the wall is known, leave `along_ft` null. The map lists the record under
that wall until a centre position is entered.

## Adding a work

1. Copy `objects/_template.yaml` to `objects/<slug>.yaml`. The slug becomes the
   web address (`/collection/<slug>`), so keep it short and never change it once
   a placard with a QR code has been printed.
2. Fill in what you know. Leave unknown values as `null`; never guess.
3. Put the photograph in `website/static/img/collection/` and name it in `image`.
4. Assign an accession number (`YYYY.N.N`) when the work formally enters the
   collection.
5. Print the placard: `python placards/make_placards.py <slug>`.

Files in this folder:

| File | Contents |
| --- | --- |
| `site.yaml` | Public site address, used for QR codes |
| `categories.yaml` | Collection categories and their light-sensitivity class |
| `gallery.yaml` | Gallery dimensions and walls, used by the gallery map |
| `layout.yaml` | Provisional display sizes and centres for the [3D study](../model/README.md) |
| `objects/*.yaml` | One record per work |
| `signage/` | Exhibit text and contextual images excluded from the catalogue and object placards |
| `exhibitions/*.yaml` | Temporary exhibitions |
