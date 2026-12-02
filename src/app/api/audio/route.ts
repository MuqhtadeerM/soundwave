export async function GET(req: Request) {
  const upstream = await fetch(
    "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    { headers: { Range: req.headers.get("range") ?? "" } },
  );

  const headers = new Headers();
  for (const h of [
    "content-type",
    "content-length",
    "content-range",
    "accept-ranges",
  ]) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }

  return new Response(upstream.body, { status: upstream.status, headers });
}
