// Runs four times a day (see "schedules" in vercel.json). Supabase pauses a free
// project after a quiet week, and then the whole crew loses the shared data until
// someone resumes it by hand. One small read, a few times a day, prevents that.
//
// It only reads. It sends no passphrase, so row-level security answers with no
// rows. The schedule trigger makes this function private: it has no public address.
module.exports = async function keepAwakeHandler(request, response) {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("keep-awake: Supabase is not configured");
    response.status(500).json({ ok: false });
    return;
  }

  try {
    const answer = await fetch(`${supabaseUrl.replace(/\/+$/, "")}/rest/v1/rnmb_settings?select=*&limit=1`, {
      headers: { apikey: supabaseAnonKey },
      signal: AbortSignal.timeout(15000)
    });
    if (!answer.ok) throw new Error(`the database answered ${answer.status}`);
    console.log("keep-awake: the database answered");
    response.status(200).json({ ok: true });
  } catch (error) {
    // A 500 marks the run as failed in Vercel's schedule history.
    console.error(`keep-awake: ${error.message}`);
    response.status(500).json({ ok: false });
  }
};
