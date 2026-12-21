# Website quote and support tickets

The redesigned Digital Corsage form submits the `quote` topic to the existing
contact endpoint. With ticket delivery configured, product support and quotes
go to the same Sugarat Tawk.to inbox with `[SUPPORT]` and `[QUOTE]` subjects.
The browser does not receive the forwarding address or email credential.
Custom Orders (the floating launcher and the corporate page) uses the
`corporate-quote` topic and the `[QUOTE] Custom Studio` subject. The backend
calculates the V3 estimate from quantities and engraving, not from an amount
provided by the browser. Email is required; phone or WhatsApp is optional.
The three Collaborate proposals also go to this inbox with the respective
`[PARTNERSHIP] Designer`, `[PARTNERSHIP] Creator` and `[PARTNERSHIP] Brand`
subjects. General contact, press and privacy topics are not included.

Configure `TAWK_TICKET_EMAIL` with the Sugarat property's forwarding address,
`RESEND_API_KEY` with a send-only key, and `EMAIL_FROM` with a verified sender
on the server. The contact endpoint requires persistent database storage and
the `0003_ticket_delivery.sql` migration. The Vercel handler can use Cloudflare
D1 with the server configuration in [the launch checklist](redesign-launch.md).
It does not provision a database; local SQLite is only for preview and testing.

The response acknowledges that the mail service accepted the request, not that
Tawk.to has created a ticket. Retries use the stored submission and the same
mail idempotency key. There is no Tawk.to webhook or customer-facing ticket ID.
After wiring a verified sender, submit a synthetic quote and support request.
Also submit a Custom Studio request with a controlled email address on Preview.
Confirm each subject in Tawk.to and test that replies reach the intended
customer inbox: forwarded form messages use a service From address and a
customer Reply-To; do not assume Tawk.to honors Reply-To.

## Simplified Creator application

Creator applications collect name, email and a profile URL, plus optional interest
choices. Profiles accept either a full URL or a supported platform and handle.
The ticket message includes the normalized profile, interests, source (`aws` or
`website`) and optional validated `rep` tag. The existing
`[PARTNERSHIP] Creator · Style or play with the Button` subject and forwarding
inbox are unchanged. Each application sends one ticket email. The applicant
receives an on-page confirmation only; no applicant email, receipt migration
or scheduled retry task is used. Other forms retain their existing behavior.
