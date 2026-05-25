# Dr Jain's Skin Care Clinic

Premium responsive clinic website with automated appointment booking, admin operations, MongoDB persistence and WhatsApp notification integration.

## Stack

- Next.js App Router, React, TypeScript
- Tailwind CSS and Framer Motion
- Node.js API route handlers
- MongoDB with Mongoose
- JWT admin authentication
- Meta WhatsApp Cloud API or Twilio WhatsApp via environment switch
- CSV and PDF appointment exports

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and set at minimum:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/dr-jains-clinic
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_EMAIL=admin@drjainsclinic.com
ADMIN_PASSWORD=ChangeMeNow123!
WHATSAPP_PROVIDER=mock
```

3. Seed the first admin, default doctor and clinic settings:

```bash
npm run seed:admin
```

4. Run the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Core Routes

- `/` premium homepage
- `/about` doctor profile
- `/treatments` services
- `/booking` patient booking
- `/track` appointment tracking, cancellation and rescheduling
- `/contact` clinic details and map
- `/testimonials` testimonials
- `/admin` secure dashboard
- `/admin/login` admin login

## API Architecture

- `POST /api/appointments` creates a booking
- `GET /api/appointments/availability?date=YYYY-MM-DD&doctorId=...` returns live slots
- `GET /api/appointments/track?phone=...&appointmentId=...` tracks appointments
- `POST /api/appointments/[id]/cancel` cancels an appointment after phone verification
- `POST /api/appointments/[id]/reschedule` reschedules after phone verification
- `GET /api/admin/appointments` lists daily appointments
- `PATCH /api/admin/appointments/[id]/status` updates appointment status
- `GET /api/admin/appointments/export?format=csv|pdf` exports appointments
- `GET/PUT /api/admin/settings` manages timings, slot duration, holidays and pause state
- `GET/POST /api/admin/doctors` manages doctors
- `GET /api/admin/notifications` shows WhatsApp logs
- `POST /api/cron/reminders` sends upcoming appointment reminders with `Authorization: Bearer CRON_SECRET`

## Slot Consistency

The booking algorithm uses `SlotLock` documents keyed by `doctorId:date:start`. MongoDB unique indexes prevent duplicate slot reservation across devices. The service reserves the earliest available slot, creates an appointment number from an atomic counter, confirms the lock, and logs WhatsApp delivery.

## Database Models

- `Admin`: secure dashboard users
- `User`: patient profile keyed by normalized phone number
- `Doctor`: provider profiles and active status
- `ClinicSettings`: timings, duration, holidays, pause state, address and reminder window
- `Appointment`: patient details, appointment ID, token, queue position, status and reschedule history
- `SlotLock`: real-time duplicate-booking prevention
- `AppointmentCounter`: per-doctor daily token sequence
- `Notification`: WhatsApp/SMS/email delivery logs

## WhatsApp Setup

Set `WHATSAPP_PROVIDER=meta` for Meta WhatsApp Cloud API:

```bash
META_WHATSAPP_TOKEN=...
META_WHATSAPP_PHONE_NUMBER_ID=...
META_WHATSAPP_API_VERSION=v20.0
```

Set `WHATSAPP_PROVIDER=twilio` for Twilio WhatsApp:

```bash
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

Use `WHATSAPP_PROVIDER=mock` in development. Messages are logged in MongoDB without sending externally.

## Deployment

1. Provision MongoDB Atlas or a managed MongoDB instance.
2. Deploy to Vercel, Render or any Node-compatible host.
3. Add all environment variables from `.env.example`.
4. Run `npm run seed:admin` once against production.
5. Configure a cron job to call `POST /api/cron/reminders` every 5-10 minutes with the `CRON_SECRET` bearer token.
6. Set `NEXT_PUBLIC_SITE_URL` to the production URL.

For production, rotate `JWT_SECRET`, change the seeded admin password, and configure real clinic address, map link and WhatsApp credentials in the admin dashboard.
