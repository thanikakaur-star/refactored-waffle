# HealthProcure Intel pages (closed)

These pages are no longer served. They were the B2B front door, docs, products, blog,
programmatic tender pages, changelog, support, supplier policies and the analytics dashboard.
Their URLs now redirect to the Kaur Care home page. The API (`/api/v1/...`) and Stripe
webhooks are unchanged.

To restore a page, move it back into `public/` (or `dashboard/`) and re-add its route in
`src/server.ts`. The generators for blog and tender pages are in `scripts/`; they write
to `public/blog` and `public/tenders`, so point them at this folder or move them back first.
