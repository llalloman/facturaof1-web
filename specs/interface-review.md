# FacturaOF1 interface review

## Scope
Review the app as a product UI: navigation, task hierarchy, feedback, responsive layout, forms, errors, accessibility and cross-product links. Keep ERP operations separate from Firmador workflows.

## Current evidence
The invoice-from-sale flow was changed to distinguish a created invoice with pending SRI delivery from a rejected invoice. Other app flows have not yet been visually reviewed in this change.

## Review checklist
- Source review 11 Dec 2026: grouped navigation, favorites, search, responsive sidebar and role dashboards already exist. Added labels to collapse/expand buttons, titles to collapsed route icons, group expanded state, and mobile sidebar closing on internal navigation.
- Live authenticated desktop/mobile review remains pending. Prioritize dashboard density, invoice status wording, empty/error states, focus handling in collapsed groups, and narrow-screen forms.
- [ ] Compare the desktop and mobile navigation hierarchy against frequent tasks.
- [ ] Verify create, reload and edit flows for key ERP screens.
- [ ] Check loading, empty, error and success states.
- [ ] Check keyboard access, focus, labels and contrast.
- [ ] Review wording of invoice status and retry actions.
- [ ] Record screenshots and route-level findings before design changes.
