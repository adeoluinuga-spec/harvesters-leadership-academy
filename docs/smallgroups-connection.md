# Harvesters training connection

Both servers default to off. No access or training requirement changes when off. No shared database credentials. No background synchronisation.

Before a separate pilot, apply Smallgroups migration 20261218000200_academy.sql using npm run db:setup. Set matching server-only HARVESTERS_LINK_SECRET (at least 32 random bytes), ACADEMY_ALPHA_GROUP_ID (verified Group Alpha UUID), ACADEMY_COURSE_ID (the approved course UUID) on both services. Smallgroups also needs ACADEMY_ORIGIN (HTTPS origin without trailing slash). Academy uses its own Supabase service key. Keep HARVESTERS_LINK_ENABLED unset until the pilot is approved. Set it to true on both servers only for that rollout.

Use a verified Alpha learner with the same email and a Lead application in Smallgroups. In My account open Leadership Academy. In a signed-in Academy browser open /smallgroups-link and copy the short-lived code back. Confirm only the expected course certificate status appears on the application. Check an unapproved group is refused. Verify disconnect and retry. The code expires after five minutes and can be redeemed once. The status is a snapshot, refreshed by the applicant. Reviewers see a recheck prompt after 24 hours. Removing the certificate changes the next check. No automatic placement, sign-in sharing or role grants.

Disable both switches to hide the connection and stop requests. Stored links persist until disconnected. No production users were enrolled by this change.
