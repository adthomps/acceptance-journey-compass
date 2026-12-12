# Link SMB topics to the correct help pages

## Goal
Every place the app explains one of six topics points to the official Visa Acceptance for SMB help page the user picked.

| Topic | Official page |
|---|---|
| Pay by Link | .../payments-vassmb/pay-by-link-payments-vassmb/ |
| Subscriptions (replaces Automated Recurring Billing) | .../payments-vassmb/subscriptions-payments-vassmb/ |
| Invoicing | .../payments-vassmb/invoices-payments-vassmb/ |
| Saved customers (replaces Customer Information Manager / Token Management Service) | .../payments-customer-vassmb/overview-customers-vassmb/ |
| Account billing | .../billing-subscriptions/billing-vassmb/overview-billing-vassmb/ |
| Account user and administrator management | .../manage-accts-vassmb/user-management-manage-accts-vassmb/ |

## What changes for the user
1. Saved customer links (comparison rows, side-by-side, portal walkthrough, saved cards guide) open the Customers overview instead of the "Get started with customers" page.
2. Subscription, invoice and Pay by Link links open the topic page itself; section anchors (such as "Create subscriptions") stay only where they land on a real heading on that page.
3. Account billing gets a link for the first time: in the portal setup guide (account settings step) and on the Resources page under Merchant.
4. User management keeps its current page, and is added to any user or role step that still links only to the general hub.
5. Comparison rows for these topics show an "Official help" link to the same page, so the comparison, guides and walkthroughs never disagree.

## Technical details
- Add one `smbHelp` map in src/lib/migration/content.ts (keys: payByLink, subscriptions, invoices, customers, accountBilling, userManagement) and replace hard-coded URLs in side-by-side.ts, howto.ts, portal-walkthrough.ts and the resources list with it, so each link is edited in one place.
- Check each anchor against the fetched page headings; drop anchors that do not exist.
- Add a test in src/test/smb-links.test.ts: every source for these six topics uses its `smbHelp` URL, and no source uses get-started-customers-vassmb.
- Confirm all six URLs return 200, then check the Resources, Side by side and one walkthrough page in the preview.
- Save the six links to the existing SMB documentation memory.
