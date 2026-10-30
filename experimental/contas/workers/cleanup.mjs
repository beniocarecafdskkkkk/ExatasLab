/**
 * Expiration and data minimization for the experimental D1 database.
 * Call via a reviewed Cron Trigger; never perform destructive cleanup on public
 * databases or outside the dedicated pilot without approval.
 */
export async function cleanupAuthData(db,now=Math.floor(Date.now()/1000)){
  if(!db||!Number.isSafeInteger(now)||now<=0)throw new Error('Cleanup configuration invalid');
  const statements=[
    db.prepare('DELETE FROM auth_challenges WHERE expires<=?').bind(now),
    db.prepare('DELETE FROM auth_sessions WHERE expires<=?').bind(now),
    // Retain buckets for 24h, longer than the 1h window used by authentication.
    db.prepare('DELETE FROM auth_limits WHERE start<=?').bind(now-86400)
  ];
  return db.batch(statements);
}
