# Product Requirements Document (PRD): KotobaPath (Web App Belajar Bahasa Jepang Interaktif: Zero to JLPT N4)

| Atribut Dokumen | Detail |
| :--- | :--- |
| **Versi Dokumen** | v4.0 (Complete Unified PRD — Zero to JLPT N4) |
| **Target Kurikulum** | Zero (Buta Aksara) $\rightarrow$ Hiragana $\rightarrow$ Katakana $\rightarrow$ *Minna no Nihongo I* (JLPT N5, Bab 1–25) $\rightarrow$ *Minna no Nihongo II* (JLPT N4, Bab 26–50) |
| **Platform** | Web App Responsif (Desktop & Mobile Browser) |
| **Gaya Interaksi** | *Clean, fast, controllable interactive drill* ala **Tofugu Kana Quiz** (bukan *game* yang ramai/berisik), dipadukan dengan materi terstruktur & *learning path* |
| **Akses & Onboarding** | Langsung masuk sebagai **Guest** di awal + **Onboarding singkat (3 langkah)** + disiapkan **Sign In & Sync** untuk fase berikutnya |

---

## 1. Latar Belakang, Visi & Proposisi Nilai

### 1.1. Masalah yang Diselesaikan
* **Kurangnya Struktur pada Aplikasi Gamifikasi Umum:** Banyak aplikasi latihan harian terasa ramai, membatasi alur secara kaku, atau minim penjelasan tata bahasa (*bunpou*) dan Kanji yang terstruktur untuk target **JLPT N5 & N4**.
* **Kaku dan Beratnya Buku Teks Tradisional:** Buku *Minna no Nihongo* adalah standar emas kurikulum pemula hingga N4, tetapi penyajiannya statis sehingga pembelajar otodidak sering kewalahan saat harus beralih dari membaca ke latihan aktif.

### 1.2. Solusi & Proposisi Nilai (*Value Proposition*)
Membangun aplikasi web interaktif dengan nuansa bersih, cepat, dan terarah ala **Tofugu Kana Quiz** yang tetap menyertakan **materi/referensi** dan **alur *learning path* linear** dari nol mutlak hingga setara **JLPT N4**:
1. **Urutan Belajar Alami (*Learning Path*):** Mulai dari **Hiragana**, lanjut **Katakana**, lalu masuk ke **Kosakata & Tata Bahasa (*Minna no Nihongo I & II* Bab 1–50)**.
2. **Materi & *Drill* Terintegrasi:** Setiap tahap/bab punya halaman materi ringkas untuk dipelajari sekaligus halaman latihan interaktif dengan kontrol yang fleksibel.
3. **Tanpa Hambatan di Awal (*Guest-First + Onboarding Singkat):** Pengguna bisa langsung masuk sebagai *guest*, memilih titik mulai lewat *onboarding* singkat, dan melakukan *sign in* nanti untuk sinkronisasi data.

---

## 2. Alur Masuk, Guest Mode, Onboarding & Sign In Architecture

### 2.1. Pengalaman Saat Pertama Kali Membuka Website
* **Langsung Masuk sebagai Guest (`guest_session`):**
  * Pengguna tidak diwajibkan daftar atau *login* di awal.
  * Progres belajar, *mistake log*, dan pengaturan *drill* disimpan secara lokal di browser (`localStorage` / IndexedDB) melalui *storage adapter* agar mudah dimigrasikan ke *cloud database*.
* **Tombol "Sign In / Sync Progress" (Siap untuk Fase Berikutnya):**
  * Disediakan di *top bar* / halaman akun sebagai opsi tambahan (tidak menghalangi masuk ke *learning path*).
  * Saat *backend* autentikasi diaktifkan, progres *guest* dapat digabungkan (*merge*) ke akun pengguna (Email / Google).

### 2.2. Onboarding Singkat (Penentu *Learning Path* Awal)
Dirancang **maksimal 3 langkah cepat (< 45 detik)** dengan tombol *"Lewati / Mulai dari Nol"*:

1. **Langkah 1 — Titik Mulai Aksara:**
   * *Belum bisa baca Hiragana/Katakana sama sekali* $\rightarrow$ Mulai dari **Tahap 1: Hiragana**.
   * *Sudah bisa Hiragana, butuh Katakana* $\rightarrow$ Mulai dari **Tahap 2: Katakana**.
   * *Sudah lancar Hiragana & Katakana* $\rightarrow$ Langsung buka akses ke **Tahap 3: Minna no Nihongo I (N5)**.
2. **Langkah 2 — Target / Fokus Level:**
   * *Zero to N5* (fokus *Minna no Nihongo I*, Bab 1–25).
   * *N5 to N4* (fokus *Minna no Nihongo II*, Bab 26–50).
   * *Eksplorasi Bebas* (mengaktifkan navigasi lintas tahap sambil tetap menjaga urutan *learning path* sebagai panduan utama).
3. **Langkah 3 — Preferensi Bantuan & Audio:**
   * *Tampilkan Romaji / Furigana* vs *Sembunyikan bantuan (fokus huruf & Kanji asli)*.
   * *Auto-play audio* (Aktif / Mati).

**Output Onboarding:** Menyimpan `user_path_config` yang menyorot *node* rekomendasi pertama di *Learning Path*, sementara pengguna tetap bebas membuka materi atau *drill* lain kapan saja.

---

## 3. Target Pengguna (*User Persona*)

* **Pemula Mutlak (*Absolute Beginner*):** Belum mengenal aksara Jepang sama sekali; membutuhkan alur jelas dari Hiragana $\rightarrow$ Katakana sebelum masuk ke kosakata dan kalimat.
* **Pembelajar Otodidak Target N5/N4:** Mahasiswa, pekerja, atau calon peserta program kerja/magang ke Jepang yang menginginkan struktur kurikulum *Minna no Nihongo* dalam format latihan web yang ringkas, cepat, dan interaktif.

---

## 4. Arsitektur *Learning Path* & Kurikulum (Zero to N4)

### Tahap 1: Hiragana (`hiragana`)
* **Materi:**
  * 46 huruf dasar (`あ`–`ん`), *Dakuon* (`が`–`ぽ`), *Handakuon*, *Yoon* (`きゃ`, `しゃ`, `ちゃ`, dll.), *Sokuon* (`っ`), dan vokal panjang.
  * Panduan urutan goresan (*stroke order*) dan catatan pembeda huruf mirip (`ぬ/め`, `れ/わ/ね`, `は/ほ`, `る/ろ`).
* **Latihan Interaktif:**
  * Pilih baris huruf per *toggle* atau *Select All*.
  * Mode input: ketik *Romaji* langsung (ala Tofugu), pilihan cepat, atau kanvas goresan.
  * *Toggle* audio pelafalan otomatis dan putar ulang audio.

### Tahap 2: Katakana (`katakana`)
* **Materi:**
  * 46 huruf dasar, *Dakuon/Handakuon*, *Yoon*, serta kombinasi bunyi serapan (`ティ`, `ディ`, `ファ`, `フィ`, `ヴァ`, `ウォ`).
  * Daftar kosakata serapan umum di *Minna no Nihongo* (`エレベーター`, `デパート`, `レストラン`, `パソコン`, `ホテル`, `タクシー`).
  * Catatan perbedaan huruf mirip (`シ/ツ`, `ソ/ン`, `ウ/ワ`, `ク/ケ`).
* **Latihan Interaktif:**
  * Filter baris huruf atau *preset* khusus **"Look-alike Characters"**.
  * Latihan ketik *Romaji* / tebak kata serapan dengan *instant feedback* dan audio.

### Tahap 3: *Minna no Nihongo I* — JLPT N5 (`n5-bab-01` s.d. `n5-bab-25`)
* **Target Akumulasi:** ~800 Kosakata, ~103 Kanji N5, dan pola tata bahasa dasar.
* **Struktur per Bab:**
  * **Materi Bab:** Kosakata utama bab + pola kalimat (*bunpou*) inti + contoh kalimat singkat.
  * **Latihan Bab:** *Vocab Recall*, *Particle & Grammar Fill*, *Sentence Builder*, dan *Listening Check*.

### Tahap 4: *Minna no Nihongo II* — JLPT N4 (`n4-bab-26` s.d. `n4-bab-50`)
* **Target Akumulasi:** ~1.500 Kosakata dan ~284–300 Kanji (kumulatif N5 + N4).
* **Struktur per Bab:** Sama seperti Tahap 3, ditambah latihan **Verb Form / Conjugation Drill** (mengubah bentuk kata kerja/sifat sesuai pola bab).

---

## 5. Bank Materi Inti per Bab (*Minna no Nihongo I & II*)

### 5.1. *Minna no Nihongo I* — JLPT N5 (Bab 1–25)

#### Bab 1–6: Identitas, Benda, Tempat, Waktu & Aktivitas Dasar
* **Bab 1 — Perkenalan & Status:**
  * *Kosakata:* わたし (*watashi* = saya), あなた (*anata* = kamu), せんせい (*sensei* = guru), がくせい (*gakusei* = siswa), かいしゃいん (*kaishain* = pegawai perusahaan), じん (*-jin* = warga negara), だれ / どなた (*dare / donata* = siapa), なんさい / おいくつ (*nansai / oikutsu* = umur berapa).
  * *Bunpou:* `KB1 は KB2 です` (positif), `〜じゃありません` (negatif), `〜ですか` (tanya), `KB1 も` (juga), `KB1 の KB2` (kepemilikan/afiliasi).
* **Bab 2 — Kata Tunjuk Benda (`これ・それ・あれ・この・その・あの`):**
  * *Kosakata:* これ (*kore* = ini), それ (*sore* = itu), あれ (*are* = itu jauh), この/その/あの + KB, ほん (*hon* = buku), じしょ (*jisho* = kamus), かばん (*kaban* = tas), かぎ (*kagi* = kunci), とけい (*tokei* = jam), くるま (*kuruma* = mobil), いくら (*ikura* = berapa harga).
  * *Bunpou:* Kalimat identitas dengan kata tunjuk benda, `〜ですか、〜ですか` (pilihan), `だれの KB` (milik siapa).
* **Bab 3 — Kata Tunjuk Tempat (`ここ・そこ・あそこ・こちら・そちら・あちら`):**
  * *Kosakata:* ここ (*koko* = di sini), そこ (*soko* = di situ), あそこ (*asoko* = di sana), どこ (*doko* = di mana), こちら/そちら/あちら/どちら (bentuk sopan), きょうしつ (*kyoushitsu* = kelas), しょくどう (*shokudou* = kantin), じむしょ (*jimusho* = kantor), トイレ / おてあらい (*toire / otearai* = toilet).
  * *Bunpou:* `KB は [tempat] です`, `KB は どこ ですか`, `KB1 の KB2` (letak/bagian), `なんがい / いくら`.
* **Bab 4 — Waktu, Jam & Rutinitas Harian:**
  * *Kosakata:* おきます (*okimasu* = bangun), ねます (*nemasu* = tidur), はたらきます (*hatarakimasu* = bekerja), やすみます (*yasumimasu* = istirahat/libur), べんきょうします (*benkyoushimasu* = belajar), おわります (*owarimasu* = selesai), けさ (*kesa* = pagi ini), こんばん (*konban* = malam ini), まいにち (*mainichi* = setiap hari), なんじ (*nanji* = jam berapa), なんようび (*nanyoubi* = hari apa).
  * *Bunpou:* Menyebutkan jam/waktu, `V-ます / V-ません / V-ました / V-ませんでした`, `〜から 〜まで` (dari ... sampai ...), partikel `に` pada keterangan waktu spesifik.
* **Bab 5 — Pergerakan & Transportasi:**
  * *Kosakata:* いきます (*ikimasu* = pergi), きます (*kimasu* = datang), かえります (*kaerimasu* = pulang), どこへ (*doko e* = ke mana), いつ (*itsu* = kapan), でんしゃ (*densha* = kereta), バス (*basu* = bus), タクシー (*takushii* = taksi), じてんしゃ (*jitensha* = sepeda), あるいて (*aruite* = jalan kaki), ともだち (*tomodachi* = teman), かぞく (*kazoku* = keluarga).
  * *Bunpou:* `[Tempat] へ / に 行きます・来ます・帰ります`, `[Kendaraan] で 行きます`, `[Orang/Hewan] と 行きます`, `いつ` (tanpa partikel `に`).
* **Bab 6 — Aktivitas Objek & Ajakan:**
  * *Kosakata:* たべます (*tabemasu* = makan), のみます (*nomimasu* = minum), すいます (*suimasu* = merokok), みます (*mimasu* = melihat/menonton), ききます (*kikimasu* = mendengar), よみます (*yomimasu* = membaca), かきます (*kakimasu* = menulis/menggambar), かいます (*kaimasu* = membeli), とります (*torimasu* = mengambil foto), します (*shimasu* = melakukan), あいます (*aimasu* = bertemu), ごはん (*gohan* = nasi/makan), みず (*mizu* = air), おちゃ (*ocha* = teh), いっしょに (*issho ni* = bersama-sama).
  * *Bunpou:* `[Objek] を V`, `[Tempat] で V` (tempat melakukan aktivitas), `〜ませんか` (ajakan/tawaran sopan), `〜ましょう` (ajak "yuk").

#### Bab 7–12: Alat/Bahasa, Memberi-Menerima, Keberadaan, Kata Sifat & Perbandingan
* **Bab 7 — Alat, Bahasa & Memberi/Menerima Dasar:**
  * *Kosakata:* あげます (*agemasu* = memberi), もらいます (*moraimasu* = menerima), かします (*kashimasu* = meminjamkan), かります (*karimasu* = meminjam), おしえます (*oshiemasu* = mengajar/memberitahu), ならいます (*naraimasu* = belajar dari), てがみ (*tegami* = surat), プレゼント (*purezento* = hadiah), もう (*mou* = sudah), まだ (*mada* = belum).
  * *Bunpou:* `[Alat/Bahasa] で V`, `[Orang] に あげます`, `[Orang] に/から もらいます`, `もう 〜ましたか`.
* **Bab 8 — Kata Sifat (`い-keiyoushi` & `な-keiyoushi`):**
  * *Kosakata:* きれい [な] (*kirei* = cantik/bersih), しずか [な] (*shizuka* = tenang), ゆうめい [な] (*yuumei* = terkenal), しんせつ [な] (*shinsetsu* = ramah), げんき [な] (*genki* = sehat/semangat), おおきい (*ookii* = besar), ちいさい (*chiisai* = kecil), あたらしい (*atarashii* = baru), ふるい (*furui* = lama), いい / よい (*ii / yoi* = bagus), むずかしい (*muzukashii* = sulit), やさしい (*yasashii* = mudah/ramah), やすい (*yasui* = murah), たかい (*takai* = mahal/tinggi), あつい (*atsui* = panas), さむい (*samui* = dingin), とても (*totemo* = sangat), あまり (*amari* = tidak terlalu [negatif]), ぜんぜん (*zenzen* = sama sekali tidak [negatif]).
  * *Bunpou:* Konjugasi positif/negatif & lampau KS-`い` dan KS-`な`, `KS-い + KB`, `KS-な + な + KB`, `〜が、〜` (tetapi).
* **Bab 9 — Suka/Tidak Suka, Mengerti/Bisa & Alasan Sederhana:**
  * *Kosakata:* わかります (*wakarimasu* = mengerti/paham), あります (*arimasu* = punya/ada [benda/peristiwa]), すき [な] (*suki* = suka), きらい [な] (*kirai* = benci/tidak suka), じょうず [な] (*jouzu* = pandai), へた [な] (*heta* = tidak pandai), りょうり (*ryouri* = masakan), スポーツ (*supootsu* = olahraga), なぜ / どうして (*naze / doushite* = kenapa).
  * *Bunpou:* `[KB] が すき/きらい/じょうず/へた/わかります/あります`, `[Alasan] から、 [Akibat]`.
* **Bab 10 — Keberadaan (`あります` & `います`):**
  * *Kosakata:* います (*imasu* = ada [makhluk hidup]), あります (*arimasu* = ada [benda mati/tumbuhan]), うえ (*ue* = atas), した (*shita* = bawah), なか (*naka* = dalam), そと (*soto* = luar), となり (*tonari* = sebelah), ちかく (*chikaku* = dekat), あいだ (*aida* = antara), テーブル (*teeburu* = meja), ドア (*doa* = pintu), まど (*mado* = jendela).
  * *Bunpou:* `[Tempat] に [KB] が あります/います`, `[KB] は [Tempat] に あります/います`, `KB1 や KB2` (dan lain-lain).
* **Bab 11 — Kata Bantu Bilangan (*Counter*), Durasi & Frekuensi:**
  * *Kosakata:* ひとつ〜とお (*hitotsu ~ too* = 1–10 buah), 〜まい (*-mai* = lembar/benda tipis), 〜だい (*-dai* = unit mesin/kendaraan), 〜にん (*-nin* = orang), 〜かい (*-kai* = kali), どのくらい (*donokurai* = berapa lama/seberapa jauh), だけ (*dake* = saja).
  * *Bunpou:* Penempatan *counter* sebelum kata kerja, ekspresi durasi waktu & frekuensi, `〜に 〜かい` (sekian kali dalam sekian lama).
* **Bab 12 — Bentuk Lampau Kata Sifat & Perbandingan:**
  * *Kosakata:* かんたん [な] (*kantan* = mudah/sederhana), ちかい (*chikai* = dekat), とおい (*tooi* = jauh), はやい (*hayai* = cepat/awal), おそい (*osoi* = lambat), おおい (*ooi* = banyak), すくない (*sukunai* = sedikit), きせつ (*kisetsu* = musim), はる/なつ/あき/ふゆ (*haru/natsu/aki/fuyu* = semi/panas/gugur/dingin).
  * *Bunpou:* Bentuk lampau KS-`い` & KS-`な`, `A は B より KS です` (A lebih KS dari B), `A と B と、どちらが KS ですか` / `〜のほうが KS です`, `[Kelompok] の なかで なに/だれ/どこ が いちばん KS ですか`.

#### Bab 13–19: Keinginan, Bentuk-*Te*, Izin/Larangan & Pengalaman
* **Bab 13 — Keinginan (`〜たいです` & `〜がほしいです`):**
  * *Kosakata:* あそびます (*asobimasu* = bermain), およぎます (*oyogimasu* = berenang), むかえます (*mukaemasu* = menjemput), つかれます (*tsukaremasu* = lelah), けっこんします (*kekkonshimasu* = menikah), かいものします (*kaimonoshimasu* = berbelanja), たいへん [な] (*taihen* = berat/sulit/repot), ほしい (*hoshii* = ingin [benda]).
  * *Bunpou:* `KB が ほしいです`, `V-ます` (hilangkan `ます`) + `たいです` (keinginan diri sendiri), `[Tempat] へ/に [KB/V-ます] に 行きます` (pergi untuk tujuan tertentu).
* **Bab 14 — Konjugasi Bentuk-*Te* (*Te-form*) & Permintaan/Sedang Berlangsung:**
  * *Kosakata:* つけます (*tsukemasu* = menyalakan), けします (*keshimasu* = mematikan), あけます (*akemasu* = membuka), しめます (*shimemasu* = menutup), いそぎます (*isogimasu* = terburu-buru), まちます (*machimasu* = menunggu), もちます (*mochimasu* = membawa/memegang), てつだいます (*tetsudaimasu* = membantu), よびます (*yobimasu* = memanggil), はなします (*hanashimasu* = berbicara), みせます (*misemasu* = memperlihatkan), おしえます (*oshiemasu* = memberitahu), ゆっくり (*yukkuri* = pelan-pelan), すぐ (*sugu* = segera).
  * *Bunpou:* Aturan perubahan bentuk-*Te* (Kelompok 1, 2, 3), `V-て ください` (tolong lakukan), `V-て います` (sedang berlangsung / keadaan berkelanjutan), `V-ましょうか` (tawaran bantuan).
* **Bab 15 — Izin, Larangan & Keadaan (`〜てもいいです` / `〜てはいけません`):**
  * *Kosakata:* おきます (*okimasu* = meletakkan), つくります (*tsukurimasu* = membuat), うります (*urimasu* = menjual), しります (*shirimasu* = mengetahui/kenal), すみます (*sumimasu* = tinggal/menetap), けんきゅうします (*kenkyuushimasu* = meneliti), しりょう (*shiryou* = data/materi).
  * *Bunpou:* `V-ても いいです` (boleh melakukan), `V-ては いけません` (tidak boleh melakukan), `V-て います` (menyatakan keadaan hasil, misal `けっこんしています` / `しっています`).
* **Bab 16 — Menggabungkan Kalimat dengan Bentuk-*Te*:**
  * *Kosakata:* のります (*norimasu* = naik kendaraan), おります (*orimasu* = turun kendaraan), のりかえます (*norikaemasu* = transit/ganti kendaraan), あびます (*abimasu* = mandi/guyur), いれます (*iremasu* = memasukkan/membuat kopi), だします (*dashimasu* = mengeluarkan/menarik uang), おろします (*oroshimasu* = menurunkan/menarik uang), はいります (*hairimasu* = masuk), でます (*demasu* = keluar), わかい (*wakai* = muda), ながい (*nagai* = panjang), みじかい (*mijikai* = pendek).
  * *Bunpou:* `V1-て、 V2-て、 V3` (urutan kegiatan), `KS-い → くて` / `KS-な → で` / `KB → で` (menggabungkan sifat/identitas), `KB1 は KB2 が KS` (`あたまが いいです`), `どうやって` (bagaimana cara).
* **Bab 17 — Bentuk-*Nai* (*Nai-form*) & Kewajiban/Larangan Sopan:**
  * *Kosakata:* おぼえます (*oboemasu* = mengingat/menghafal), わすれます (*wasuremasu* = lupa), なくします (*nakushimasu* = kehilangan), はらいます (*haraimasu* = membayar), かえします (*kaeshimasu* = mengembalikan), でかけます (*dekakemasu* = keluar rumah/pergi), ぬぎます (*nugimasu* = melepas [baju/sepatu]), もっていきます (*motte ikimasu* = membawa pergi), もってきます (*motte kimasu* = membawa datang), だいじ [な] (*daiji* = penting), たいせつ [な] (*taisetsu* = berharga/penting), ぶん (*bun* = kalimat).
  * *Bunpou:* Aturan perubahan `V-ない`, `V-ないで ください` (tolong jangan lakukan), `V-なければ なりません` (harus melakukan), `V-なくても いいです` (tidak perlu melakukan).
* **Bab 18 — Bentuk Kamus (*Jisho-kei*) & Kemampuan (`ことができます`):**
  * *Kosakata:* できます (*dekimasu* = bisa/selesai dibuat), あらいます (*araimasu* = mencuci), ひきます (*hiku* = memainkan alat musik petik/tuts), うたいます (*utaimasu* = menyanyi), あつめます (*atsumemasu* = mengumpulkan), すてます (*sutemasu* = membuang), うんてんします (*untenshimasu* = menyetir), よやくします (*yoyakushimasu* = memesan).
  * *Bunpou:* Aturan perubahan *Jisho-kei*, `[KB / V-辞書形] こと が できます` (bisa melakukan ...), `しゅみ は 〜ことです` (hobi saya adalah ...), `〜まえに` (sebelum ...).
* **Bab 19 — Bentuk-*Ta* (*Ta-form*) & Pengalaman (`〜たことがあります`):**
  * *Kosakata:* のぼります (*noborimasu* = mendaki/naik), とまります (*tomarimasu* = menginap), そうじします (*soujishimasu* = bersih-bersih), せんたくします (*sentakushimasu* = mencuci baju), れんしゅうします (*renshuushimasu* = berlatih), なります (*narimasu* = menjadi), ねむい (*nemui* = mengantuk), つよい (*tsuyoi* = kuat), よわい (*yowai* = lemah).
  * *Bunpou:* Aturan perubahan `V-た`, `V-た ことが あります` (pernah melakukan), `V-たり V-たり します` (melakukan kegiatan seperti ... dan ... secara bergantian), `KB / KS なります` (menjadi ...).

#### Bab 20–25: Bentuk Biasa (*Futsuu-kei*), Kutipan & Klausa Pendukung
* **Bab 20 — Bentuk Biasa (*Plain Form*) dalam Percakapan Kasual:**
  * *Kosakata:* いります (*irimasu* = memerlukan), しらべます (*shirabemasu* = memeriksa/mencari tahu), なおします (*naoshimasu* = memperbaiki/mengobati), しょうたいします (*shoutsishimasu* = mengundang), せつめいします (*setsumeishimasu* = menjelaskan), みんな (*minna* = semua orang), だけど (*dakedo* = tapi [kasual]).
  * *Bunpou:* Ringkasan *Futsuu-kei* (untuk V, KS-`い`, KS-`な`, KB pada bentuk positif/negatif & non-lampau/lampau), penggunaan gaya bahasa sopan (*Teineigo*) vs biasa (*Futsuu-kei*).
* **Bab 21 — Pendapat & Kutipan (`〜と思います` / `〜と言います`):**
  * *Kosakata:* おもいます (*omoimasu* = berpikir/mengira), いいます (*iimasu* = berkata/mengatakan), かつ (*katsu* = menang), まけます (*makeru* = kalah), あります (*arimasu* = ada acara/festival), やくにたちます (*yakunitachimasu* = bermanfaat), むだ [な] (*muda* = sia-sia), ほんとうに (*hontou ni* = sungguh/benar-benar), なるほど (*naruhodo* = begitu ya / masuk akal).
  * *Bunpou:* `[Kalimat bentuk biasa] と おもいます` (saya kira/berpendapat bahwa ...), `[Kalimat] と いいます` (berkata bahwa ...), `〜でしょう？` (konfirmasi ke lawan bicara), `〜について` (mengenai ...).
* **Bab 22 — Modifikasi Kata Benda oleh Anak Kalimat (*Noun Modification*):**
  * *Kosakata:* きます (*kimasu* = memakai [baju/topi]), はきます (*hakimasu* = memakai [celana/sepatu]), かぶります (*kaburimasu* = memakai [topi]), かけます (*kakemasu* = memakai [kacamata]), うまれます (*umaremasu* = lahir), ようじ (*youji* = urusan/keperluan).
  * *Bunpou:* `[Kalimat modifikasi] + KB` (menjelaskan kata benda dengan kalimat lengkap, dengan subjek menggunakan partikel `が`), `V-辞書形 / V-ない じかん・ようじ・ばしょ`.
* **Bab 23 — Waktu Kejadian & Syarat Otomatis (`〜とき` / `〜と`):**
  * *Kosakata:* わたります (*watarimasu* = menyeberang), まがります (*magarimasu* = berbelok), さびしい (*sabishii* = kesepian), ひろい (*hiroi* = luas), せまい (*semai* = sempit), こうさてん (*kousaten* = perempatan), しんごう (*shingou* = lampu lalu lintas), かど (*kado* = sudut/pojok), はし (*hashi* = jembatan).
  * *Bunpou:* `[Kalimat] とき、 [Kalimat utama]` (saat/ketika ...), `V-辞書形 / V-ない と、 [Hasil otomatis]` (kalau/jika ..., pasti ...).
* **Bab 24 — Memberi & Menerima Aksi (`〜てあげます` / `〜てもらいます` / `〜てくれます`):**
  * *Kosakata:* くれます (*kuremasu* = memberi [kepada saya/kelompok saya]), つれていきます (*tsurete ikimasu* = mengajak/membawa pergi), つれてきます (*tsurete kimasu* = mengajak/membawa datang), おくります (*okurimasu* = mengantar/mengirim), しょうかいします (*shoukaishimasu* = memperkenalkan), あんないします (*annaishimasu* = memandu/menunjukkan jalan), せつめいします (*setsumeishimasu* = menjelaskan).
  * *Bunpou:* `V-て あげます` (melakukan sesuatu untuk orang lain), `V-て くれます` (orang lain melakukan sesuatu untuk saya), `V-て もらいます` (mendapatkan orang lain melakukan sesuatu untuk saya).
* **Bab 25 — Pengandaian (`〜ても` & `〜たら`):**
  * *Kosakata:* かんがえます (*kangaemasu* = memikirkan/mempertimbangkan), つきます (*tsukimasu* = sampai/tiba), とります (*torimasu* = mengambil cuti/usia), たりません (*tarimasen* = kurang/tidak cukup), いなか (*inaka* = desa/kampung halaman), チャンス (*chansu* = kesempatan), もし (*moshi* = seandainya/kalau).
  * *Bunpou:* `V-て / KS / KB + も、 [Hasil tak terduga]` (meskipun ..., tetap ...), `V-た / KS / KB + ら、 [Kalimat utama]` (kalau/jika ... atau setelah ...).

---

### 5.2. *Minna no Nihongo II* — JLPT N4 (Bab 26–50)

#### Bab 26–32: Penjelasan (`〜んです`), Potensial, Tujuan & Pengandaian
* **Bab 26 — Penjelasan Situasi & Meminta Alasan (`〜んです` / `〜のです`):**
  * *Kosakata:* みます (*mimasu* = melihat/memeriksa), さがします (*sagashimasu* = mencari), おくれます (*okuremasu* = terlambat), まにあいます (*maniaimasu* = sempat/keburu), れんらくします (*renrakushimasu* = menghubungi), きぶんがいい / わるい (*kibun ga ii / warui* = merasa enak/tidak enak), さいふ (*saifu* = dompet), いつでも / どこでも / だれでも / なんでも (*itsudemo / dokodemo / daredemo / nandemo*).
  * *Bunpou:* `[Bentuk biasa + な/の] んです / のですか` (memberi penjelasan latar belakang atau bertanya dengan nuansa ingin tahu alasan), `V-て いただけませんか` (permintaan lebih sopan).
* **Bab 27 — Bentuk Potensial (*Bisa* / `〜られる` / `〜える`):**
  * *Kosakata:* かいます (*kaimasu* = memelihara hewan), はしります (*hashirimasu* = berlari), みえます (*miemasu* = terlihat secara alami), きこえます (*kikoemasu* = terdengar secara alami), ひらきます (*hirakimasu* = membuka/mengadakan acara), とり (*tori* = burung), こえ (*koe* = suara), なみ (*nami* = ombak), けしき (*keshiki* = pemandangan).
  * *Bunpou:* Konjugasi bentuk potensial Kelompok 1 (`u` $\rightarrow$ `eru`), Kelompok 2 (`ru` $\rightarrow$ `rareru`), Kelompok 3 (`する` $\rightarrow$ `できる`, `くる` $\rightarrow$ `こられる`), partikel `が` pada objek potensial, `みえます` vs `みられます` & `きこえます` vs `きけます`.
* **Bab 28 — Kegiatan Bersamaan & Kebiasaan (`〜ながら` / `〜ています`):**
  * *Kosakata:* むかえます (*mukaemasu* = menyambut), つかれます (*tsukaremasu* = lelah), けっこんします (*kekkonshimasu* = menikah), たいへん [な] (*taihen* = berat/sulit), だいじ [な] (*daiji* = penting), ぶん (*bun* = kalimat), けしき (*keshiki* = pemandangan).
  * *Bunpou:* `V-ます + ながら、 V2` (melakukan V1 sambil V2), `V-て います` (kebiasaan rutin yang sedang berlangsung), `しゅみ は 〜ことです`.
* **Bab 29 — Hasil Keadaan (`〜てあります`) & Kejadian Tak Sengaja:**
  * *Kosakata:* つきます (*tsukimasu* = menyala [intransitif]), きえます (*kiemasu* = padam [intransitif]), こわれます (*kowaremasu* = rusak [intransitif]), われます (*waremasu* = pecah [intransitif]), おれます (*oremasu* = patah [intransitif]), やぶれます (*yaburemasu* = robek [intransitif]), よごれます (*yogoremasu* = kotor [intransitif]), かざります (*kazarimasu* = menghias), はります (*harimasu* = menempel).
  * *Bunpou:* `KB が V-て あります` (keadaan yang sengaja disiapkan/dilakukan seseorang dan masih bertahan), `V-て しまいました` (selesai total / penyesalan), pasangan *Jidoushi* & *Tadoushi*.
* **Bab 30 — Persiapan Sebelumnya (`〜ておきます`) & Penempatan Barang:**
  * *Kosakata:* おきます (*okimasu* = meletakkan/menyiapkan), たてます (*tatemasu* = mendirikan/membangun), ならべます (*narabemasu* = menyusun/menjejerkan), うえます (*uemasu* = menanam), よてい (*yotei* = rencana/jadwal), おしらせ (*oshirase* = pemberitahuan), あんないしょ (*annaisho* = pusat informasi).
  * *Bunpou:* `V-て おきます` (melakukan persiapan untuk keperluan ke depan / membiarkan keadaan apa adanya), `KB を [Tempat] に V-て おきます`.
* **Bab 31 — Kehendak/Ajakan (`〜ようと思います`) & Rencana:**
  * *Kosakata:* はじまります (*hajimarimasu* = dimulai [intransitif]), つづけます (*tsuzukemasu* = melanjutkan), みつけます (*mitsukemasu* = menemukan), うけます (*ukemasu* = mengikuti ujian/menerima), もうしこみます (*moushikomimasu* = mendaftar), きゅうけいします (*kyuukeishimasu* = beristirahat), れんきゅう (*renkyuu* = libur beruntun), そつぎょうしき (*sotsugyoushiki* = upacara kelulusan).
  * *Bunpou:* Bentuk kehendak (*Ikou-kei* / `〜よう`), `V-意向形 と おもいます` (berniat/berencana melakukan ...), `V-意向形 としています` (sedang berusaha/berniat melakukan), `まだ V-て いません`.
* **Bab 32 — Saran/Anjuran (`〜たほうがいいです`) & Dugaan (`〜でしょう` / `〜かもしれません`):**
  * *Kosakata:* うんどうします (*undoushimasu* = berolahraga), せいこうします (*seikoushimasu* = sukses), しっぱいします (*shippaishimasu* = gagal), ごうかくします (*goukakushimasu* = lulus ujian), やせます (*yasemasu* = kurus/diet), ふとります (*futorimasu* = gemuk), むり [な] (*muri* = mustahil/memaksakan diri), けんこう [な] (*kenkou* = sehat).
  * *Bunpou:* `V-た / V-ない ほうがいいです` (sebaiknya melakukan / sebaiknya tidak melakukan), `[Bentuk biasa] でしょう` (kemungkinan besar), `[Bentuk biasa] かもしれません` (mungkin saja).

#### Bab 33–41: Perintah/Larangan, Pengandaian Lanjutan, Tujuan & Penampilan
* **Bab 33 — Perintah & Larangan (`〜ろ / 〜な`) & Kutipan Perintah:**
  * *Kosakata:* にげます (*nigemasu* = melarikan diri), さわります (*sawarimasu* = menyentuh), おこします (*okoshimasu* = membangunkan), さそいます (*sasoimasu* = mengajak), じゅんびします (*junbishimasu* = mempersiapkan), きそく (*kisoku* = aturan), マーク (*maaku* = tanda/simbol), せき (*seki* = kursi).
  * *Bunpou:* Bentuk perintah (*Meirei-kei*) & bentuk larangan (`V-辞書形 + な`), arti tanda/larangan (`〜と 書いて あります`), `[Orang] に 〜ように いいます / つたえます`.
* **Bab 34 — Sesuai Cara/Petunjuk (`〜とおりに`) & Kesan:**
  * *Kosakata:* いれます (*iremasu* = memasukkan/membuat), きります (*kirimasu* = memotong), かけます (*kakemasu* = mengaitkan/menelepon), ぬります (*nurimasu* = mengecat/mengoleskan), せつめいしょ (*setsumeisho* = buku petunjuk), まね (*mane* = meniru), せいかく (*seikaku* = tepat/akurat).
  * *Bunpou:* `V-辞書形 / V-た / KB の とおりに` (sesuai dengan ...), `V-て / V-ないで、 V2` (dengan cara ...), `〜あとで` (setelah ...).
* **Bab 35 — Pengandaian Bersyarat (`〜ば`):**
  * *Kosakata:* さきます (*sakimasu* = mekar [bunga]), かわります (*kawarimasu* = berubah), こまります (*komarimasu* = kesulitan/bingung), つけます (*tsukemasu* = memberi tanda/mencatat), おおきな / ちいさな (*ookina / chiisana* = modifikasi kata sifat sebelum KB), もし〜ば (*moshi ~ ba* = seandainya ...).
  * *Bunpou:* Konjugasi bentuk `〜ば` (untuk V, KS-`い`, KS-`な`, KB), `〜ば 〜ほど` (semakin ..., semakin ...), perbedaan nuansa `〜ば` vs `〜たら` vs `〜と`.
* **Bab 36 — Tujuan/Usaha (`〜ように`) & Kebiasaan (`〜ようにしています`):**
  * *Kosakata:* かなえます (*kanaemasu* = mewujudkan/mengabulkan), みがきます (*migakimasu* = menyikat/menggosok), くみたてます (*kumitatemasu* = merakit), おりたたみます (*oritatamimasu* = melipat), きがつきます (*kigatsukimasu* = menyadari), しょうらい (*shourai* = masa depan), せいせき (*seiseki* = nilai/hasil belajar).
  * *Bunpou:* `V-辞書形 / V-ない ように V` (supaya / agar ... [biasanya dengan kata kerja potensial/non-kehendak]), `V-ように します / しています` (berusaha agar ... / membiasakan diri).
* **Bab 37 — Kalimat Pasif (*Ukemi* / `〜られる`):**
  * *Kosakata:* ほめます (*homeru* = memuji), しかります (*shikaru* = memarahi), さそいます (*sasou* = mengajak), しょうたいします (*shoutsishimasu* = mengundang), ぬすみます (*nusumu* = mencuri), ふみます (*fumu* = menginjak), こわします (*kowasu* = merusak), せかいじゅう (*sekaijuu* = seluruh dunia).
  * *Bunpou:* Konjugasi bentuk pasif, `[Orang/Benda] に V-られる` (dipuji/dimarahi/dicuri oleh ...), pasif gangguan (*suffering passive*).
* **Bab 38 — Penguatan Topik (`〜のは`) & Kesulitan/Kemudahan (`〜やすい / 〜にくい`):**
  * *Kosakata:* そだてます (*sodatemasu* = membesarkan/merawat), はこびます (*hakobimasu* = mengangkut/membawa), にます (*nimasu* = merebus), やきます (*yakimasu* = membakar/memanggang), かなしい (*kanashii* = sedih), はずかしい (*hazukashii* = malu), うち (*uchi* = dalam/lingkungan).
  * *Bunpou:* `[Kalimat] のは KS です` (menjadikan kalimat sebagai subjek/topik), `V-ます + やすい / にくい` (mudah di- / sulit di-), `KB を もう ひとつ` (satu lagi).
* **Bab 39 — Sebab-Akibat (`〜て / 〜で`) & Alasan (`〜ために`):**
  * *Kosakata:* びっくりします (*bikkurishimasu* = terkejut), がっかりします (*gakkarishimasu* = kecewa), あんしんします (*anshinshimasu* = lega/tenang), けんかします (*kenkashimasu* = bertengkar), りこんします (*rikonshimasu* = bercerai), じしん (*jishin* = gempa bumi), じこ (*jiko* = kecelakaan), じゅうしょう (*juushou* = parah/serius).
  * *Bunpou:* `V-て / KS-くて / KS-なで / KBで、 [Akibat non-kehendak]` (karena ..., menjadi ...), `〜て しまいました` (penyesalan/selesai).
* **Bab 40 — Kalimat Tanya Tidak Langsung (`〜かどうか` / `〜か`) & Durasi:**
  * *Kosakata:* かぞえます (*kazoemasu* = menghitung), はかります (*hakarimasu* = mengukur/menimbang), たしかめます (*tashikamemasu* = memastikan/mengecek), ただし [な] (*tadashii* = benar/tepat), まちがい (*machigai* = kesalahan), きり (*kiri* = batas/saja).
  * *Bunpou:* `[Kalimat tanya 5W1H] か` & `[Kalimat positif/negatif] か どうか` (apakah ... atau tidak) yang disisipkan ke kalimat utama, `V-て みます` (mencoba melakukan).
* **Bab 41 — Memberi & Menerima Sopan (`〜て差し上げます / 〜ていただきます / 〜てくださいます`):**
  * *Kosakata:* いわいます (*iwaimasu* = merayakan), おくります (*okurimasu* = menghadiahkan/mengirim), いただきます (*itadakimasu* = menerima/makan [sopan]), くださいます (*kudasaimasu* = memberi [hormat]), やります (*yarimasu* = memberi [ke hewan/tanaman/junior]), むかえにいきます (*mukae ni ikimasu* = menjemput).
  * *Bunpou:* `V-て さしあげます` (sopan dari *te agemasu*), `V-て いただきます` (sopan dari *te moraimasu*), `V-て くださいます` (hormat dari *te kuremasu*), `〜ために` (demi/untuk tujuan).

#### Bab 42–50: Tujuan, Dugaan/Kesan, Kausatif & *Keigo*
* **Bab 42 — Tujuan & Kebutuhan (`〜ために` / `〜のに`):**
  * *Kosakata:* ぶんぱいします (*bunpaishimasu* = membagikan/mendistribusikan), こうかんします (*koukanshimasu* = menukar), たいしょうします (*taishoushimashu* = menanggulangi), まもります (*mamorimasu* = melindungi/mematuhi), しゃかい (*shakai* = masyarakat), えいよう (*eiyou* = nutrisi), せいじ (*seiji* = politik).
  * *Bunpou:* `V-辞書形 / KB の ために V` (untuk tujuan ...), `KB / V-辞書形 の に [Waktu/Biaya/Alat] が かかります` (memerlukan ... untuk ...).
* **Bab 43 — Penampilan/Dugaan (`〜そうです`) & Keadaan (`〜てきます`):**
  * *Kosakata:* ふえます (*fuemasu* = bertambah [intransitif]), へります (*herimasu* = berkurang [intransitif]), あがります (*agarimasu* = naik [intransitif]), さがります (*sagarimasu* = turun [intransitif]), きれます (*kiremasu* = terputus/habis), とれます (*torimasu* = terlepas/terambil), おちます (*ochimasu* = jatuh/gagal), あじ (*aji* = rasa), へん [な] (*hen* = aneh).
  * *Bunpou:* `V-ます / KS-い / KS-な + そうです` (kelihatannya/sepertinya ... berdasarkan pengamatan langsung), `V-て きます` (perubahan yang mulai terjadi hingga sekarang / pergi lalu kembali).
* **Bab 44 — Keadaan Hasil/Efek (`〜すぎます` / `〜てしまいます`):**
  * *Kosakata:* なくします (*nakushimasu* = kehilangan), まちがえます (*machigaemasu* = salah melakukan), わすれます (*wasuremasu* = lupa), おとします (*otoshimasu* = menjatuhkan), ぬれます (*nuremasu* = basah), かわきます (*kawakimasu* = mengering), うれしい (*ureshii* = senang), ざんねん [な] (*zannen* = disayangkan).
  * *Bunpou:* `V-ます / KS-い / KS-な + すぎます` (terlalu ...), `KS-く / KS-な に なります` (menjadi ...), `〜ても` (meskipun ...).
* **Bab 45 — Kondisi Pengecualian (`〜場合` / `〜のに`):**
  * *Kosakata:* あやまります (*ayamarimasu* = meminta maaf), とりけします (*torikeshimasu* = membatalkan), けんがくします (*kengakushimasu* = kunjungan studi), ばんぐみ (*bangumi* = acara TV/radio), じゅうしょ (*juusho* = alamat), れんらくさき (*renrakusaki* = kontak).
  * *Bunpou:* `[Bentuk biasa + の] ばあい` (dalam hal/situasi ...), `[Bentuk biasa] のに` (padahal/walaupun ...).
* **Bab 46 — Baru Saja / Sedang / Akan (`〜ところです` & `〜ばかり`):**
  * *Kosakata:* やきます (*yakimasu* = membakar/memanggang), むかえにいきます (*mukae ni ikimasu* = menjemput), たいいんします (*taiinshimasu* = keluar dari rumah sakit), にゅういんします (*nyuuinshimasu* = masuk rumah sakit), ちょうど (*choudo* = tepat sekali), たったいま (*tattaima* = baru saja).
  * *Bunpou:* `V-辞書形 / V-て いる / V-た + ところです` (baru akan / sedang / baru saja melakukan), `V-た ばかりです` (baru saja selesai dilakukan).
* **Bab 47 — Kabar / Informasi Orang Lain (`〜そうです`) & Bukti (`〜ようです`):**
  * *Kosakata:* あつまります (*atsumarimasu* = berkumpul), わかれます (*wakaremasu* = berpisah/bercerai), むかえます (*mukaemasu* = menyambut), かいぎ (*kaigi* = rapat), ニュース (*nyuusu* = berita), うわさ (*uwasa* = rumor).
  * *Bunpou:* `[Bentuk biasa] そうです` (katanya / menurut kabar ...), `[Bentuk biasa / KB の] ようです` (sepertinya / tampaknya berdasarkan indikasi).
* **Bab 48 — Kalimat Kausatif (*Shieki* / `〜させる`):**
  * *Kosakata:* ならせます (*narashimasu* = membunyikan), すわらせます (*suwarasemasu* = menyuruh duduk), たたせます (*tatasemasu* = menyuruh berdiri), やすませます (*yasumasemasu* = memberi izin istirahat/menyuruh istirahat), じゆう [な] (*jiyuu* = bebas), きびしい (*kibishii* = ketat/tegas).
  * *Bunpou:* Konjugasi bentuk kausatif (`V-せる / V-させる`), `[Orang] を V-させる` (menyuruh/membiarkan orang melakukan perbuatan intransitif), `[Orang] に [Objek] を V-させる` (menyuruh/membiarkan orang melakukan perbuatan transitif).
* **Bab 49 — *Sonkeigo* (Bahasa Hormat untuk Lawan Bicara / Orang Lain):**
  * *Kosakata:* いらっしゃいます (*irasshaimasu* = datang/pergi/ada/berada [hormat]), 召し上がります (*meshiagarimasu* = makan/minum [hormat]), ご覧になります (*goran ni narimasu* = melihat/menonton [hormat]), ご存じです (*gozonji desu* = mengetahui [hormat]), おっしゃいます (*osshaimasu* = berkata [hormat]), なさいます (*nasaimasu* = melakukan [hormat]).
  * *Bunpou:* Bentuk *Sonkeigo* khusus, `お + V-ます + に なります` & `V-られる` (sebagai bentuk hormat), `お + KB + ください`.
* **Bab 50 — *Kenjougo* (Bahasa Merendahkan Diri) & Penutup Sopan:**
  * *Kosakata:* まいります (*mairimasu* = pergi/datang [merendahkan diri]), おります (*orimasu* = ada/berada [merendahkan diri]), いたします (*itashimasu* = melakukan [merendahkan diri]), いただきます (*itadakimasu* = menerima/makan/minum [merendahkan diri]), もうしあげます (*moushiagemasu* = mengatakan [merendahkan diri]), ぞんじます (*zonjimasu* = mengetahui [merendahkan diri]).
  * *Bunpou:* Bentuk *Kenjougo* khusus, `お + V-ます + します` / `ご + KB + します` (merendahkan tindakan pembicara kepada lawan bicara), ungkapan salam & penutup resmi.

---

## 6. Spesifikasi Fungsional & Mekanik Interaktif

### 6.1. Halaman Materi (`/study/[slug]`)
* **Hiragana & Katakana:** Tabel huruf interaktif, klik untuk dengar audio, tampilan urutan goresan (*stroke order* SVG), dan bagian khusus *"Huruf yang Sering Tertukar"*.
* **Bab 1–50 (*Minna no Nihongo*):** Daftar kosakata bab (Kana, Kanji opsional, arti, contoh kalimat, tombol audio) dan ringkasan *bunpou* per bab.
* **CTA Utama:** Tombol *"Latih Materi Ini"* yang mengarah ke `/drill/[slug]` dengan *preset* topik aktif.

### 6.2. Halaman Latihan Interaktif (`/drill/[slug]`)
* **Panel Kontrol Ringkas (Bisa Dilipat):** Pilih kelompok baris huruf atau bab, *toggle* **Auto-Play Audio**, **Romaji/Furigana**, dan **Fokus Item Salah**.
* **Tipe Soal & Mekanik:**
  * *Romaji Type-In* (ketik bacaan Romaji untuk Kana, cepat ala Tofugu).
  * *Quick Choice / Particle Fill* (pilih partikel atau opsi jawaban cepat).
  * *Word Builder* (susun potongan kata menjadi kalimat).
  * *Conjugation Drill* (ubah bentuk kata kerja/sifat pada materi N5–N4).
  * *Listening Check* (dengar audio lalu pilih makna/respons yang sesuai).
* ***Instant Feedback* & *Keyboard Shortcuts*:** Menampilkan benar/salah, jawaban tepat, bacaan/arti, dan catatan singkat 1–2 kalimat; mendukung `Enter` untuk lanjut dan *shortcut* ulang audio.

---

## 7. User Stories & Acceptance Criteria

| ID | Fitur | User Story | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **US-01** | *Guest Entry & Onboarding* | Sebagai pengguna baru, saya ingin langsung mencoba belajar tanpa daftar akun dan memilih titik mulai saya. | Pengguna masuk sebagai *guest* secara instan, menyelesaikan *onboarding* 3 langkah (atau melewatinya), dan diarahkan ke *learning path* yang sesuai. |
| **US-02** | *Learning Path* | Sebagai pemula, saya ingin melihat alur belajar berurutan dari Hiragana $\rightarrow$ Katakana $\rightarrow$ Bab 1–50. | Halaman `/path` menampilkan 4 tahap utama dengan akses ke halaman materi (`/study/[slug]`) dan latihan (`/drill/[slug]`). |
| **US-03** | Materi & *Stroke Order* | Sebagai pembelajar huruf, saya ingin melihat urutan goresan dan mendengar pelafalan huruf sebelum latihan. | Halaman materi Kana menampilkan panduan *stroke order*, catatan huruf mirip, dan tombol audio per karakter. |
| **US-04** | *Customizable Drill* | Sebagai pembelajar aktif, saya ingin mengatur cakupan soal dan opsi bantuan saat latihan. | Panel kontrol memungkinkan pemilihan baris/bab, *toggle* audio otomatis, *toggle* romaji/furigana, dan *instant feedback*. |
| **US-05** | *Mistake Drill & Sync Ready* | Sebagai pembelajar rutin, saya ingin mengulang item yang sering salah dan siap menghubungkan akun di masa depan. | Item salah tercatat otomatis untuk dilatih di `/mistakes`; halaman `/account` menampilkan status *guest* serta opsi *Sign In* untuk sinkronisasi mendatang. |

---

## 8. Sumber Materi Terbuka (*Open-Source*), Tech Stack & Skema Data

### 8.1. Sumber Data Materi
* **Struktur & Pola Bab:** Mengacu pada urutan Bab 1–50 *Minna no Nihongo I & II*, dengan penjelasan tata bahasa dan kalimat latihan ditulis ulang secara orisinal.
* **Goresan Aksara (*Stroke Order*):** **KanjiVG** (SVG path berlisensi terbuka untuk Hiragana, Katakana, dan Kanji).
* **Kosakata & Kanji:** **JMdict** & **KANJIDIC2** (dataset kamus/kanji terbuka).
* **Contoh Kalimat & Audio:** **Tatoeba Project** + **Web Speech API (`ja-JP`)** / TTS sebagai sumber suara awal.

### 8.2. Tech Stack & Struktur Proyek
* **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS.
* **Penyimpanan & Auth:** *Storage adapter* berbasis `localStorage` untuk mode *guest* di awal, siap dihubungkan ke Supabase/PostgreSQL untuk *Sign In* & *cloud sync*.
* **Struktur Folder:**
  ```text
  kotobapath/
  ├── src/
  │   ├── app/
  │   │   ├── page.tsx                  # Quick Entry (Guest mode + Sign In button)
  │   │   ├── onboarding/page.tsx       # Onboarding singkat (3 langkah)
  │   │   ├── path/page.tsx             # Learning Path (Hiragana -> Katakana -> Bab 1-50)
  │   │   ├── study/[slug]/page.tsx     # Halaman materi & referensi per tahap/bab
  │   │   ├── drill/[slug]/page.tsx     # Halaman latihan interaktif ala Tofugu
  │   │   ├── mistakes/page.tsx         # Latihan ulang item yang sering salah
  │   │   └── account/page.tsx          # Status Guest + UI placeholder Sign In / Sync
  │   ├── components/
  │   │   ├── path/                     # Komponen node & jalur learning path
  │   │   ├── study/                    # Tabel Kana, stroke viewer, kartu kosakata & bunpou
  │   │   ├── drill/                    # Drill input, word builder, feedback bar, settings drawer
  │   │   └── auth/                     # Status guest & modal/halaman Sign In (siap pakai)
  │   ├── data/
  │   │   ├── hiragana.ts
  │   │   ├── katakana.ts
  │   │   └── chapters/
  │   │       ├── n5/                   # bab-01.ts s.d. bab-25.ts
  │   │       └── n4/                   # bab-26.ts s.d. bab-50.ts
  │   ├── lib/
  │   │   ├── storage/                  # Guest localStorage adapter -> siap ke Cloud DB
  │   │   ├── audio.ts                  # Audio player + Web Speech API (ja-JP)
  │   │   └── drill-engine.ts           # Generator soal, mistake log & filter latihan
  │   └── types/
  │       └── curriculum.ts
  └── package.json