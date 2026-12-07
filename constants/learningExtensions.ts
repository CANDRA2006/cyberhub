/** Extra applied-study case for every lesson in the Indonesian curriculum. */
export type LearningExtension = { title: string; paragraphs: string[] };

export const LEARNING_EXTENSIONS: Record<string, LearningExtension> = {
  'web-http': {
    title: 'Pendalaman: Membaca satu transaksi web utuh',
    paragraphs: [
      'Gunakan aplikasi lokal untuk mencatat satu request dan response: metode, path, status, header, tipe konten, waktu respons, dan cookie yang disamarkan. Bedakan data yang terlihat pada transport terenkripsi dari metadata yang masih tampak pada sisi klien.',
      'Bandingkan respons ketika request valid dan ketika format input tidak sesuai. Jelaskan batas proteksi TLS dan catat kontrol aplikasi yang masih harus memvalidasi identitas, izin, dan isi request.',
    ],
  },
  'web-trust-boundaries': {
    title: 'Pendalaman: Menyusun matriks izin objek',
    paragraphs: [
      'Buat matriks dua peran dan tiga aksi terhadap satu objek contoh: baca, ubah, dan hapus. Untuk setiap sel, tetapkan pemilik, aturan izin server, serta respons yang diharapkan ketika pengguna tidak berhak.',
      'Uji matriks hanya dengan akun dan data lokal yang disediakan. Bukti yang baik menunjukkan pemeriksaan otorisasi di server pada setiap operasi, termasuk saat identifier objek diganti.',
    ],
  },
  'web-input-validation': {
    title: 'Pendalaman: Validasi berdasarkan konteks data',
    paragraphs: [
      'Pilih satu field contoh dan definisikan tipe, panjang maksimum, format yang diterima, normalisasi, serta perilaku ketika nilai ditolak. Uji karakter Unicode, spasi, string kosong, dan nilai yang melebihi batas pada form lokal.',
      'Bandingkan nilai mentah yang disimpan dengan nilai yang ditampilkan. Catat bahwa validasi server melindungi aturan bisnis, sedangkan encoding keluaran tetap harus menyesuaikan konteks HTML, atribut, JavaScript, atau URL.',
    ],
  },
  'web-sqli': {
    title: 'Pendalaman: Membuktikan query tetap terparameterisasi',
    paragraphs: [
      'Di database latihan berisi data sintetis, jalankan pencarian dengan input biasa, tanda kutip, dan teks yang menyerupai sintaks SQL. Bandingkan bentuk query sebelum dan sesudah refaktor ke prepared statement.',
      'Hasil yang benar memperlakukan semua input sebagai nilai, tidak mengubah struktur query, dan tidak membocorkan detail database ke respons pengguna. Sertakan uji regresi untuk kasus batas.',
    ],
  },
  'web-xss': {
    title: 'Pendalaman: Telusuri sumber data hingga sink aman',
    paragraphs: [
      'Pada halaman lokal, ikuti satu nilai dari URL atau form ke tempat ia ditampilkan. Tandai sumber, proses transformasi, dan sink akhir, lalu pastikan render teks menggunakan API yang melakukan escaping secara aman.',
      'Uji input yang mengandung markup sebagai data inert. Verifikasi tidak ada eksekusi, kebijakan CSP tetap menjadi lapisan tambahan, dan konten rich text memakai sanitizer dengan allowlist yang terawat.',
    ],
  },
  'web-csrf': {
    title: 'Pendalaman: Uji alur perubahan state dengan aman',
    paragraphs: [
      'Petakan endpoint lokal yang mengubah state, metode HTTP yang dipakai, sumber token anti-CSRF, atribut cookie sesi, serta pemeriksaan Origin. Perubahan state tidak boleh dijalankan melalui GET.',
      'Bandingkan request valid dengan request latihan tanpa token atau dengan Origin yang tidak cocok. Pastikan server menolak request dan tidak melakukan perubahan parsial.',
    ],
  },
  'web-auth-sessions': {
    title: 'Pendalaman: Tinjau siklus hidup sesi',
    paragraphs: [
      'Gambarkan keadaan sesi sebelum login, setelah login, setelah perubahan hak akses, saat idle, dan sesudah logout. Periksa rotasi identifier, masa berlaku, cookie Secure/HttpOnly/SameSite, serta proses invalidasi.',
      'Pada aplikasi latihan, pastikan token lama tidak dapat dipakai setelah logout atau reset kredensial. Jangan menaruh token sesi pada URL, log, atau penyimpanan yang dapat dibaca skrip tanpa alasan.',
    ],
  },
  'web-files-ssrf': {
    title: 'Pendalaman: Amankan batas unggah dan fetch URL',
    paragraphs: [
      'Rancang alur unggah dengan batas ukuran, pemeriksaan tipe berdasarkan isi file, nama acak, penyimpanan di lokasi non-eksekusi, dan pemeriksaan izin saat file diakses. Metadata file dari klien tidak boleh dianggap tepercaya.',
      'Untuk fitur fetch URL, gunakan allowlist tujuan, blokir alamat loopback/private/link-local setelah resolusi DNS, validasi ulang setiap redirect, dan batasi waktu serta ukuran respons. Uji hanya dengan endpoint lokal sintetis.',
    ],
  },
  'web-api-security': {
    title: 'Pendalaman: Tetapkan kontrak API dan batas sumber daya',
    paragraphs: [
      'Untuk satu endpoint latihan, dokumentasikan skema request/response, autentikasi, otorisasi per objek, properti yang boleh ditulis, ukuran payload, dan batas laju. Tolak properti yang tidak tercantum pada DTO.',
      'Buat uji untuk pengguna tanpa sesi, pengguna dengan izin berbeda, payload berlebih, dan request berulang. Catat kode status dan pastikan kegagalan tidak mengungkap stack trace atau data milik akun lain.',
    ],
  },
  'web-config-dependencies': {
    title: 'Pendalaman: Buat keputusan remediasi dependensi',
    paragraphs: [
      'Gunakan lockfile dan laporan pemindai pada repositori latihan. Untuk tiap temuan, catat paket langsung/tidak langsung, versi terdampak, apakah kode rentan masuk jalur runtime, serta versi perbaikan yang tersedia.',
      'Verifikasi perbaikan dengan build bersih dan pemindaian ulang. Simpan secret di pengelola rahasia, aktifkan pemindaian secret pada CI, dan jangan menutup temuan hanya dengan menghapus peringatan dari output.',
    ],
  },
  'web-test-report': {
    title: 'Pendalaman: Dari bukti ke rekomendasi yang dapat diuji',
    paragraphs: [
      'Untuk satu temuan di lab, tulis aset terdampak, prasyarat, langkah reproduksi minimum, bukti yang sudah disanitasi, dampak, dan kondisi yang membatasi dampak. Pisahkan fakta dari interpretasi.',
      'Tulis perbaikan yang dapat diverifikasi dan satu uji regresi. Setelah perbaikan, ulangi langkah yang sama dan dokumentasikan apakah kontrol server menolak kasus tidak sah tanpa merusak alur valid.',
    ],
  },
  'web-capstone-review': {
    title: 'Pendalaman: Susun paket tinjauan yang bisa direproduksi',
    paragraphs: [
      'Satukan diagram alur data, matriks izin, catatan validasi API, daftar temuan berprioritas, dan ruang lingkup pemeriksaan. Setiap klaim harus menunjuk ke bukti laboratorium yang sudah disanitasi.',
      'Minta rekan meninjau satu temuan tanpa melihat kesimpulan awal. Jika ia tidak dapat mengulang hasil dari instruksi dan dataset yang sama, lengkapi dokumentasi sebelum menyatakan temuan terverifikasi.',
    ],
  },
  'forensics-ethics': {
    title: 'Pendalaman: Menentukan batas pemeriksaan',
    paragraphs: [
      'Sebelum menyentuh dataset, catat dasar izin, pemilik, tujuan, rentang waktu, kategori data yang boleh diperiksa, dan pihak yang boleh menerima hasil. Gunakan dataset sintetis atau yang secara jelas disediakan untuk pelatihan.',
      'Buat log tindakan dengan waktu, operator, alasan, dan hasil. Minimalkan data pribadi yang disalin ke laporan dan hentikan pemeriksaan saat bukti berada di luar lingkup izin.',
    ],
  },
  'forensics-preservation': {
    title: 'Pendalaman: Verifikasi akuisisi dan dokumentasikan kegagalan',
    paragraphs: [
      'Catat identitas media, kondisi awal, write blocker, tool dan versinya, waktu mulai/selesai, ukuran citra, serta nilai hash sumber dan hasil. Kerjakan analisis pada salinan yang diverifikasi, bukan media asli.',
      'Jika akuisisi mengalami read error, jangan menyembunyikannya: catat sektor, opsi retry, dan dampak terhadap kelengkapan. Hash yang sama mendukung integritas salinan, tetapi tidak membuktikan bahwa prosedur akuisisi dilakukan dengan benar.',
    ],
  },
  'forensics-filesystems': {
    title: 'Pendalaman: Korelasikan metadata dan konten',
    paragraphs: [
      'Pilih file sintetis yang dihapus dari image latihan. Catat record sistem berkas, status alokasi, timestamp asli, zona waktu, ukuran, dan hash setelah pemulihan.',
      'Bandingkan metadata dari sumber berbeda sebelum menyimpulkan manipulasi waktu. Pemulihan carving mungkin kehilangan nama dan direktori; jelaskan keterbatasan itu dan hindari menyebut artefak tunggal sebagai bukti pasti.',
    ],
  },
  'forensics-timeline': {
    title: 'Pendalaman: Beri asal-usul pada setiap titik timeline',
    paragraphs: [
      'Untuk setiap peristiwa, simpan waktu asli, zona waktu sumber, waktu UTC hasil normalisasi, sumber artefak, metode ekstraksi, dan keyakinan. Tandai jam perangkat yang meleset dan kemungkinan artefak tertunda.',
      'Bangun urutan dari beberapa sumber independen. Bedakan urutan waktu dari hubungan sebab-akibat dan catat peristiwa yang tidak dapat dipastikan akibat log hilang atau retensi terbatas.',
    ],
  },
  'forensics-logs': {
    title: 'Pendalaman: Korelasikan autentikasi dan eksekusi',
    paragraphs: [
      'Buat tabel sintetis yang menghubungkan kegagalan login, login berhasil, proses yang dijalankan, hostname, akun, alamat sumber, dan waktu ternormalisasi. Pertahankan ID event dan query yang digunakan agar analis lain dapat mengulanginya.',
      'Validasi anomali terhadap baseline dan sumber lain sebelum menyebutnya serangan. Pertimbangkan perubahan kebijakan audit, log yang hilang, NAT, dan perbedaan zona waktu sebagai kemungkinan penjelasan.',
    ],
  },
  'forensics-hashes': {
    title: 'Pendalaman: Buat manifest bukti yang dapat diaudit',
    paragraphs: [
      'Buat manifest berisi ID bukti, nama file, ukuran byte, algoritma, digest, waktu perhitungan, tool, versi, dan pemeriksa. Hitung ulang digest saat bukti dipindahkan dan sebelum analisis lanjutan.',
      'Gunakan hash untuk mendeteksi perubahan, bukan untuk menyimpulkan asal, keaslian, atau makna file. Simpan bukti asli secara read-only dan lindungi manifest dari perubahan tanpa jejak.',
    ],
  },
  'forensics-memory': {
    title: 'Pendalaman: Jaga konteks dump memori',
    paragraphs: [
      'Catat keadaan mesin, pengguna yang hadir, waktu sistem, zona waktu, tool akuisisi, versi, dan perubahan yang mungkin dilakukan tool saat pengumpulan. Jika prosedur respons mengizinkan, dokumentasikan volatile data sebelum tindakan shutdown.',
      'Analisis salinan dump dengan profil yang sesuai dan simpan versi plugin serta output. Hasil plugin adalah petunjuk yang perlu dikorelasikan, bukan bukti final tanpa validasi konteks.',
    ],
  },
  'forensics-endpoints': {
    title: 'Pendalaman: Korelasikan artefak eksekusi endpoint',
    paragraphs: [
      'Bandingkan Prefetch, Amcache, Shimcache, shortcut, dan event log untuk satu program sintetis. Catat apa yang masing-masing artefak dapat dan tidak dapat buktikan, termasuk retensi dan perilaku versi Windows.',
      'Gunakan path, hash, waktu, dan konteks akun untuk menguji hipotesis eksekusi. Kehadiran artefak dapat mendukung aktivitas, tetapi tidak selalu membuktikan siapa yang memulai proses atau apakah program berhasil berjalan penuh.',
    ],
  },
  'forensics-network': {
    title: 'Pendalaman: Pertahankan konteks PCAP',
    paragraphs: [
      'Dokumentasikan titik capture, interface, filter, durasi, sinkronisasi waktu, packet loss, dan sumber dataset. Jaga salinan PCAP asli, hash file, serta catatan filter display yang digunakan dalam analisis.',
      'Untuk koneksi terenkripsi, pisahkan metadata yang diamati dari isi payload yang tidak dapat dibaca. Korelasikan alamat, waktu, DNS, volume, dan log endpoint serta nyatakan keterbatasan visibilitas.',
    ],
  },
  'forensics-malware-triage': {
    title: 'Pendalaman: Triage sampel tanpa mengaktifkannya',
    paragraphs: [
      'Mulai dengan hash, ukuran, tipe file, sumber, dan catatan chain of custody. Lakukan pemeriksaan statis pada salinan terisolasi dan hindari mengeksekusi sampel pada host kerja atau perangkat yang terhubung ke jaringan produksi.',
      'String, impor API, dan hasil scanner adalah indikator awal yang dapat salah atau sengaja dikaburkan. Simpan hasil tool beserta versinya dan eskalasi analisis dinamis hanya pada sandbox terisolasi yang disetujui.',
    ],
  },
  'forensics-report': {
    title: 'Pendalaman: Tulis kesimpulan dengan tingkat keyakinan',
    paragraphs: [
      'Susun setiap pernyataan dalam urutan klaim, artefak pendukung, metode, dan batasan. Gunakan kata yang sebanding dengan bukti dan bedakan “teramati”, “konsisten dengan”, dan “tidak dapat dipastikan”.',
      'Lampirkan tabel bukti, nilai hash, timeline, tool, dan prosedur reproduksi. Minta pemeriksa lain menelusuri satu kesimpulan dari artefak mentah hingga teks laporan.',
    ],
  },
  'forensics-capstone-case': {
    title: 'Pendalaman: Peer review rantai bukti',
    paragraphs: [
      'Lakukan pemeriksaan silang: satu orang menyusun timeline dan orang kedua mengulang ekstraksi dari salinan terverifikasi. Catat selisih hasil, asumsi waktu, dan perubahan metode.',
      'Kesimpulan akhir harus tetap terbatas pada data yang tersedia. Nyatakan bukti yang tidak dikumpulkan, sumber yang tidak dapat diverifikasi, dan pertanyaan yang memerlukan izin atau data tambahan.',
    ],
  },
  'crypto-foundations': {
    title: 'Pendalaman: Cocokkan primitive dengan kebutuhan',
    paragraphs: [
      'Untuk data contoh, tulis properti yang dibutuhkan: kerahasiaan, integritas, autentikasi, atau verifikasi asal. Pilih primitive sesuai kebutuhan dan jelaskan mengapa encoding, checksum, hash, MAC, tanda tangan, dan enkripsi tidak dapat saling menggantikan.',
      'Gunakan pustaka dan algoritma standar yang masih dipelihara. Catat sumber kunci, ukuran data, model ancaman, dan perilaku ketika validasi gagal.',
    ],
  },
  'crypto-encoding-hash': {
    title: 'Pendalaman: Bedakan transformasi reversibel dan digest',
    paragraphs: [
      'Gunakan file sintetis yang sama untuk membandingkan encoding Base64, hash SHA-256, dan checksum. Catat apakah hasil dapat dibalik tanpa kunci, memiliki panjang tetap, serta dapat mendeteksi perubahan.',
      'Jangan gunakan hash cepat untuk menyimpan password. Untuk password, gunakan fungsi derivasi khusus dengan salt unik dan parameter biaya yang dapat dikalibrasi.',
    ],
  },
  'crypto-symmetric': {
    title: 'Pendalaman: Uji autentikasi ciphertext',
    paragraphs: [
      'Dengan pustaka standar dan data sintetis, enkripsi pesan menggunakan mode AEAD. Simpan nonce, ciphertext, tag, dan associated data dalam format yang terdokumentasi; jangan gunakan ulang nonce ketika mode mensyaratkan keunikan.',
      'Ubah satu byte ciphertext atau associated data lalu pastikan dekripsi gagal secara tertutup. Jangan mengembalikan plaintext parsial atau membocorkan detail internal saat tag tidak valid.',
    ],
  },
  'crypto-key-management': {
    title: 'Pendalaman: Petakan siklus hidup dan pemulihan kunci',
    paragraphs: [
      'Gambarkan pembuatan, distribusi, penyimpanan, penggunaan, rotasi, pencabutan, pemulihan, dan pemusnahan kunci. Tetapkan peran yang dapat menjalankan setiap tahap serta log audit yang tidak memuat material kunci.',
      'Simulasikan rotasi versi pada data latihan: pastikan ciphertext lama tetap dapat dibaca dengan kunci yang sah selama masa migrasi dan tidak dapat diakses setelah kunci benar-benar dicabut.',
    ],
  },
  'crypto-public-key': {
    title: 'Pendalaman: Verifikasi identitas dan trust anchor',
    paragraphs: [
      'Pada pasangan kunci latihan, tentukan operasi yang memakai kunci publik dan kunci privat. Jangan mengirim kunci privat; verifikasi fingerprint kunci publik melalui kanal terpisah yang dipercaya.',
      'Untuk sertifikat, periksa nama host, masa berlaku, rantai sertifikat, dan status validasi. Enkripsi ke kunci publik hanya aman jika pemilik kunci publik telah diikat ke identitas yang benar.',
    ],
  },
  'crypto-rsa-signatures': {
    title: 'Pendalaman: Bedakan tanda tangan dan enkripsi RSA',
    paragraphs: [
      'Gunakan pustaka kriptografi untuk menandatangani pesan uji dan memverifikasinya. Ubah isi pesan dan pastikan verifikasi gagal; jangan menerapkan operasi RSA mentah atau padding buatan sendiri.',
      'Catat algoritma padding dan hash yang dipakai, format tanda tangan, rotasi kunci, serta bagaimana verifier memperoleh kunci publik tepercaya.',
    ],
  },
  'crypto-randomness': {
    title: 'Pendalaman: Tinjau sumber entropy pada alur aplikasi',
    paragraphs: [
      'Cari nilai acak yang dipakai untuk token, nonce, salt, atau identifier pada contoh kode. Pastikan kebutuhan keamanan memakai generator kriptografis dari runtime atau pustaka platform, bukan pseudo-random untuk animasi/simulasi.',
      'Evaluasi panjang, masa berlaku, penggunaan ulang, penyimpanan, dan penanganan kegagalan sumber entropy. Nilai yang tampak acak belum cukup tanpa desain siklus hidup yang aman.',
    ],
  },
  'crypto-passwords': {
    title: 'Pendalaman: Kalibrasi penyimpanan password',
    paragraphs: [
      'Di lingkungan latihan, gunakan algoritma password hashing yang direkomendasikan dan salt unik per akun. Catat parameter biaya serta ukur waktu pada perangkat server yang representatif sebelum menentukan nilainya.',
      'Uji migrasi parameter: hash lama harus dapat diverifikasi lalu diperbarui saat login berhasil. Jangan menyimpan password asli, memakai hash cepat umum, atau mencatat password dalam log.',
    ],
  },
  'crypto-tls': {
    title: 'Pendalaman: Validasi identitas endpoint TLS',
    paragraphs: [
      'Pada endpoint lab atau domain yang Anda miliki, periksa versi TLS yang dinegosiasikan, nama host sertifikat, tanggal berlaku, rantai penerbit, dan cipher suite. Catat waktu pengujian serta versi tool.',
      'Jangan mematikan verifikasi sertifikat untuk “memperbaiki” koneksi. Jika validasi gagal, cari akar masalah seperti nama host salah, rantai tidak lengkap, atau sertifikat kedaluwarsa.',
    ],
  },
  'crypto-misuse': {
    title: 'Pendalaman: Tinjau alur penggunaan API kriptografi',
    paragraphs: [
      'Pilih satu fungsi kriptografi di repositori latihan dan telusuri asal kunci, parameter, format hasil, serta penanganan error. Cocokkan penggunaan API dengan dokumentasi pustaka dan standar terkait.',
      'Ubah input atau parameter pada pengujian lokal untuk memastikan kegagalan validasi tidak diabaikan. Temuan scanner perlu ditriase manual dan diperbaiki melalui perubahan desain, bukan sekadar menyamarkan pola kode.',
    ],
  },
  'crypto-ctf': {
    title: 'Pendalaman: Hubungkan kelemahan CTF dengan mitigasi',
    paragraphs: [
      'Untuk tantangan latihan yang berizin, tulis asumsi, petunjuk matematis, dan alasan parameter membuat solusi mungkin. Hindari menguji layanan eksternal atau memakai teknik tantangan pada data nyata.',
      'Setelah menyelesaikan soal, tulis pelajaran defensif: parameter standar apa yang mencegah masalah, bagaimana pustaka aman mengurangi risiko, dan kontrol apa yang mendeteksi implementasi keliru.',
    ],
  },
  'crypto-capstone-design': {
    title: 'Pendalaman: Tinjau rancangan dengan skenario kegagalan',
    paragraphs: [
      'Minta reviewer menilai diagram tanpa diberi tahu pilihan primitive. Reviewer harus dapat menemukan trust boundary, pemilik kunci, aturan nonce, jalur rotasi, dan perilaku saat autentikasi gagal.',
      'Prioritaskan rancangan yang gagal secara tertutup dan dapat dipulihkan dengan aman. Catat asumsi yang belum dibuktikan dan hindari klaim bahwa satu primitive menyelesaikan seluruh masalah aplikasi.',
    ],
  },
  'network-models': {
    title: 'Pendalaman: Petakan protokol ke titik observasi',
    paragraphs: [
      'Pilih satu koneksi uji dan gambar enkapsulasi dari aplikasi ke frame jaringan. Catat alamat, port, protokol, gateway, dan lapisan tempat kontrol keamanan atau log dapat mengamati koneksi.',
      'Bandingkan koneksi TCP yang sukses dengan koneksi gagal menggunakan data sintetis. Bedakan timeout, penolakan firewall, kegagalan DNS, dan layanan yang tidak mendengarkan.',
    ],
  },
  'network-l2-routing': {
    title: 'Pendalaman: Verifikasi lintasan antar-subnet',
    paragraphs: [
      'Gunakan alamat IP sintetis untuk menentukan network ID, broadcast, host range, dan gateway. Gambarkan lintasan paket melewati router dan aturan ACL yang berlaku di setiap batas.',
      'Uji konfigurasi hanya pada simulator atau lab. Validasi tabel routing dan aturan deny dengan kasus yang diizinkan serta ditolak, lalu catat dampak terhadap layanan yang sah.',
    ],
  },
  'network-dns': {
    title: 'Pendalaman: Periksa jawaban DNS dan trust chain',
    paragraphs: [
      'Pada domain uji, catat resolver, tipe record, TTL, jawaban, dan waktu query. Bila menguji DNSSEC, periksa rantai validasi sampai trust anchor serta bedakan jawaban tervalidasi dari sekadar record RRSIG yang hadir.',
      'Bandingkan hasil resolver yang berbeda dan dokumentasikan cache serta kegagalan validasi. Jangan mengubah record domain yang tidak Anda kelola.',
    ],
  },
  'network-tls': {
    title: 'Pendalaman: Analisis metadata TLS dengan batas privasi',
    paragraphs: [
      'Gunakan capture dari lab yang diotorisasi dan catat handshake, versi, sertifikat yang terlihat, nama server bila tersedia, durasi, serta volume aliran. Jangan menyimpulkan isi aplikasi dari metadata saja.',
      'Pastikan capture tidak menyimpan kredensial atau data pengguna yang tidak diperlukan. Simpan filter dan alasan pengumpulan, lalu hapus data sesuai kebijakan retensi lab.',
    ],
  },
  'network-firewalls': {
    title: 'Pendalaman: Uji aturan firewall dengan matriks alur',
    paragraphs: [
      'Tuliskan sumber, tujuan, protokol, port, alasan bisnis, pemilik, dan masa berlaku setiap aturan. Letakkan aturan spesifik sebelum aturan umum dan gunakan default deny untuk trafik yang tidak disetujui.',
      'Uji alur yang diizinkan dan ditolak dari host lab, tinjau hit counter/log, dan pastikan perubahan memiliki prosedur rollback. Jangan menerapkan aturan uji pada jaringan produksi tanpa persetujuan.',
    ],
  },
  'network-segmentation': {
    title: 'Pendalaman: Buktikan isolasi dan jalur yang diperlukan',
    paragraphs: [
      'Kelompokkan aset lab berdasarkan fungsi dan sensitivitas. Buat matriks komunikasi minimum antar-zona serta kontrol identitas yang diperlukan untuk jalur administrasi.',
      'Verifikasi bahwa komunikasi lintas-segmen yang tidak diperlukan ditolak dan alur bisnis tetap berfungsi. Catat jalur pengecualian, pemilik, serta risiko jika aturan tersebut disalahgunakan.',
    ],
  },
  'network-packet-capture': {
    title: 'Pendalaman: Validasi kualitas dan privasi capture',
    paragraphs: [
      'Sebelum capture, tetapkan interface, filter, jumlah paket atau durasi, tujuan, dan otorisasi. Sesudahnya, ukur packet loss, pastikan timestamp dapat dikorelasikan, dan hash file asli.',
      'Gunakan display filter untuk menjawab pertanyaan tertentu, bukan mengumpulkan semua trafik tanpa batas. Sanitasi payload sensitif saat membagikan bukti dan catat transformasi yang dilakukan.',
    ],
  },
  'network-service-inventory': {
    title: 'Pendalaman: Batasi inventarisasi ke aset yang diizinkan',
    paragraphs: [
      'Sebelum pemindaian lab, tulis daftar host dan port yang disetujui, rentang waktu, batas laju, kontak darurat, serta kondisi penghentian. Mulai dari opsi paling ringan yang menjawab kebutuhan inventaris.',
      'Bandingkan hasil pemindaian dengan inventaris pemilik aset. Banner service dapat keliru atau dipalsukan; konfirmasi versi dari sumber yang berwenang dan dokumentasikan ketidakpastian.',
    ],
  },
  'network-monitoring': {
    title: 'Pendalaman: Buat alert yang dapat ditindaklanjuti',
    paragraphs: [
      'Untuk satu pola simulasi, tentukan sumber data, baseline, ambang, tingkat keparahan, konteks aset, dan langkah triase. Sertakan contoh benign agar analis dapat mengukur false positive.',
      'Korelasi alert dengan autentikasi, endpoint, dan perubahan jaringan sebelum eskalasi. Ukur waktu deteksi, kualitas bukti, dan alasan penutupan tanpa menganggap satu signature sebagai konfirmasi kompromi.',
    ],
  },
  'network-wifi': {
    title: 'Pendalaman: Periksa konfigurasi Wi-Fi dari sisi operasional',
    paragraphs: [
      'Pada router lab, catat mode enkripsi, konfigurasi autentikasi, versi firmware, akses administrasi, jaringan tamu, dan isolasi klien. Gunakan kata sandi uji dan jangan melakukan capture kredensial pengguna nyata.',
      'Uji bahwa perangkat tamu tidak dapat mencapai perangkat administrasi atau segmen internal. Simpan konfigurasi sebelum perubahan dan dokumentasikan langkah pemulihan.',
    ],
  },
  'network-incident': {
    title: 'Pendalaman: Jalankan tabletop respons jaringan',
    paragraphs: [
      'Simulasikan alert pada host uji dan jalankan runbook: validasi, penentuan pemilik, tingkat dampak, containment yang disetujui, pengumpulan bukti, dan komunikasi internal.',
      'Tentukan kondisi untuk isolasi, pengecualian layanan kritis, otoritas yang menyetujui tindakan, dan cara rollback. Catat keputusan serta alasan agar respons dapat ditinjau setelah latihan.',
    ],
  },
  'network-capstone-defense': {
    title: 'Pendalaman: Uji rancangan pertahanan dalam tabletop',
    paragraphs: [
      'Berikan topologi dan matriks alur kepada rekan yang berperan sebagai operator. Simulasikan satu alert dan minta operator menemukan aset, jalur yang perlu diputus, bukti yang harus dipertahankan, serta pemilik keputusan.',
      'Perbarui diagram dan runbook berdasarkan langkah yang tidak jelas. Hasil akhir harus dapat dijalankan oleh orang lain tanpa menebak ruang lingkup, dampak layanan, atau prosedur pemulihan.',
    ],
  },
};
