export type LearningQuiz = {
  question: string;
  options: [string, string, string];
  correctOptionIndex: number;
  explanation: string;
};

export const LEARNING_QUIZZES: Record<string, LearningQuiz> = {
  'web-http': {
    question: 'Apa yang dilindungi HTTPS, dan apa yang tetap harus diperiksa di sisi aplikasi?',
    options: [
      'HTTPS melindungi data saat dikirim; logika aplikasi dan kontrol akses tetap perlu diamankan.',
      'HTTPS otomatis mencegah semua bug pada server.',
      'HTTPS hanya menyembunyikan URL dari pemilik jaringan.',
    ],
    correctOptionIndex: 0,
    explanation: 'TLS melindungi komunikasi dalam perjalanan, tetapi tidak memperbaiki logika atau izin aplikasi.',
  },
  'web-trust-boundaries': {
    question: 'Apa kontrol utama agar pengguna tidak dapat membaca objek milik akun lain?',
    options: [
      'Menyembunyikan tombol di antarmuka.',
      'Memeriksa kepemilikan dan izin pada server untuk setiap permintaan objek.',
      'Membuat ID objek lebih panjang dan sulit ditebak.',
    ],
    correctOptionIndex: 1,
    explanation: 'Keputusan otorisasi harus dibuat server pada setiap operasi, terlepas dari tampilan atau bentuk ID.',
  },
  'web-input-validation': {
    question: 'Bagaimana cara aman menampilkan teks pengguna pada halaman web?',
    options: [
      'Menghapus beberapa kata yang terlihat berbahaya.',
      'Menganggap input valid jika formulir sudah diperiksa di browser.',
      'Melakukan encoding output sesuai konteks dan memakai API DOM yang aman.',
    ],
    correctOptionIndex: 2,
    explanation: 'Encoding sesuai konteks mencegah teks ditafsirkan sebagai kode; validasi klien saja mudah dilewati.',
  },
  'web-sqli': {
    question: 'Mengapa query terparameter membantu mencegah SQL injection?',
    options: [
      'Nilai input dikirim terpisah dari struktur perintah SQL.',
      'Query menghapus seluruh karakter tanda baca secara otomatis.',
      'Database menolak semua permintaan dari pengguna biasa.',
    ],
    correctOptionIndex: 0,
    explanation: 'Parameter memisahkan kode SQL dari data sehingga input tidak ditafsirkan sebagai bagian dari perintah.',
  },
  'web-xss': {
    question: 'API browser mana yang tepat untuk menampilkan input sebagai teks biasa?',
    options: [
      'Menempelkan input langsung ke innerHTML.',
      'Menggunakan textContent.',
      'Menyimpan input di URL lalu membukanya kembali.',
    ],
    correctOptionIndex: 1,
    explanation: 'textContent memperlakukan nilai sebagai teks, bukan markup atau skrip.',
  },
  'web-csrf': {
    question: 'Kontrol mana yang membantu memastikan permintaan perubahan data memang berasal dari sesi pengguna?',
    options: [
      'Memakai GET untuk semua operasi agar mudah diuji.',
      'Mengandalkan tombol konfirmasi di browser.',
      'Memvalidasi token CSRF yang terikat ke sesi untuk tindakan perubahan.',
    ],
    correctOptionIndex: 2,
    explanation: 'Token CSRF yang divalidasi server membantu membedakan permintaan aplikasi yang sah dari permintaan lintas situs.',
  },
  'web-auth-sessions': {
    question: 'Kapan ID sesi sebaiknya dirotasi?',
    options: [
      'Setelah login atau perubahan hak akses.',
      'Hanya saat aplikasi dihapus dari perangkat.',
      'Tidak perlu dirotasi jika kata sandi panjang.',
    ],
    correctOptionIndex: 0,
    explanation: 'Rotasi setelah perubahan autentikasi mencegah sesi lama dipakai untuk mempertahankan akses yang tidak semestinya.',
  },
  'web-files-ssrf': {
    question: 'Apa langkah penting untuk membatasi risiko SSRF pada fitur pengambil URL?',
    options: [
      'Menerima semua protokol selama URL terlihat valid.',
      'Membatasi host dengan allowlist dan memeriksa alamat tujuan setelah resolusi DNS serta redirect.',
      'Memblokir hanya URL yang mengandung kata localhost.',
    ],
    correctOptionIndex: 1,
    explanation: 'Pemeriksaan host, alamat privat, protokol, dan redirect perlu dilakukan berlapis karena nama host dapat mengarah ke tujuan berbeda.',
  },
  'web-api-security': {
    question: 'Di mana endpoint API harus memeriksa izin pengguna atas suatu objek?',
    options: [
      'Hanya di aplikasi mobile sebelum request dikirim.',
      'Hanya saat objek pertama kali dibuat.',
      'Di server pada setiap request yang membaca atau mengubah objek.',
    ],
    correctOptionIndex: 2,
    explanation: 'Klien dapat dimodifikasi, jadi server perlu memvalidasi autentikasi dan otorisasi objek untuk setiap request.',
  },
  'web-config-dependencies': {
    question: 'Di mana secret server seharusnya disimpan?',
    options: [
      'Di konfigurasi server atau secret manager, bukan di bundel klien.',
      'Di file JavaScript aplikasi yang sudah diminifikasi.',
      'Di komentar kode agar tim mudah menemukannya.',
    ],
    correctOptionIndex: 0,
    explanation: 'Kode klien dapat diunduh dan diperiksa; secret server perlu berada di lingkungan server dengan akses terbatas.',
  },
  'web-test-report': {
    question: 'Apa yang membuat laporan temuan keamanan aman dan mudah ditindaklanjuti?',
    options: [
      'Mengirim seluruh data pengguna agar bukti lengkap.',
      'Mencantumkan reproduksi minimum, dampak, versi, dan bukti yang sudah disamarkan.',
      'Menyertakan daftar semua sistem publik yang mungkin terdampak.',
    ],
    correctOptionIndex: 1,
    explanation: 'Laporan sebaiknya cukup untuk memvalidasi masalah tanpa membuka data sensitif atau melampaui ruang lingkup.',
  },
  'web-capstone-review': {
    question: 'Apa yang harus dilakukan sebelum memeriksa aplikasi web dalam capstone?',
    options: [
      'Memastikan izin dan ruang lingkup, lalu memakai akun dan lingkungan latihan yang disediakan.',
      'Memindai domain publik yang terlihat mirip agar hasilnya lebih realistis.',
      'Menguji layanan produksi selama jam sibuk untuk mendapatkan lebih banyak data.',
    ],
    correctOptionIndex: 0,
    explanation: 'Pengujian hanya boleh dilakukan pada aset yang tercakup izin. Bukti perlu disanitasi dan temuan diverifikasi sesudah perbaikan.',
  },
  'forensics-capstone-case': {
    question: 'Apa yang paling mendukung kesimpulan forensik yang dapat diaudit?',
    options: [
      'Kesimpulan yang mengikuti asumsi awal tanpa menyimpan catatan pemeriksaan.',
      'Artefak terverifikasi, metode terdokumentasi, dan pemisahan fakta dari interpretasi.',
      'Satu timestamp tanpa konteks atau informasi zona waktu.',
    ],
    correctOptionIndex: 1,
    explanation: 'Integritas bukti, chain of custody, metode yang dapat diulang, serta batasan analisis memungkinkan pemeriksa lain menilai kesimpulan.',
  },
  'crypto-capstone-design': {
    question: 'Pilihan mana yang paling tepat saat meninjau enkripsi data aplikasi?',
    options: [
      'Membuat algoritma sendiri agar kebutuhan aplikasi terpenuhi persis.',
      'Memakai encoding Base64 karena mudah dibalik oleh aplikasi.',
      'Menggunakan pustaka terpelihara dan mode standar, dengan nonce serta siklus hidup kunci yang jelas.',
    ],
    correctOptionIndex: 2,
    explanation: 'Primitive standar dan pustaka teruji mengurangi risiko kesalahan implementasi; pengelolaan nonce dan kunci tetap harus dirancang.',
  },
  'network-capstone-defense': {
    question: 'Apa tujuan utama matriks alur jaringan pada rancangan pertahanan?',
    options: [
      'Mendokumentasikan komunikasi yang dibutuhkan dan menolak akses lain secara eksplisit.',
      'Mengizinkan seluruh segmen berkomunikasi agar troubleshooting mudah.',
      'Menghilangkan semua log agar tidak ada data sensitif yang tersimpan.',
    ],
    correctOptionIndex: 0,
    explanation: 'Alur yang jelas mendukung segmentasi, membatasi pergerakan lateral, dan menyediakan dasar untuk validasi serta respons insiden.',
  },
  'forensics-ethics': {
    question: 'Apa yang perlu ditetapkan sebelum mengumpulkan bukti digital?',
    options: [
      'Alat analisis yang paling populer.',
      'Perkiraan penyebab insiden.',
      'Otorisasi, tujuan, aset, rentang waktu, dan jenis data dalam ruang lingkup.',
    ],
    correctOptionIndex: 2,
    explanation: 'Ruang lingkup yang disetujui mencegah pengumpulan data yang tidak relevan atau tidak berwenang.',
  },
  'forensics-preservation': {
    question: 'Apa yang paling tepat dilakukan untuk memeriksa integritas salinan bukti?',
    options: [
      'Menghitung hash sebelum dan sesudah transfer lalu mencatat chain of custody.',
      'Mengganti nama file agar terlihat berbeda dari sumbernya.',
      'Membuka dan menyimpan ulang file sumber menggunakan aplikasi biasa.',
    ],
    correctOptionIndex: 0,
    explanation: 'Hash membantu mendeteksi perubahan pada salinan; chain of custody mencatat siapa yang menangani bukti dan kapan.',
  },
  'forensics-filesystems': {
    question: 'Mengapa timestamp file tidak boleh dipakai sebagai satu-satunya dasar kronologi?',
    options: [
      'Timestamp selalu menunjukkan waktu UTC.',
      'Jam perangkat, zona waktu, aplikasi, atau proses penyalinan dapat mengubah interpretasinya.',
      'Sistem berkas tidak pernah menyimpan metadata waktu.',
    ],
    correctOptionIndex: 1,
    explanation: 'Timestamp perlu ditafsirkan bersama zona waktu, jam perangkat, sumber, dan artefak lain.',
  },
  'forensics-timeline': {
    question: 'Bagaimana cara menjaga konversi waktu tetap dapat diaudit?',
    options: [
      'Menghapus timestamp asli setelah dikonversi.',
      'Menyimpan hanya waktu lokal tanpa zona waktu.',
      'Menyimpan timestamp asli dan salinan waktu yang dinormalisasi ke UTC.',
    ],
    correctOptionIndex: 2,
    explanation: 'Mencatat waktu asli dan UTC memungkinkan pembaca meninjau ulang konversi serta zona waktu sumber.',
  },
  'forensics-logs': {
    question: 'Apa langkah yang baik saat log terlihat mendukung satu dugaan insiden?',
    options: [
      'Mencocokkan periode, zona waktu, dan sumber lain sebelum menarik kesimpulan.',
      'Menganggap semua log lengkap dan tidak mungkin berubah.',
      'Menghapus log yang tidak sesuai dengan dugaan awal.',
    ],
    correctOptionIndex: 0,
    explanation: 'Log dapat tidak lengkap atau berubah; korelasi sumber independen dan pencatatan keterbatasan memperkuat analisis.',
  },
  'forensics-hashes': {
    question: 'Apa yang dapat dibuktikan oleh hash kriptografis yang cocok?',
    options: [
      'Siapa yang membuat file tersebut.',
      'Bahwa dua konten memiliki nilai hash sama, sehingga perubahan dapat dideteksi dengan kuat.',
      'Bahwa isi file benar dan tidak berbahaya.',
    ],
    correctOptionIndex: 1,
    explanation: 'Hash membantu memeriksa integritas konten, tetapi tidak menetapkan pembuat atau kebenaran isi file.',
  },
  'forensics-memory': {
    question: 'Mengapa pengumpulan memori perlu dilakukan dengan cepat dan dicatat?',
    options: [
      'Karena memori selalu berisi seluruh riwayat perangkat.',
      'Agar proses analisis bisa melewati otorisasi.',
      'Karena data volatil dapat berubah atau hilang ketika perangkat terus berjalan.',
    ],
    correctOptionIndex: 2,
    explanation: 'Memori bersifat volatil; tindakan pengumpulan dapat mengubah keadaan sehingga alat dan waktunya harus dicatat.',
  },
  'forensics-endpoints': {
    question: 'Apa pendekatan yang membantu menilai aktivitas mencurigakan pada endpoint?',
    options: [
      'Menghubungkan artefak akun, proses, perangkat, dan waktu dari sumber yang relevan.',
      'Menilai satu nama file tanpa konteks.',
      'Menganggap aktivitas administrator selalu normal.',
    ],
    correctOptionIndex: 0,
    explanation: 'Konteks lintas artefak membantu membedakan aktivitas biasa dari kejadian yang perlu diselidiki.',
  },
  'forensics-network': {
    question: 'Sebelum mengumpulkan PCAP pada jaringan organisasi, apa yang harus dilakukan?',
    options: [
      'Merekam semua jaringan selama mungkin.',
      'Memastikan izin dan membatasi titik, durasi, serta data yang dikumpulkan.',
      'Membagikan hasil capture ke penyimpanan publik untuk kolaborasi.',
    ],
    correctOptionIndex: 1,
    explanation: 'Capture dapat berisi informasi pribadi atau rahasia; otorisasi dan minimisasi data tetap diperlukan.',
  },
  'forensics-malware-triage': {
    question: 'Apa tindakan awal yang lebih aman untuk file yang dicurigai berbahaya?',
    options: [
      'Menjalankannya pada laptop kerja untuk melihat perilakunya.',
      'Mengirimkannya ke semua kontak agar dapat diperiksa.',
      'Menjaga sampel, mencatat hash, dan menganalisisnya dalam lingkungan terisolasi yang diizinkan.',
    ],
    correctOptionIndex: 2,
    explanation: 'Lingkungan terisolasi mengurangi risiko eksekusi tak sengaja; simpan konteks dan integritas sampel.',
  },
  'forensics-report': {
    question: 'Bagaimana laporan investigasi sebaiknya menyajikan kesimpulan?',
    options: [
      'Memisahkan fakta yang diamati dari hipotesis, serta menyebutkan sumber dan batasan bukti.',
      'Menghapus semua ketidakpastian agar laporan lebih meyakinkan.',
      'Menampilkan data pribadi tanpa penyamaran supaya lengkap.',
    ],
    correctOptionIndex: 0,
    explanation: 'Pemisahan fakta dan hipotesis membuat pembaca memahami tingkat keyakinan serta keterbatasan analisis.',
  },
  'crypto-foundations': {
    question: 'Apa yang sebaiknya dilakukan sebelum memilih algoritme kriptografi?',
    options: [
      'Memilih algoritme terpanjang yang ditemukan di internet.',
      'Menentukan aset, ancaman, dan kebutuhan seperti kerahasiaan, integritas, atau autentikasi.',
      'Membuat algoritme sendiri agar sesuai aplikasi.',
    ],
    correctOptionIndex: 1,
    explanation: 'Tujuan keamanan dan model ancaman menentukan mekanisme yang dibutuhkan; implementasi perlu memakai standar teruji.',
  },
  'crypto-encoding-hash': {
    question: 'Apa perbedaan utama encoding dan hash?',
    options: [
      'Encoding selalu rahasia, sedangkan hash dapat dibalik dengan kunci.',
      'Keduanya selalu dapat dibalik ke data asli.',
      'Encoding dirancang agar dapat dibalik; hash kriptografis menghasilkan ringkasan satu arah.',
    ],
    correctOptionIndex: 2,
    explanation: 'Encoding adalah representasi data, sedangkan hash menghasilkan digest untuk pemeriksaan seperti integritas.',
  },
  'crypto-symmetric': {
    question: 'Apa manfaat mode enkripsi terautentikasi seperti AEAD?',
    options: [
      'Melindungi kerahasiaan sekaligus mendeteksi perubahan pada ciphertext atau data terkait.',
      'Menghilangkan kebutuhan untuk melindungi kunci.',
      'Membuat semua algoritme lama otomatis aman.',
    ],
    correctOptionIndex: 0,
    explanation: 'AEAD menggabungkan enkripsi dan pemeriksaan integritas; kunci dan nonce tetap harus dikelola dengan benar.',
  },
  'crypto-key-management': {
    question: 'Apa praktik yang membantu mengurangi risiko kebocoran kunci?',
    options: [
      'Menyimpan kunci di source code agar mudah dicadangkan.',
      'Membatasi akses, menyimpan kunci terpisah dari data, dan menyiapkan rotasi serta pencabutan.',
      'Menggunakan satu kunci yang sama tanpa batas waktu.',
    ],
    correctOptionIndex: 1,
    explanation: 'Siklus hidup kunci mencakup penyimpanan, izin minimal, rotasi, pencadangan, dan pencabutan.',
  },
  'crypto-public-key': {
    question: 'Mengapa fingerprint kunci publik perlu diverifikasi melalui saluran tepercaya?',
    options: [
      'Agar kunci privat dapat dibagikan juga.',
      'Agar ukuran ciphertext menjadi selalu lebih kecil.',
      'Agar kunci penyerang tidak diterima sebagai identitas pihak yang benar.',
    ],
    correctOptionIndex: 2,
    explanation: 'Kunci publik yang belum diverifikasi dapat diganti, sehingga identitas lawan komunikasi perlu dipastikan.',
  },
  'crypto-rsa-signatures': {
    question: 'Apa perbedaan tujuan tanda tangan digital dan enkripsi RSA?',
    options: [
      'Tanda tangan membantu memverifikasi asal dan integritas; enkripsi bertujuan menjaga kerahasiaan.',
      'Tanda tangan menyembunyikan pesan, sedangkan enkripsi membuktikan siapa penulisnya.',
      'Keduanya identik dan dapat saling menggantikan.',
    ],
    correctOptionIndex: 0,
    explanation: 'Tanda tangan dan enkripsi adalah operasi berbeda dengan skema serta tujuan masing-masing.',
  },
  'crypto-randomness': {
    question: 'Sumber mana yang tepat untuk membuat token keamanan atau nonce?',
    options: [
      'Nomor urut berdasarkan waktu.',
      'Generator acak kriptografis dari pustaka platform yang teruji.',
      'Math.random atau nama pengguna.',
    ],
    correctOptionIndex: 1,
    explanation: 'Nilai keamanan harus sulit diprediksi; gunakan sumber acak kriptografis dan ikuti aturan nonce algoritme.',
  },
  'crypto-passwords': {
    question: 'Bagaimana kata sandi sebaiknya disimpan di layanan?',
    options: [
      'Sebagai teks biasa di database privat.',
      'Dengan enkripsi simetris dan satu kunci bersama untuk semua akun.',
      'Dengan fungsi derivasi kata sandi yang adaptif, salt unik, dan parameter kerja yang sesuai.',
    ],
    correctOptionIndex: 2,
    explanation: 'Fungsi khusus kata sandi seperti Argon2id atau bcrypt memperlambat tebakan dan memakai salt unik per kata sandi.',
  },
  'crypto-tls': {
    question: 'Apa yang harus diperiksa klien ketika memvalidasi sertifikat TLS?',
    options: [
      'Kecocokan nama host dan rantai sertifikat yang tepercaya.',
      'Hanya warna ikon gembok di browser.',
      'Bahwa sertifikat disimpan sebagai file di server.',
    ],
    correctOptionIndex: 0,
    explanation: 'Validasi nama host dan rantai kepercayaan membantu klien memastikan identitas server.',
  },
  'crypto-misuse': {
    question: 'Mengapa memakai ulang nonce pada beberapa operasi dapat berbahaya?',
    options: [
      'Nonce harus selalu disembunyikan dari penerima.',
      'Penggunaan ulang dapat merusak jaminan keamanan tertentu pada algoritme.',
      'Nonce membuat kunci otomatis kedaluwarsa.',
    ],
    correctOptionIndex: 1,
    explanation: 'Persyaratan keunikan nonce bergantung pada algoritme; pelanggaran dapat membocorkan informasi atau merusak autentikasi.',
  },
  'crypto-ctf': {
    question: 'Di lingkungan mana latihan kriptografi CTF sebaiknya dilakukan?',
    options: [
      'Pada akun dan file milik orang lain yang mudah ditemukan.',
      'Pada layanan publik tanpa meminta izin.',
      'Pada soal, file, atau endpoint yang memang disediakan penyelenggara.',
    ],
    correctOptionIndex: 2,
    explanation: 'Batas tantangan menentukan ruang lingkup; jangan menerapkan teknik pada data atau layanan tanpa izin.',
  },
  'network-models': {
    question: 'Dalam jaringan, apa fungsi port pada sebuah alamat IP?',
    options: [
      'Membantu memilih layanan atau proses tujuan pada host.',
      'Menggantikan alamat IP untuk memilih lokasi host.',
      'Menentukan apakah payload sudah terenkripsi.',
    ],
    correctOptionIndex: 0,
    explanation: 'IP membantu mengarahkan paket ke host, sedangkan port mengidentifikasi layanan pada host tersebut.',
  },
  'network-l2-routing': {
    question: 'Kapan host biasanya mengirim paket melalui default gateway?',
    options: [
      'Untuk setiap komunikasi dengan perangkat di subnet lokal.',
      'Saat alamat tujuan berada di jaringan lain di luar subnet lokal.',
      'Hanya ketika DNS tidak merespons.',
    ],
    correctOptionIndex: 1,
    explanation: 'Host menggunakan gateway untuk meneruskan paket menuju jaringan tujuan yang berbeda.',
  },
  'network-dns': {
    question: 'Apa pengaruh TTL pada record DNS yang tersimpan di cache?',
    options: [
      'TTL mengenkripsi jawaban DNS.',
      'TTL membuktikan bahwa domain aman.',
      'TTL menentukan berapa lama jawaban dapat disimpan sebelum perlu diperbarui.',
    ],
    correctOptionIndex: 2,
    explanation: 'Resolver memakai TTL untuk menentukan masa cache; perubahan record tidak selalu terlihat seketika.',
  },
  'network-tls': {
    question: 'Apa yang tidak dijamin oleh sertifikat HTTPS yang valid?',
    options: [
      'Bahwa aplikasi dan backend bebas dari bug keamanan.',
      'Bahwa koneksi menggunakan TLS.',
      'Bahwa klien memeriksa identitas server sesuai nama host.',
    ],
    correctOptionIndex: 0,
    explanation: 'TLS melindungi komunikasi dan identitas server, tetapi tidak membuktikan logika aplikasi bebas kerentanan.',
  },
  'network-firewalls': {
    question: 'Apa arti pendekatan deny by default pada firewall?',
    options: [
      'Mengizinkan semua lalu lintas kecuali ada insiden.',
      'Memblokir lalu lintas secara umum lalu mengizinkan kebutuhan yang terdokumentasi secara sempit.',
      'Menonaktifkan pencatatan aturan firewall.',
    ],
    correctOptionIndex: 1,
    explanation: 'Aturan sempit dengan alasan, pemilik, dan peninjauan rutin membatasi layanan yang dapat diakses.',
  },
  'network-segmentation': {
    question: 'Apa manfaat utama segmentasi jaringan?',
    options: [
      'Membuat semua perangkat otomatis tepercaya.',
      'Menghilangkan kebutuhan autentikasi pengguna.',
      'Membatasi aliran antarbagian jaringan dan mengurangi dampak kompromi.',
    ],
    correctOptionIndex: 2,
    explanation: 'Segmentasi memisahkan zona dan memungkinkan akses antarsegmen dibatasi sesuai kebutuhan.',
  },
  'network-packet-capture': {
    question: 'Mengapa cakupan packet capture harus dibatasi?',
    options: [
      'Capture dapat berisi kredensial atau data pribadi yang tidak diperlukan.',
      'Capture hanya bisa dipakai jika merekam seluruh jaringan.',
      'Filter protokol menghapus semua risiko privasi.',
    ],
    correctOptionIndex: 0,
    explanation: 'Izin, titik capture, durasi, penyimpanan, dan retensi perlu dibatasi untuk mengurangi paparan data.',
  },
  'network-service-inventory': {
    question: 'Apa yang harus ditentukan sebelum pemindaian layanan aktif?',
    options: [
      'Hanya nama alat pemindai.',
      'Aset yang diizinkan, waktu, intensitas, kontak, dan batas berhenti.',
      'Seluruh rentang alamat publik yang dapat dijangkau.',
    ],
    correctOptionIndex: 1,
    explanation: 'Ruang lingkup dan batas intensitas mencegah gangguan pada layanan dan aset di luar izin.',
  },
  'network-monitoring': {
    question: 'Apa arti sebuah alert dari IDS?',
    options: [
      'Bukti pasti bahwa serangan berhasil.',
      'Alasan untuk menghapus log terkait.',
      'Sinyal yang perlu divalidasi dan diselidiki dengan konteks tambahan.',
    ],
    correctOptionIndex: 2,
    explanation: 'Alert dapat berupa false positive; analis perlu memeriksa konteks aset, waktu, bukti, dan tingkat keyakinan.',
  },
  'network-wifi': {
    question: 'Kombinasi mana yang membantu mengamankan router rumah?',
    options: [
      'Firmware terbaru, kata sandi admin unik, enkripsi modern, dan jaringan tamu terpisah.',
      'Nama Wi‑Fi tersembunyi dan kata sandi admin bawaan.',
      'Mengaktifkan administrasi jarak jauh untuk semua alamat.',
    ],
    correctOptionIndex: 0,
    explanation: 'Kontrol berlapis mengurangi risiko akses tidak sah dan membatasi perangkat yang kurang tepercaya.',
  },
  'network-incident': {
    question: 'Apa urutan awal yang tepat saat menerima alert jaringan mencurigakan?',
    options: [
      'Langsung menghapus perangkat dari jaringan tanpa pencatatan.',
      'Validasi alert, identifikasi aset terdampak, dan ikuti kewenangan serta prosedur pencatatan.',
      'Mengabaikan alert sampai pengguna melapor.',
    ],
    correctOptionIndex: 1,
    explanation: 'Validasi dan identifikasi membantu menentukan containment yang proporsional sambil menjaga bukti relevan.',
  },
};
