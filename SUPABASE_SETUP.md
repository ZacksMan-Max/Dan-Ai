# DAM AI Classroom — cloud setup

DAM's account and learner-data integration uses Supabase. The application is designed to work on the Supabase Free plan; free-plan limits and inactivity pauses still apply.

## 1. Create the Supabase project
1. Sign in at https://supabase.com and create a new project.
2. Choose a strong database password and keep it private.
3. Wait for the project to finish provisioning.

## 2. Create the protected tables
1. Open the project Dashboard → SQL Editor → New query.
2. Open supabase/schema.sql in this repository.
3. Paste the entire SQL file and run it.
4. Confirm that learner_profiles and learner_sync appear in Table Editor and that RLS is enabled for both.

The SQL creates profile and learner-data tables. Each row is restricted to the authenticated user whose ID owns that row.

## 3. Configure email/password authentication
1. Open Authentication → Sign In / Providers.
2. Enable Email.
3. For real-world use, configure a trusted SMTP sender in Authentication → SMTP Settings. Supabase's default sender is restricted to project-team email addresses and is not suitable for public student registration.
4. Keep email confirmation enabled when proper SMTP delivery is configured. For a private initial test only, you may temporarily disable confirmations, then re-enable after SMTP is working.
5. A no-cost SMTP option to evaluate is Brevo Free: its current plan lists up to 300 email sends per day with no time limit. Brevo requires an authenticated sending domain and a verified sender before SMTP use. In Brevo, create an SMTP key (not an API key), then configure Supabase with host smtp-relay.brevo.com, port 587, the Brevo SMTP login and SMTP key. Store these credentials only in Supabase's SMTP settings.
6. Configure the site URL and redirect URL to https://dam-ai-classroom.onrender.com.

Password reset and verification emails require working email delivery. Do not promise those flows to students until SMTP has been tested.

## 4. Connect the frontend to Supabase
In Supabase Dashboard → Project Settings → API, copy:
- Project URL
- Publishable key (or legacy anon/public key)

In Render → Static Site dam-ai-classroom → Environment, add:
- VITE_SUPABASE_URL = your Project URL
- VITE_SUPABASE_ANON_KEY = your publishable/anon key

Save changes and trigger a new frontend deploy.

Never use service_role, secret, or database-password values in VITE_* variables or frontend code. The public key is safe to expose only because the tables use Row Level Security.

## 5. Verify
1. Open DAM in a private/incognito browser window.
2. Create a student account with an email you can access.
3. Complete the learner profile.
4. Open notes, complete a lesson and submit an assignment.
5. Sign out, then sign back in.
6. Open the same account in a second browser/device and verify that the profile, notes, assignment and progress return.

## What synchronises in this first cloud release
- Learner profile, course and language
- Saved lesson notes
- Lesson and curriculum progress
- Assignment responses and DAM feedback
- Daily learning goal/time, notebook font and practice code

The initial sync stores a versioned learner-state document per user. This is deliberately simple for the first release; later we can split large records into dedicated tables and add conflict-aware multi-device merging.

## Free-plan constraints to understand
Supabase currently lists 500 MB database, 1 GB file storage, 5 GB egress and 50,000 monthly active users on its Free plan. Free projects can pause after a week of low activity. The built-in email sender is restricted to authorised addresses; configure custom SMTP for public students. Check the provider's current limits before launch.

## DAM guest testing mode and administrator robot image

Student access is currently in guest testing mode. Learners do not need to sign in, create an email/password account, or confirm an email address. Their learner profile and classroom progress are saved in the current browser only; they are not backed up or synced to other devices.

The Admin Portal is separate from learner access. The configured administrator email is `mareefatullah@gmail.com`. The frontend uses the Render variable `VITE_ADMIN_EMAIL`; the same address is added to the administrator allow-list by the SQL below.

1. In Supabase, open **SQL Editor** and run `supabase/admin_assets_setup.sql` from this repository. This creates the private admin allow-list, a public-read `dam-assets` image bucket, and upload/replace/delete policies restricted to the listed administrator.
2. In Supabase **Authentication → Users**, create the administrator user with the exact email `mareefatullah@gmail.com`. Set a strong password and mark the email as confirmed when creating the user in the dashboard. Do not enable public student sign-up for this testing phase.
3. Open the DAM website, choose **Menu → Admin Portal**, and sign in with that administrator email and password.
4. Upload a transparent-background PNG of the robot. The image is stored as `dam-assets/dam-robot.png` and replaces the built-in 3D robot in the registration screen and classroom.

Only a transparent PNG preserves the background-free appearance. JPEG files do not support transparency. The avatar upload is shared for all visitors, but changing the admin email requires updating both `VITE_ADMIN_EMAIL` in Render and the administrator entry in the SQL allow-list.
