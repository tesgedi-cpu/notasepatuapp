// Cloudflare Worker: perantara antara aplikasi Nota Sepatu dan gateway WhatsApp Fonnte.
// Token Fonnte disimpan di sini (secret), bukan di aplikasi/browser.
//
// Variabel (Settings > Variables and Secrets di Cloudflare):
//   FONNTE_TOKEN  (secret) token perangkat dari dashboard Fonnte
//   KODE          (secret) kode rahasia bebas; isi sama di Pengaturan aplikasi
//   ALLOW_ORIGIN  (teks)   alamat aplikasi, mis. https://tesgedi-cpu.github.io
//
// Catatan: pengiriman file/gambar di Fonnte hanya tersedia di paket tertentu (lihat docs.fonnte.com).

export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOW_ORIGIN || '*',
      'Access-Control-Allow-Headers': 'X-Kode',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
    };
    const json = (obj, status) =>
      new Response(JSON.stringify(obj), {
        status,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });

    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return json({ status: false, reason: 'Metode tidak didukung' }, 405);
    if (!env.KODE || req.headers.get('X-Kode') !== env.KODE) {
      return json({ status: false, reason: 'Kode rahasia salah' }, 401);
    }
    if (!env.FONNTE_TOKEN) return json({ status: false, reason: 'FONNTE_TOKEN belum diatur' }, 500);

    let inc;
    try { inc = await req.formData(); } catch (e) { return json({ status: false, reason: 'Data tidak valid' }, 400); }

    const target = inc.get('target');
    if (!target || !/^\d{8,15}$/.test(String(target))) {
      return json({ status: false, reason: 'Nomor tujuan tidak valid' }, 400);
    }

    const out = new FormData();
    out.append('target', String(target));
    out.append('countryCode', '0'); // nomor sudah berawalan kode negara (62...)
    const message = inc.get('message');
    if (message) out.append('message', String(message));
    const file = inc.get('file');
    if (file && typeof file === 'object') out.append('file', file, file.name || 'nota.png');

    try {
      const r = await fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: { Authorization: env.FONNTE_TOKEN },
        body: out,
      });
      return new Response(await r.text(), {
        status: r.status,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    } catch (e) {
      return json({ status: false, reason: 'Gagal menghubungi Fonnte' }, 502);
    }
  },
};
