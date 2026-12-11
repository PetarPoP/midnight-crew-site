# Prebacivanje na drugi Cloudflare račun

Ovo su koraci za seljenje stranice i CMS-a na novi Cloudflare račun. Podaci se pritom ne gube: narudžbe, prijave dolaska, poruke iz garaže, sav sadržaj CMS-a i slike.

Na Cloudflareu postoje ove stvari:

| Što | Ime | Gdje se koristi |
| --- | --- | --- |
| Worker stranice | `midnight-crew-site` | ovaj repo, gradi se iz GitHuba |
| D1 baza stranice | `midnight-crew` | narudžbe, "Dolazim", poruke iz garaže (koristi je i CMS) |
| Worker CMS-a | `midnight-crew-cms` | deploya se s računala |
| D1 baza CMS-a | `midnight-crew-cms` | sav sadržaj iz admina |
| R2 bucket | `midnight-crew-media` | slike učitane u CMS |

Nove adrese:

- Stranica će biti na `https://midnight-crew-site.<poddomena novog računa>.workers.dev`.
- CMS će biti na `https://midnight-crew-cms.<poddomena>.workers.dev`.
- Poddomenu vidiš u novom računu pod **Workers & Pages** (desno, "Subdomain").

Naredbe su za PowerShell na Windowsu. Pokreni ih iz mape `midnight-crew-cms` na računalu, jer tamo je već instaliran `wrangler`.

## 1. Sigurnosna kopija na starom računu

```powershell
npx wrangler login                      # prijava u STARI račun
mkdir backup
npx wrangler d1 export midnight-crew --remote --output backup/site.sql
npx wrangler d1 export midnight-crew-cms --remote --output backup/cms.sql
```

Prepiši i vrijednosti secreta, jer ih Cloudflare ne zna pokazati, a trebat će na novom računu. Popis je ispod, u koracima 4 i 5.

## 2. Baze i bucket na novom računu

```powershell
npx wrangler logout
npx wrangler login                      # prijava u NOVI račun
npx wrangler d1 create midnight-crew
npx wrangler d1 create midnight-crew-cms
npx wrangler r2 bucket create midnight-crew-media
npx wrangler d1 execute midnight-crew --remote --file backup/site.sql
npx wrangler d1 execute midnight-crew-cms --remote --file backup/cms.sql
```

`d1 create` ispiše `database_id` za svaku bazu. Zapiši oba.

## 3. Slike (R2)

Najlakše je preko Cloudflareovog alata za seljenje podataka:

1. **Na starom računu:** R2 → **Manage R2 API Tokens** → napravi token s pravom **Object Read only** za `midnight-crew-media`. Zapiši Access Key ID i Secret Access Key.
2. **Na novom računu:** R2 → **Data Migration** → **Migrate files**.
   - Izvor: **S3-compatible storage**.
   - Endpoint: `https://<ID starog računa>.r2.cloudflarestorage.com`.
   - Bucket: `midnight-crew-media`, s ključevima iz prvog koraka.
   - Odredište: novi `midnight-crew-media`.
3. Kad završi, obriši token na starom računu.

## 4. Stranica (ovaj repo)

1. **Nova baza u kodu.** U `wrangler.jsonc` zamijeni `database_id` novim id-em baze `midnight-crew`, pa commitaj i pushaj na `main`.
2. **Ugasi build na starom računu.** Na starom računu odspoji GitHub od Workera, da se isti push ne gradi na oba računa: Workers & Pages → `midnight-crew-site` → Settings → Builds → Disconnect.
3. **Spoji repo na novom računu.** Workers & Pages → **Create** → **Import a repository** → `PetarPoP/midnight-crew-site`.
   - Prvi put treba spojiti GitHub i dati pristup repou.
   - Build command: `npm run build`.
   - Deploy command: `npx wrangler deploy`.
   - Grana: `main`.
4. **Build varijable.** Settings → Build → **Variables and secrets** (popis je i u `.env.example`):
   - `PUBLIC_SITE_URL` = nova adresa stranice, bez `/` na kraju.
   - `PUBLIC_CMS_URL` = nova adresa CMS-a.
   - `PUBLIC_GOOGLE_SITE_VERIFICATION` i `PUBLIC_BING_SITE_VERIFICATION`: vidi korak 7.
5. **Secreti Workera.** Settings → **Variables and Secrets**, kao Secret. Upiši one koje si imao:
   - `RESEND_API_KEY`, `MAIL_TO`, `MAIL_FROM`
   - `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`
   - `NOTIFY_WEBHOOK`
   - `IP_SALT`: novi, bilo koji dug nasumičan tekst.
6. **Deploy hook.** Settings → Builds → **Deploy hooks** → napravi hook za `main` i kopiraj URL. Treba za CMS.
7. Pokreni build (Deployments → Retry/Deploy) i otvori novu adresu.

## 5. CMS (na računalu, mapa `midnight-crew-cms`)

1. U `wrangler.jsonc` CMS-a upiši tri vrijednosti:
   - `D1` → `database_id`: novi id baze `midnight-crew-cms`.
   - `ORDERS` → `database_id`: novi id baze `midnight-crew`, iste kao u stranici.
   - `vars.FRONTEND_URL`: nova adresa stranice.
2. Deploy i secreti:

   ```powershell
   npm run deploy
   npx wrangler secret put PAYLOAD_SECRET -c wrangler.jsonc
   npx wrangler secret put REBUILD_WEBHOOK_URL -c wrangler.jsonc
   ```

   - **`PAYLOAD_SECRET`:** sad je postavljen probni, pa je ovo prilika za pravi. Upiši dug nasumičan tekst. Nakon promjene svi se moraju ponovo prijaviti u admin.
   - **`REBUILD_WEBHOOK_URL`:** zalijepi deploy hook iz koraka 4.
3. U adminu: **Postavke** → **Postavke stranice** → **Adresa stranice** → nova adresa stranice.

## 6. Provjera

- Naslovnica, Garaža i Shop rade, a slike auta se vide.
- `/admin` na stranici vodi na novi CMS. Prijava radi s istim mailom i lozinkom.
- Spremi nešto u CMS-u. Za par minuta promjena je na stranici, a u Deploymentsu se vidi novi build.
- Probna narudžba stiže na Telegram/mail i vidi se u CMS-u pod "Narudžbe i poruke".
- `/sitemap.xml` i `/robots.txt` pokazuju novu adresu.

Kad sve radi, na starom računu obriši oba Workera, obje D1 baze i bucket.

## 7. Google Search Console i Bing Webmaster Tools

Napravi ovo na **novoj** adresi, nakon seljenja, jer Google i Bing provjeravaju točnu adresu.

**Google:**

1. Otvori https://search.google.com/search-console → **Add property** → **URL prefix** → nova adresa stranice.
2. Odaberi **HTML tag** i kopiraj samo vrijednost iz `content="…"`.
3. Na Cloudflareu je upiši kao build varijablu `PUBLIC_GOOGLE_SITE_VERIFICATION`, pa pokreni novi build.
4. Kad build prođe, u Search Consoleu stisni **Verify**.
5. **Sitemaps** → upiši `sitemap.xml` → Submit.

**Bing:**

1. Otvori https://www.bing.com/webmasters → **Import from Google Search Console**. Tako preuzme stranicu i sitemap, bez posebne provjere.
2. Ako ne želiš uvoz, dodaj stranicu ručno: **Meta tag** → vrijednost upiši kao `PUBLIC_BING_SITE_VERIFICATION` → novi build → Verify. Zatim pod **Sitemaps** dodaj `<adresa>/sitemap.xml`.

**Vlastita domena:** ako kasnije kupiš domenu (npr. `midnightcrew.ba`), dodaj je u Workeru pod Settings → Domains & Routes, a u postavkama domene uključi SSL/TLS → Edge Certificates → **Always Use HTTPS** (Worker preusmjerava samo stranice, ne i slike i druge statičke datoteke). Zatim promijeni `PUBLIC_SITE_URL` i dodaj domenu u Search Console kao novu stranicu.
