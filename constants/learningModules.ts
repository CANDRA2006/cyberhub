import { LEARNING_QUIZZES, type LearningQuiz } from '@/constants/learningQuizzes';
import { LEARNING_REFERENCES, type JournalReference } from '@/constants/learningReferences';

export type FocusId = 'WebSec' | 'Forensics' | 'Crypto' | 'NetworkSec';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type LearningModule = {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  difficulty: DifficultyLevel;
  tags: string[];
  toolsUsed?: string[];
  cveExamples?: string[];
  standardsRef?: string[];
  quiz: LearningQuiz;
  references: JournalReference[];
  objective: string;
  sections: { title: string; paragraphs: string[] }[];
  practice: string;
};

export const FOCUS_AREAS: { id: FocusId; title: string; description: string; icon: string }[] = [
  { id: 'WebSec', title: 'Web Security', description: 'Bangun pemahaman untuk menguji dan mengamankan aplikasi web sesuai OWASP & RFC standar.', icon: 'globe' },
  { id: 'Forensics', title: 'Digital Forensics', description: 'Pelajari investigasi insiden, akuisisi bukti digital, integritas hash, dan rekonstruksi timeline.', icon: 'search' },
  { id: 'Crypto', title: 'Cryptography', description: 'Pahami implementasi AEAD, key derivation, public-key infrastructure, dan mitigasi cryptographic failure.', icon: 'key' },
  { id: 'NetworkSec', title: 'Network Security', description: 'Amankan perimeter, analisis paket Wireshark, segmentasi zero trust, dan penanganan insiden jaringan.', icon: 'wifi' },
];

type DetailedModuleConfig = {
  id: string;
  title: string;
  summary: string;
  objective: string;
  minutes: number;
  difficulty: DifficultyLevel;
  tags: string[];
  toolsUsed?: string[];
  cveExamples?: string[];
  standardsRef?: string[];
  sections: { title: string; paragraphs: string[] }[];
  practice: string;
};

const createModule = (config: DetailedModuleConfig): LearningModule => {
  const references = LEARNING_REFERENCES[config.id];
  if (!references?.length) throw new Error(`Missing journal reference for learning module: ${config.id}`);
  const quiz = LEARNING_QUIZZES[config.id];
  if (!quiz) throw new Error(`Missing quiz for learning module: ${config.id}`);

  return {
    id: config.id,
    title: config.title,
    summary: config.summary,
    minutes: config.minutes,
    difficulty: config.difficulty,
    tags: config.tags,
    toolsUsed: config.toolsUsed,
    cveExamples: config.cveExamples,
    standardsRef: config.standardsRef,
    quiz,
    references,
    objective: config.objective,
    sections: config.sections,
    practice: config.practice,
  };
};

export const LEARNING_MODULES: Record<FocusId, LearningModule[]> = {
  WebSec: [
    createModule({
      id: 'web-http',
      title: 'Cara Kerja Web dan Protokol HTTP/1.1 - HTTP/3',
      summary: 'Dekomposisi siklus hidup request-response, struktur header keamanan, cookie attributes, dan evolusi transport TLS 1.3.',
      objective: 'Menganalisis paket HTTP/HTTPS mentah, mengevaluasi header pertahanan browser (HSTS, CSP, Permissions-Policy), dan memahami arsitektur stateless web.',
      minutes: 12,
      difficulty: 'beginner',
      tags: ['RFC 9110', 'HTTP/3', 'QUIC', 'Security Headers', 'TLS 1.3'],
      toolsUsed: ['cURL', 'Burp Suite Community', 'OWASP ZAP', 'Browser DevTools Network'],
      standardsRef: ['RFC 9110 (HTTP Semantics)', 'RFC 9112 (HTTP/1.1)', 'RFC 9113 (HTTP/2)', 'RFC 9000 (QUIC)', 'RFC 8446 (TLS 1.3)'],
      sections: [
        {
          title: '1. Anatomi Request dan Response HTTP (RFC 9110)',
          paragraphs: [
            'Protokol Hypertext Transfer Protocol (HTTP) adalah fondasi komunikasi data World Wide Web. Request diawali dengan Request-Line yang memuat HTTP Method (GET, POST, PUT, DELETE, PATCH, OPTIONS, HEAD), Request Target (URI), dan HTTP Version. Header dikirim sebagai pasangan key-value yang mengontrol negosiasi konten (Accept, Content-Type), kompresi (Accept-Encoding), serta identitas klien.',
            'Server merespons dengan Status-Line yang memuat status code 3-digit: 1xx (Informational), 2xx (Success), 3xx (Redirection), 4xx (Client Error), dan 5xx (Server Error). Pemahaman mendalam tentang semantik metode penting: metode safe dan idempotent (seperti GET dan HEAD) secara regulasi arsitektural tidak boleh mengubah state server.',
          ],
        },
        {
          title: '2. Pengelolaan State Melalui Cookie dan Atribut Keamanan',
          paragraphs: [
            'Karena HTTP bersifat stateless, state sesi dikelola menggunakan header Set-Cookie dan Cookie (RFC 6265bis). Pengamanan cookie membutuhkan konfigurasi atribut wajib: HttpOnly (mencegah akses JavaScript via document.cookie untuk mitigasi XSS), Secure (memastikan cookie hanya dikirim melalui koneksi terenkripsi TLS), dan SameSite (Strict, Lax, atau None) untuk membatasi pengiriman cookie lintas origin.',
            'Prefix cookie modern seperti __Host- dan __Secure- memberikan perlindungan tingkat lanjut: __Host- mewajibkan cookie memiliki atribut Secure, path=/, tidak boleh menyertakan atribut Domain (mencegah manipulasi oleh subdomain liar), serta hanya diterima melalui origin HTTPS.',
          ],
        },
        {
          title: '3. Hardening Aplikasi Menggunakan Security Headers',
          paragraphs: [
            'Security Headers adalah instruksi deklaratif dari server ke browser untuk membatasi kapabilitas rendering dan eksekusi. Strict-Transport-Security (HSTS, RFC 6797) memaksa browser selalu menggunakan HTTPS selama periode max-age yang ditentukan dan mencegah serangan SSL Stripping. Header X-Content-Type-Options: nosniff mencegah browser melakukan MIME sniffing yang dapat mengeksekusi file gambar berisi skrip.',
            'Content-Security-Policy (CSP Level 3) merupakan kontrol pertahanan berlapis terpenting untuk membatasi origin sumber daya skrip, gaya, gambar, dan koneksi websocket, serta menonaktifkan inline script berbahaya melalui penggunaan cryptographic nonce.',
          ],
        },
        {
          title: '4. Evolusi Transport: Dari TCP HTTP/1.1 ke QUIC HTTP/3',
          paragraphs: [
            'HTTP/1.1 mengalami keterbatasan Head-of-Line (HoL) Blocking pada level TCP di mana satu request yang tertahan menghambat antrean koneksi. HTTP/2 memperkenalkan binary framing dan multiplexing stream independen di atas satu koneksi TCP. Namun pada koneksi yang mengalami packet loss, TCP retransmission tetap menahan seluruh stream.',
            'HTTP/3 (RFC 9114) memindahkan transport layer ke protokol QUIC berbasis UDP. QUIC mengintegrasikan handshake TLS 1.3 langsung pada level transport, menghapus TCP 3-way handshake terpisah, mengeliminasi HoL blocking antar stream, dan mendukung Connection Migration saat perangkat berpindah jaringan (misalnya dari Wi-Fi ke seluler).',
          ],
        },
        {
          title: '5. Batasan TLS dan Mengapa HTTPS Bukan Jaminan Keamanan Aplikasi',
          paragraphs: [
            'Transport Layer Security (TLS 1.3) menjamin tiga pilar pada lapisan transit: Confidentiality (kerahasiaan data dari penyadapan), Integrity (pencegahan manipulasi paket di tengah jalan), dan Server Authenticity (validasi identitas sertifikat digital server).',
            'Namun, TLS berakhir di reverse proxy atau web server. HTTPS tidak memvalidasi apakah payload JSON memuat SQL injection, apakah ID objek yang diminta diotorisasi, atau apakah logika bisnis backend rentan terhadap race condition. Keamanan aplikasi web mutlak harus ditegakkan di sisi logika server.',
          ],
        },
      ],
      practice: 'Jalankan perintah cURL dengan flag verbose (curl -vI https://example.com) pada lab lokal Anda. Catat status code, cipher suite TLS yang dinegosiasikan, serta keberadaan security headers seperti HSTS, CSP, X-Frame-Options, dan SameSite pada Set-Cookie.',
    }),

    createModule({
      id: 'web-trust-boundaries',
      title: 'Batas Kepercayaan dan Kontrol Akses (OWASP A01)',
      summary: 'Prinsip least privilege, dekomposisi Autentikasi vs Otorisasi, serta mitigasi IDOR dan Broken Object Level Authorization.',
      objective: 'Mengidentifikasi batas kepercayaan (trust boundaries), merancang Access Control Matrix (ACM), dan mencegah eskalasi hak istimewa horizontal maupun vertikal.',
      minutes: 14,
      difficulty: 'intermediate',
      tags: ['OWASP A01:2021', 'IDOR', 'BOLA', 'RBAC', 'ABAC', 'Trust Boundaries'],
      toolsUsed: ['Postman', 'Burp Suite Repeater', 'AuthMatrix Plugin'],
      cveExamples: ['CVE-2022-26134', 'CVE-2021-41773'],
      standardsRef: ['OWASP Top 10 A01:2021 Broken Access Control', 'NIST SP 800-162 (ABAC)', 'CWE-284', 'CWE-639 (IDOR)'],
      sections: [
        {
          title: '1. Memisahkan Autentikasi (AuthN) dan Otorisasi (AuthZ)',
          paragraphs: [
            'Autentikasi (AuthN) menjawab pertanyaan: "Siapa Anda?" melalui verifikasi kredensial seperti password, token JWT, kunci API, atau otentikasi multi-faktor (MFA). Otorisasi (AuthZ) menjawab pertanyaan berikutnya: "Tindakan apa yang diizinkan untuk Anda lakukan terhadap objek spesifik ini?".',
            'Kesalahan fatal yang sering ditemukan dalam arsitektur software adalah menganggap pengguna yang sudah login (terautentikasi secara valid) secara implisit berhak mengakses seluruh endpoint atau data yang ada di database. Kegagalan otorisasi merupakan kategori #1 pada OWASP Top 10 2021 (A01: Broken Access Control).',
          ],
        },
        {
          title: '2. Insecure Direct Object References (IDOR / BOLA)',
          paragraphs: [
            'IDOR terjadi ketika aplikasi menerima parameter referensi objek langsung (seperti ID database integer, UUID, atau filename) dari input pengguna untuk mengakses objek di backend tanpa memverifikasi kepemilikan objek tersebut terhadap sesi pemanggil.',
            'Pada arsitektur REST dan GraphQL modern, kerentanan ini dikenal sebagai Broken Object Level Authorization (OWASP API1:2023). Penyerang yang terautentikasi sebagai User A cukup mengganti parameter URL /api/invoices/1001 menjadi /api/invoices/1002 untuk membaca faktur milik User B (eskalasi horizontal) atau /api/invoices/admin/system (eskalasi vertikal).',
          ],
        },
        {
          title: '3. Model Otorisasi: RBAC, ABAC, dan ReBAC',
          paragraphs: [
            'Role-Based Access Control (RBAC) menetapkan izin berdasarkan peran statis pengguna (misal: Admin, Editor, Viewer). Kelemahan RBAC murni adalah kesulitan menangani kepemilikan data (data tenancy) di mana dua pengguna dengan role "Member" tidak boleh saling membaca data pribadi.',
            'Attribute-Based Access Control (ABAC, NIST SP 800-162) mengevaluasi kebijakan dinamis berdasarkan atribut subjek (departemen, tenant_id), atribut sumber daya (pemilik dokumen, klasifikasi rahasia), dan atribut lingkungan (waktu akses, geolokasi IP). Relationship-Based Access Control (ReBAC) memodelkan hak akses sebagai graf relasi objek (seperti sistem Google Zanzibar).',
          ],
        },
        {
          title: '4. Kegagalan Desain "Security through Obscurity"',
          paragraphs: [
            'Banyak sistem keliru menerapkan kontrol akses hanya dengan menyembunyikan tombol UI pada frontend, menonaktifkan link navigasi via JavaScript, atau mengganti ID integer sequential dengan UUIDv4. Klien mobile dan browser berada di luar batas kepercayaan (untrusted zone) dan dapat dimodifikasi oleh siapapun menggunakan proxy pengintai.',
            'UUID acak memang mempersulit enumerasi sekuensial (brute force ID), namun tidak menggantikan evaluasi izin. Begitu UUID bocor melalui log, referer header, atau respon API lain, siapa pun dapat mengaksesnya jika backend tidak memeriksa kepemilikan objek.',
          ],
        },
        {
          title: '5. Pola Implementasi Akses Aman di Sisi Backend',
          paragraphs: [
            'Setiap query database untuk objek privat wajib menyertakan filter session user secara eksplisit: `SELECT * FROM orders WHERE id = $1 AND user_id = $2;`. Jika query mengembalikan nol baris, sistem harus mengembalikan status 404 Not Found atau 403 Forbidden secara konsisten tanpa membocorkan eksistensi data.',
            'Terapkan Row-Level Security (RLS) pada basis data (seperti PostgreSQL RLS di Supabase) sebagai lapisan perlindungan pertahanan mendalam (defense-in-depth), sehingga query apapun dari aplikasi secara otomatis terikat pada konteks auth.uid() sesi pemanggil.',
          ],
        },
      ],
      practice: 'Buat dua akun uji coba di lab aplikasi Anda. Gunakan proxy Burp Suite untuk menangkap request update profil Akun A, lalu ganti nilai ID objek atau identifier user menjadi milik Akun B. Pastikan backend menolak transaksi dengan kode status 403 Forbidden.',
    }),

    createModule({
      id: 'web-input-validation',
      title: 'Validasi Input, Sanitasi, dan Output Encoding',
      summary: 'Perlindungan terhadap malformed payload melalui allowlist, normalisasi kanonikal Unicode, dan contextual encoding.',
      objective: 'Membedakan validasi sintaksis/semantik dari output encoding, menerapkan pembersihan data allowlist, dan mencegah bypass normalisasi.',
      minutes: 12,
      difficulty: 'beginner',
      tags: ['Input Validation', 'Output Encoding', 'Canonicalization', 'OWASP CheatSheet', 'Unicode'],
      toolsUsed: ['DOMPurify', 'OWASP Java HTML Sanitizer', 'Regex101'],
      cveExamples: ['CVE-2021-44228 (Log4Shell)', 'CVE-2021-42013 (Apache Path Traversal)'],
      standardsRef: ['OWASP Input Validation Cheat Sheet', 'OWASP Output Encoding Cheat Sheet', 'CWE-20'],
      sections: [
        {
          title: '1. Prinsip Validasi Input: Allowlist vs Denylist',
          paragraphs: [
            'Validasi input adalah proses memverifikasi bahwa data masukan pengguna memenuhi spesifikasi teknis dan bisnis yang ketat sebelum diproses oleh komponen aplikasi. Validasi mencakup tipe data, panjang string maksimum dan minimum, format ekspresi reguler, rentang nilai numerik, dan karakter yang diperbolehkan.',
            'Pendekatan Allowlist (positive validation) mendefinisikan apa yang secara eksplisit diizinkan dan menolak semua yang lain. Sebaliknya, Denylist (negative validation) berusaha mendeteksi kata atau karakter terlarang (seperti tanda kutip atau tag script); pendekatan ini hampir selalu gagal karena penyerang dapat memanfaatkan variasi encoding, null byte, atau teknik bypass WAF.',
          ],
        },
        {
          title: '2. Masalah Kanonikalisasi dan Normalisasi Unicode',
          paragraphs: [
            'Kanonikalisasi (Canonicalization) adalah proses mengubah data masukan menjadi bentuk representasi standar yang unik sebelum divalidasi. Serangan path traversal dan filter bypass sering mengeksploitasi multi-encoding: misalnya `%252e%252e%252f` (double URL encoding dari `../`) atau karakter Unicode homoglyph.',
            'Jika validasi dilakukan sebelum decoding atau dekompresi selesai, filter dapat dilewati. Aturan emas arsitektur aman: Lakukan seluruh proses decoding dan normalisasi karakter (Unicode Normalization Form C / NFC) terlebih dahulu, baru kemudian jalankan filter validasi allowlist.',
          ],
        },
        {
          title: '3. Context-Aware Output Encoding',
          paragraphs: [
            'Banyak pengembang keliru menganggap validasi input cukup untuk mencegah serangan injeksi di antarmuka. Input yang valid seperti nama keluarga "O\'Connor" atau teks matematika "3 < 5" mengandung karakter yang sah, tetapi berbahaya jika dirender langsung ke dalam struktur HTML tanpa encoding.',
            'Output Encoding mengubah karakter kontrol data menjadi bentuk representasi representasional yang aman sesuai konteks rendering: HTML Body Context (`<` diubah menjadi `&lt;`), HTML Attribute Context (`"` diubah menjadi `&quot;`), JavaScript Variable Context (`\u0027`), CSS Context, dan URI Parameter Context (`%20`).',
          ],
        },
        {
          title: '4. Sanitasi HTML untuk Konten Rich Text',
          paragraphs: [
            'Ketika aplikasi mengharuskan pengguna mengirimkan markup HTML kaya (misalnya editor WYSIWYG untuk forum atau artikel), output encoding sederhana akan merusak format visual teks. Pada skenario ini, aplikasi membutuhkan proses Sanitasi HTML yang ketat.',
            'Gunakan pustaka parser yang teruji secara industri seperti DOMPurify atau OWASP Java HTML Sanitizer yang mengurai HTML menjadi Abstract Syntax Tree (AST), menyaring tag berbahaya (`<script>`, `<iframe>`, `<object>`), serta menghapus atribut event handler (`onload`, `onerror`, `onclick`) dan pseudo-protokol `javascript:`.',
          ],
        },
      ],
      practice: 'Buat form input lokal dan uji coba payload yang memuat karakter khusus seperti tanda petik tunggal, tanda kurung sudut, dan karakter Unicode. Verifikasi bahwa nilai yang tersimpan di database tetap asli sedangkan saat dirender ke DOM browser diubah menjadi entity yang aman.',
    }),

    createModule({
      id: 'web-sqli',
      title: 'SQL Injection: Anatomi, Varian, dan Prepared Statements',
      summary: 'Analisis kompilasi query RDBMS, klasifikasi serangan in-band/blind/out-of-band, serta mitigasi query terparameterisasi.',
      objective: 'Memahami bagaimana penggabungan string merusak pemisahan instruksi dan data pada parser SQL, mengevaluasi query prepared statements, dan mengaudit ORM.',
      minutes: 15,
      difficulty: 'intermediate',
      tags: ['OWASP A03:2021', 'CWE-89', 'SQLi', 'Prepared Statements', 'ORM Security'],
      toolsUsed: ['sqlmap', 'Burp Suite', 'PostgreSQL / MySQL CLI'],
      cveExamples: ['CVE-2014-3704 (Drupalgeddon)', 'CVE-2023-34362 (MOVEit Transfer SQLi)', 'CVE-2022-21449'],
      standardsRef: ['OWASP Top 10 A03:2021 Injection', 'CWE-89', 'NIST SP 800-53 SI-10'],
      sections: [
        {
          title: '1. Siklus Kompilasi Database dan Akar Kerentanan',
          paragraphs: [
            'Mesin basis data relasional (RDBMS) memproses instruksi SQL melalui tahapan: Lexical Analysis (tokenisasi), Syntax Parsing (pembentukan Abstract Syntax Tree / AST), Query Optimization, dan Code Execution. SQL Injection terjadi ketika data masukan pengguna digabungkan langsung (string concatenation) ke dalam string query sebelum fase parsing selesai.',
            'Akibatnya, input yang dirancang khusus (seperti karakter kutip tunggal dan operator logika OR 1=1 --) mengubah struktur pohon sintaksis query. Data yang seharusnya dianggap sebagai literal nilai berubah status menjadi token kontrol sintaks SQL yang dieksekusi oleh mesin database.',
          ],
        },
        {
          title: '2. Taksonomi Serangan SQL Injection',
          paragraphs: [
            'SQL Injection terbagi menjadi tiga arsitektur utama: In-Band SQLi (Classic), di mana penyerang menerima hasil ekstraksi data langsung pada channel respons yang sama. Ini mencakup Union-Based SQLi (menggabungkan dataset tabel target dengan tabel lain via operator UNION) dan Error-Based SQLi (memaksa database menghasilkan error yang memuat data rahasia via fungsi matematika atau konversi tipe).',
            'Inferential SQLi (Blind SQLi) terjadi saat aplikasi tidak menampilkan data atau pesan error database. Penyerang menguji kebenaran kondisi logika melalui Boolean-Based Blind (memantau perbedaan respon visual aplikasi) atau Time-Based Blind (memaksa database tidur selama interval detik tertentu seperti pg_sleep(5) atau WAITFOR DELAY).',
            'Out-of-Band SQLi (OOB) digunakan saat respon maupun waktu tidak dapat diamati secara andal. Penyerang mengeksploitasi fitur DNS lookup database (seperti xp_dirtree di MS SQL atau UTL_INADDR di Oracle) untuk mengirimkan data ke DNS server yang dikuasai penyerang.',
          ],
        },
        {
          title: '3. Solusi Mutlak: Parameterized Queries (Prepared Statements)',
          paragraphs: [
            'Satu-satunya solusi deterministik yang meniadakan SQL injection adalah penggunaan Parameterized Queries atau Prepared Statements. Pada pola ini, template query dikirim ke database untuk di-compile dan dibentuk AST-nya terlebih dahulu dengan placeholder (seperti `$1, $2` pada Postgres atau `?` pada MySQL).',
            'Data pengguna kemudian dikirim secara terpisah melalui protokol biner database. Karena AST sudah dikunci sebelum nilai data masuk, input apapun yang dimasukkan penyerang (termasuk tanda kutip dan perintah DROP TABLE) diperlakukan murni sebagai string literal teks tanpa kemampuan mengubah alur logika query.',
          ],
        },
        {
          title: '4. Kesalahan Penggunaan ORM dan Kelemahan Dinamis',
          paragraphs: [
            'Object-Relational Mapping (ORM) seperti Prisma, TypeORM, atau Hibernate secara default menggunakan query terparameter. Namun kerentanan tetap timbul ketika pengembang menggunakan method raw query yang menggabungkan string: contohnya `prisma.$queryRawUnsafe(\"SELECT * FROM users WHERE name = \" + userInput)`.',
            'Klausul seperti `ORDER BY`, nama kolom dinamis, atau nama tabel tidak dapat diikat menggunakan prepared statement standard dalam protokol SQL. Pada skenario pengurutan dinamis, aplikasi wajib menggunakan validasi allowlist ketat terhadap nama kolom yang diizinkan.',
          ],
        },
        {
          title: '5. Pertahanan Berlapis (Defense-in-Depth)',
          paragraphs: [
            'Selain prepared statements, terapkan prinsip Least Privilege pada akun koneksi database: layanan aplikasi web tidak boleh terhubung menggunakan akun `root` atau `sa`, dan tidak boleh memiliki hak akses DDL (seperti DROP TABLE, ALTER TABLE) atau eksekusi fungsi sistem operasi (xp_cmdshell).',
            'Nonaktifkan pesan error database verbose di lingkungan produksi. Konfigurasikan Web Application Firewall (WAF) sebagai mitigasi sementara untuk mendeteksi signature serangan injeksi di perimeter.',
          ],
        },
      ],
      practice: 'Tinjau cuplikan kode backend lokal yang menggabungkan string pencarian ke query SQL. Lakukan refactoring kode tersebut menjadi prepared statement menggunakan parameter placeholder, lalu verifikasi bahwa payload seperti " \' OR \'1\'=\'1 " dievaluasi sebagai string literal.',
    }),

    createModule({
      id: 'web-xss',
      title: 'Cross-Site Scripting (XSS) dan Content Security Policy (CSP)',
      summary: 'Dekomposisi Stored, Reflected, dan DOM-based XSS, model Same-Origin Policy browser, serta hardening dengan CSP Level 3.',
      objective: 'Mengidentifikasi sumber (sources) dan muara (sinks) rentan pada kode JavaScript, memahami pencurian sesi via cookie, dan merancang kebijakan CSP berbasis nonce.',
      minutes: 14,
      difficulty: 'intermediate',
      tags: ['OWASP A03:2021', 'XSS', 'DOM XSS', 'CSP Level 3', 'Same-Origin Policy'],
      toolsUsed: ['Browser DevTools Console', 'DOMPurify', 'CSP Evaluator by Google'],
      cveExamples: ['CVE-2020-0618 (SharePoint XSS)', 'CVE-2023-38606', 'Samy Worm (Historic)'],
      standardsRef: ['OWASP Top 10 A03:2021', 'CWE-79', 'W3C Content Security Policy Level 3'],
      sections: [
        {
          title: '1. Model Keamanan Browser dan Same-Origin Policy',
          paragraphs: [
            'Same-Origin Policy (SOP, RFC 6454) adalah mekanisme keamanan inti browser yang mengisolasi dokumen web dari origin yang berbeda (kombinasi Protocol, Host, dan Port). SOP mencegah skrip dari `evil.com` membaca DOM, storage, atau cookie dari `bank.com`.',
            'Cross-Site Scripting (XSS) adalah serangan yang meruntuhkan batasan SOP ini dengan cara menyelipkan kode skrip berbahaya (biasanya JavaScript) ke dalam konteks eksekusi aplikasi web terpercaya milik korban. Saat browser mengeksekusi skrip tersebut, skrip berjalan dengan hak penuh origin aplikasi target.',
          ],
        },
        {
          title: '2. Klasifikasi Triad XSS: Stored, Reflected, dan DOM-Based',
          paragraphs: [
            'Stored XSS (Persistent) terjadi ketika payload berbahaya disimpan secara permanen di database, media penyimpanan, atau log server (misalnya kolom komentar, nama profil, atau pesan forum). Setiap kali pengguna lain membuka halaman tersebut, payload diambil dari server dan dieksekusi di browser korban.',
            'Reflected XSS (Non-Persistent) terjadi ketika payload skrip diselipkan ke dalam parameter URL atau form request, kemudian server langsung memantulkannya kembali ke respon HTTP tanpa encoding yang tepat. Penyerang mengelabui korban agar mengklik link khusus yang memuat payload tersebut.',
            'DOM-based XSS terjadi sepenuhnya di sisi klien tanpa keterlibatan langsung server. Masalah ini timbul saat kode JavaScript klien membaca data dari sumber yang dapat dikontrol penyerang (Source seperti `location.search`, `location.hash`, `document.referrer`) lalu meneruskannya ke fungsi eksekusi berbahaya (Sink seperti `element.innerHTML`, `document.write`, `eval()`, `setTimeout()`).',
          ],
        },
        {
          title: '3. Dampak Serangan XSS pada Kehidupan Nyata',
          paragraphs: [
            'Dampak XSS melampaui sekadar memunculkan kotak popup `alert(1)`. Begitu JavaScript penyerang berjalan di sesi korban, penyerang dapat: mencuri kredensial dan token sesi non-HttpOnly via `document.cookie`, membajak akun pengguna, melakukan keystroke logging untuk mencatat password dan nomor kartu kredit, memodifikasi tampilan DOM untuk serangan phishing kredensial palsu, atau mengeksekusi request transaksi atas nama korban via API internal.',
          ],
        },
        {
          title: '4. Mitigasi Modern: Safe Sinks dan Contextual Sanitization',
          paragraphs: [
            'Hindari penggunaan sink DOM berbahaya. Gunakan API DOM yang memperlakukan input secara murni sebagai teks, seperti `element.textContent` atau `element.innerText`, alih-alih `element.innerHTML`. Pada framework modern seperti React atau Vue, mekanisme JSX secara default melakukan context escaping otomatis untuk interpolasi teks `{userInput}`.',
            'Jika aplikasi harus merender HTML berformat, gunakan sanitasi klien terpercaya seperti DOMPurify yang membedah node DOM dan menghapus vektor injeksi sebelum disisipkan ke halaman.',
          ],
        },
        {
          title: '5. Content Security Policy (CSP Level 3) sebagai Defense-in-Depth',
          paragraphs: [
            'CSP adalah header HTTP yang membatasi aset mana yang diizinkan untuk dimuat dan dieksekusi oleh browser. Arsitektur CSP modern menggunakan Cryptographic Nonce: server menghasilkan token acak unik per request (`nonce-r4nd0m`) dan hanya mengizinkan tag `<script nonce="r4nd0m">` yang memiliki token cocok.',
            'Hindari penggunaan direktif \"unsafe-inline\" atau \"unsafe-eval\" dalam CSP karena membatalkan esensi proteksi XSS. Pantau pelanggaran CSP menggunakan direktif `report-to` atau `report-uri` untuk mendeteksi anomali skrip secara real-time.',
          ],
        },
      ],
      practice: 'Buka halaman HTML pengujian lokal. Ambil nilai parameter dari URL menggunakan URLSearchParams, lalu tampilkan ke dalam dokumen menggunakan element.textContent. Pastikan bahwa karakter <script>alert(1)</script> ditampilkan sebagai teks biasa di browser tanpa dieksekusi.',
    }),

    createModule({
      id: 'web-csrf',
      title: 'CSRF dan Pengamanan Transaksi Sesi Web',
      summary: 'Eksploitasi ambient authority, pola Synchronizer Token Pattern, Double Submit Cookie, dan evaluasi SameSite cookie.',
      objective: 'Mencegah eksekusi request tidak sah yang memanfaatkan sesi aktif browser, mengonfigurasi header verifikasi origin, dan membedakan proteksi CSRF dari CORS.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['OWASP A01', 'CSRF', 'SameSite', 'Synchronizer Token', 'Session Hijacking'],
      toolsUsed: ['Burp Suite CSRF PoC Generator', 'OWASP ZAP'],
      cveExamples: ['CVE-2019-12278', 'CVE-2020-35749'],
      standardsRef: ['RFC 6265bis (Cookies: SameSite)', 'OWASP CSRF Prevention Cheat Sheet', 'CWE-352'],
      sections: [
        {
          title: '1. Masalah "Ambient Authority" pada Perilaku Browser',
          paragraphs: [
            'Cross-Site Request Forgery (CSRF) timbul dari sifat dasar peramban web: ketika sebuah halaman web mengirimkan request HTTP ke suatu domain tujuan, browser secara otomatis menyertakan seluruh kredensial tersimpan (seperti cookie sesi dan HTTP authentication headers) milik domain target.',
            'Jika pengguna sedang login di `bank.com`, lalu membuka tab baru ke situs jahat `evil.com`, situs jahat dapat memicu form submit POST ke `bank.com/transfer`. Browser korban akan otomatis melampirkan cookie sesi `bank.com`, sehingga server bank menganggap permintaan tersebut sah dan sah atas persetujuan pengguna.',
          ],
        },
        {
          title: '2. Synchronizer Token Pattern (Anti-CSRF Token)',
          paragraphs: [
            'Pertahanan paling matang terhadap CSRF adalah Synchronizer Token Pattern. Server menghasilkan token kriptografis yang acak, rahasia, dan unik untuk setiap sesi pengguna atau setiap form transaksi. Token ini disisipkan ke dalam form HTML tersembunyi (`<input type="hidden" name="csrf_token" value="...">`) atau custom header HTTP (`X-CSRF-Token`).',
            'Ketika form dikirimkan, server membandingkan token dari body/header request dengan token yang tersimpan di sesi server. Karena situs penyerang terhalang oleh Same-Origin Policy dan tidak dapat membaca token rahasia dari origin aplikasi, request palsu penyerang akan ditolak karena tidak memiliki token yang valid.',
          ],
        },
        {
          title: '3. Atribut SameSite Cookie (RFC 6265bis)',
          paragraphs: [
            'Atribut `SameSite` pada cookie memberikan pertahanan lapis pertama yang kuat langsung di tingkat peramban: `SameSite=Strict` memastikan cookie tidak pernah dikirimkan pada permintaan lintas situs (cross-site), bahkan saat pengguna mengklik tautan dari situs eksternal.',
            '`SameSite=Lax` (default pada browser modern) mengizinkan pengiriman cookie pada navigasi tingkat atas yang menggunakan metode aman seperti link GET, namun menahan pengiriman cookie pada request POST lintas situs, panggilan AJAX/fetch cross-origin, dan iframe.',
          ],
        },
        {
          title: '4. Verifikasi Header Origin dan Referer',
          paragraphs: [
            'Untuk endpoint API yang mengubah status (state-changing methods seperti POST, PUT, DELETE, PATCH), server dapat memverifikasi header `Origin` dan `Referer` yang dikirimkan oleh browser. Browser modern secara otomatis menyertakan header `Origin` pada request lintas origin dan tidak mengizinkan JavaScript memalsukan header ini.',
            'Server membandingkan nilai host pada header `Origin` dengan whitelist domain aplikasi yang sah. Jika header `Origin` tidak cocok atau mengarah ke domain pihak ketiga yang tidak dipercaya, request ditolak seketika.',
          ],
        },
      ],
      practice: 'Rancang alur formulir ganti email pada aplikasi backend Anda. Pastikan endpoint POST memeriksa anti-CSRF token yang terikat pada sesi dan memvalidasi kecocokan header Origin sebelum memperbarui database.',
    }),

    createModule({
      id: 'web-auth-sessions',
      title: 'Autentikasi, Sesi, dan Pemulihan Akun',
      summary: 'Standar NIST SP 800-63B, hashing kata sandi adaptif (Argon2id, bcrypt), siklus hidup token JWT vs stateful session.',
      objective: 'Menerapkan password storage yang tahan brute-force GPU, mencegah session fixation, dan merancang alur reset password sekali pakai berbatas waktu.',
      minutes: 15,
      difficulty: 'intermediate',
      tags: ['NIST SP 800-63B', 'Argon2id', 'JWT RFC 7519', 'Session Fixation', 'MFA'],
      toolsUsed: ['Hashcat', 'John the Ripper', 'jwt.io', 'CyberChef'],
      cveExamples: ['CVE-2015-2951', 'CVE-2022-21449 (Psychic Signatures)'],
      standardsRef: ['NIST SP 800-63B Digital Identity Guidelines', 'RFC 9106 (Argon2)', 'RFC 7519 (JSON Web Token)'],
      sections: [
        {
          title: '1. Pedoman Pengelolaan Kredensial NIST SP 800-63B',
          paragraphs: [
            'Standar NIST SP 800-63B mendefinisikan pedoman modern keamanan autentikasi: aturan kedaluwarsa password berkala yang kaku (misal paksa ganti tiap 90 hari) kini tidak direkomendasikan karena mendorong pengguna membuat variasi password yang mudah ditebak. Fokus modern adalah: mendukung panjang password minimal 8 hingga 64 karakter, memeriksa kata sandi terhadap daftar kompromi (breached password dictionary seperti HaveIBeenPwned), dan menerapkan MFA berbasis FIDO2 / WebAuthn.',
            'Pesan error autentikasi harus bersifat generik: respon login gagal harus menampilkan pesan seperti "Email atau kata sandi tidak valid", bukan membocorkan apakah email tertentu terdaftar atau tidak untuk mencegah serangan user enumeration.',
          ],
        },
        {
          title: '2. Algoritma Hashing Adaptif: Mengapa SHA-256 Gagal',
          paragraphs: [
            'Fungsi hash kriptografis umum seperti SHA-256 atau MD5 dirancang untuk komputasi cepat. Kartu grafis modern (GPU) dan rig penambang ASIC dapat menghitung miliaran tebakan hash SHA-256 per detik, membuat cracking password offline sangat mudah dilakukan.',
            'Penyimpanan kata sandi wajib menggunakan fungsi derivasi kunci yang lambat dan memakan memori (memory-hard): Argon2id (pemenang Password Hashing Competition, RFC 9106) atau bcrypt dengan work factor yang dikonfigurasi. Garam kriptografis (Salt) unik per pengguna wajib diikutsertakan untuk meniadakan efektivitas tabel pelangi (Rainbow Table).',
          ],
        },
        {
          title: '3. Siklus Hidup Sesi dan Session Fixation',
          paragraphs: [
            'Session Fixation terjadi ketika penyerang menetapkan ID sesi tertentu kepada korban sebelum login. Begitu korban berhasil masuk, penyerang menggunakan ID sesi yang sama untuk mengakses akun korban. Mitigasi mutlak: ID sesi harus diregenerasi seketika (session rotation) segera setelah autentikasi berhasil atau saat terjadi eskalasi hak istimewa.',
            'Token sesi harus dibuat menggunakan CSPRNG dengan entropi minimal 128 bit. Sesi harus memiliki batas waktu kedaluwarsa mutlak (absolute timeout) dan batas waktu tidak aktif (idle timeout), serta langsung dicabut di server saat pengguna logout.',
          ],
        },
        {
          title: '4. Jebakan Arsitektur JSON Web Token (JWT)',
          paragraphs: [
            'JSON Web Token (JWT, RFC 7519) sering digunakan untuk arsitektur microservices tanpa state. Namun JWT memiliki tantangan keamanan serius: token yang sudah diterbitkan tidak dapat dibatalkan secara instan kecuali server mempertahankan blacklist/revocation list di cache terdistribusi seperti Redis.',
            'Hindari menyimpan rahasia atau data sensitif di payload JWT karena payload hanya di-encode Base64Url tanpa enkripsi. Selalu verifikasi algoritma tanda tangan di backend secara ketat untuk mencegah serangan alg: "none" atau kebingungan kunci RSA/HMAC.',
          ],
        },
      ],
      practice: 'Lakukan audit pada konfigurasi session dan cookie aplikasi Anda. Pastikan session ID berganti setelah proses sign-in berhasil dan pastikan tautan pemulihan kata sandi memiliki masa berlaku maksimum 15 menit dan hanya dapat digunakan sekali.',
    }),

    createModule({
      id: 'web-files-ssrf',
      title: 'Unggah File Aman dan Server-Side Request Forgery (SSRF)',
      summary: 'Verifikasi magic bytes, isolasi penyimpanan objek cloud, mitigasi SSRF terhadap metadata cloud (AWS IMDSv2), dan DNS rebinding.',
      objective: 'Mencegah eksekusi file arbitrary di server, menyaring MIME type sejati, dan mengamankan pemanggilan URL internal.',
      minutes: 15,
      difficulty: 'advanced',
      tags: ['OWASP A10:2021', 'SSRF', 'File Upload', 'IMDSv2', 'Cloud Security'],
      toolsUsed: ['Burp Suite Collaborator', 'ExifTool', 'Hex Editor'],
      cveExamples: ['CVE-2021-21972', 'CVE-2019-11043', 'Capital One SSRF Breach'],
      standardsRef: ['OWASP Top 10 A10:2021 SSRF', 'CWE-918 (SSRF)', 'CWE-434 (Unrestricted File Upload)'],
      sections: [
        {
          title: '1. Risiko Fatal Unggah File Tidak Dibatasi',
          paragraphs: [
            'Fitur unggah file adalah salah satu vektor serangan paling kritis pada aplikasi web. Jika file yang diunggah dapat disimpan di dalam direktori web root dan dieksekusi oleh web server (misalnya file `.php`, `.jsp`, `.aspx`, atau konfigurasi `.htaccess`), penyerang dapat memperoleh Remote Code Execution (RCE) langsung di sistem operasi host.',
            'Bahkan file non-executable dapat berbahaya: file SVG dapat memuat payload JavaScript XSS, file HTML dapat membajak origin, dan file ZIP dapat memicu serangan Zip Slip yang menimpa file sistem krusial.',
          ],
        },
        {
          title: '2. Arsitektur Unggah Berkas yang Aman',
          paragraphs: [
            'Jangan pernah mempercayai nama file asli atau Content-Type yang dikirimkan oleh browser klien. Ganti nama file dengan UUID acak yang dibuat oleh server. Simpan file di luar direktori eksekusi web root, idealnya pada layanan cloud object storage terisolasi seperti Amazon S3 atau Google Cloud Storage dengan origin domain terpisah.',
            'Verifikasi konten menggunakan Magic Bytes (File Signature) biner, bukan sekadar ekstensi nama file. Untuk file gambar, lakukan re-encoding / transmuxing menggunakan pustaka grafis yang aman untuk menanggalkan metadata EXIF tersembunyi yang berpotensi memuat skrip.',
          ],
        },
        {
          title: '3. Server-Side Request Forgery (SSRF) dan Cloud Metadata',
          paragraphs: [
            'SSRF terjadi ketika aplikasi mengambil sumber daya dari URL yang disediakan pengguna tanpa memvalidasi alamat tujuan secara memadai. Penyerang dapat menyalahgunakan server sebagai proxy internal untuk memindai port lokal (localhost / 127.0.0.1) atau mengakses microservice internal yang tidak memiliki autentikasi publik.',
            'Pada infrastruktur cloud, target utama penyerang adalah layanan Instance Metadata Service (IMDS). Pada AWS IMDSv1, permintaan HTTP GET sederhana ke `http://169.254.169.254/latest/meta-data/iam/security-credentials/` akan membocorkan kunci akses IAM sementara host.',
          ],
        },
        {
          title: '4. Pencegahan SSRF Komprehensif',
          paragraphs: [
            'Gunakan allowlist domain tujuan yang ketat jika aplikasi memang harus mengambil data eksternal. Lakukan resolusi DNS dan validasi IP sebelum koneksi dibuka; tolak seluruh rentang alamat privat (RFC 1918: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) dan loopback (127.0.0.0/8).',
            'Untuk mencegah DNS Rebinding (di mana domain attacker mengembalikan IP publik pada resolusi pertama, lalu berubah menjadi 127.0.0.1 saat HTTP request dikirim), hubungkan socket langsung ke IP yang telah divalidasi. Pada lingkungan cloud AWS, wajibkan penggunaan IMDSv2 yang memerlukan token sesi HTTP PUT berorientasi header.',
          ],
        },
      ],
      practice: 'Rancang arsitektur upload avatar profil yang memvalidasi header file magic bytes PNG/JPEG, menyimpan file ke bucket S3 privat dengan nama UUIDv4, dan menyajikannya lewat domain CDN statis dengan Content-Disposition: attachment.',
    }),

    createModule({
      id: 'web-api-security',
      title: 'Keamanan REST/GraphQL API dan Rate Limiting',
      summary: 'Standar OWASP API Security Top 10, validasi skema JSON, pencegahan mass assignment, dan algoritma sliding window rate limiting.',
      objective: 'Menerapkan validasi skema ketat pada endpoint API, membatasi payload size, dan mencegah serangan DoS berbasis enumerasi data.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['OWASP API Security', 'Rate Limiting', 'JSON Schema', 'Mass Assignment', 'GraphQL'],
      toolsUsed: ['Postman', 'k6', 'Redis', 'Semgrep'],
      cveExamples: ['CVE-2022-29078', 'CVE-2023-28155'],
      standardsRef: ['OWASP API Security Top 10 (2023)', 'RFC 6585 (429 Too Many Requests)', 'JSON Schema Draft 2020-12'],
      sections: [
        {
          title: '1. Landasan OWASP API Security Top 10 (2023)',
          paragraphs: [
            'API modern merupakan target utama peretasan karena mengekspos logika bisnis dan struktur data internal secara transparan kepada klien seluler dan web SPA. API tidak boleh berasumsi bahwa pemanggil adalah aplikasi resmi.',
            'Dua kerentanan paling sering terjadi adalah Broken Object Property Level Authorization (BOPLA / Mass Assignment) dan Unrestricted Resource Consumption. Penyerang memanfaatkan celah di mana backend menerima properti JSON tambahan (seperti `{"role": "admin"}` atau `{"is_verified": true}`) yang langsung dipetakan ke model database.',
          ],
        },
        {
          title: '2. Validasi Skema dan Strict DTO Pattern',
          paragraphs: [
            'Setiap endpoint API wajib memiliki Data Transfer Object (DTO) yang terikat pada skema validasi deklaratif (menggunakan JSON Schema atau Zod). Properti yang tidak terdaftar dalam allowlist skema harus dibuang (stripped) secara otomatis sebelum masuk ke business logic.',
            'Batasi ukuran body HTTP request (misalnya maksimum 1 MB untuk JSON payload) guna mencegah serangan memory exhaustion yang menyebabkan service crash.',
          ],
        },
        {
          title: '3. Arsitektur Rate Limiting dan Algoritma Token Bucket',
          paragraphs: [
            'Rate Limiting membatasi frekuensi pemanggilan endpoint untuk mencegah serangan brute force kredensial, scraping data massal, dan Denial of Service. Tiga algoritma utama: Token Bucket (mengizinkan burst traffic sesaat sambil mempertahankan rata-rata pengisian), Leaky Bucket (menghasilkan laju output konstan), dan Sliding Window Counter (mencegah lonjakan ganda di batas interval waktu).',
            'Terapkan rate limiting berbasis user_id untuk request terautentikasi dan berbasis IP untuk request publik. Ketika ambang batas terlampaui, kembalikan status HTTP 429 Too Many Requests lengkap dengan header `Retry-After`.',
          ],
        },
      ],
      practice: 'Definisikan skema validasi endpoint registrasi menggunakan Zod atau JSON Schema lokal yang secara tegas membatasi field yang diperbolehkan hanya email, username, dan password.',
    }),

    createModule({
      id: 'web-config-dependencies',
      title: 'Konfigurasi Keamanan dan Rantai Pasok Software (Supply Chain)',
      summary: 'Auditing dependensi open source (SCA), mitigasi dependency confusion, manajemen rahasia dengan vault, dan lockfiles.',
      objective: 'Mengaudit file lockfile terhadap kerentanan CVE yang diketahui, mencegah kebocoran secret di repositori git, dan menyusun Software Bill of Materials (SBOM).',
      minutes: 10,
      difficulty: 'intermediate',
      tags: ['OWASP A05:2021', 'Supply Chain', 'SBOM', 'Secret Management', 'npm audit'],
      toolsUsed: ['TruffleHog', 'Gitleaks', 'npm audit', 'Snyk'],
      cveExamples: ['CVE-2021-44228 (Log4j)', 'CVE-2022-22965 (Spring4Shell)', 'event-stream backdoor'],
      standardsRef: ['OWASP Top 10 A05 & A06', 'NIST SP 800-161 (Supply Chain Risk)', 'CycloneDX SBOM'],
      sections: [
        {
          title: '1. Ancaman Rantai Pasok Software Modern',
          paragraphs: [
            'Aplikasi perangkat lunak modern dibangun di atas ratusan paket dependensi pihak ketiga (open-source libraries). Penyerang mengeksploitasi ketergantungan ini melalui serangan Typosquatting (membuat paket dengan nama mirip), Dependency Confusion (menimpa paket privat internal dengan versi publik jahat), dan pengambilalihan akun maintainer repositori.',
            'Selalu kunci versi paket dependensi secara deterministik menggunakan lockfile (`package-lock.json` atau `bun.lock`) dan verifikasi cryptographic integrity hash setiap paket sebelum instalasi.',
          ],
        },
        {
          title: '2. Manajemen Rahasia dan Kebocoran Kredensial',
          paragraphs: [
            'Kunci API privat, string koneksi database, dan sertifikat enkripsi tidak boleh disimpan di dalam kode sumber atau di-commit ke repositori Git (bahkan repositori privat sekalipun). Pasang pre-commit hook otomatis menggunakan alat seperti Gitleaks atau TruffleHog untuk mencegah rahasia terdorong ke remote repository.',
            'Kelola konfigurasi sensitif di server melalui variabel lingkungan (environment variables) atau solusi manajemen rahasia terpusat seperti HashiCorp Vault atau AWS Secrets Manager dengan kebijakan rotasi berkala.',
          ],
        },
      ],
      practice: 'Jalankan pemindaian `npm audit` di terminal proyek lab Anda. Analisis output pohon dependensi dan pahami cara mengevaluasi apakah kerentanan yang dilaporkan berada di jalur eksekusi runtime produksi.',
    }),

    createModule({
      id: 'web-test-report',
      title: 'Pengujian Penetrasi Etis dan Penyusunan Laporan Temuan',
      summary: 'Metodologi OWASP WSTG, kalkulasi skor keparahan CVSS v3.1, etika pengujian berizin, dan dokumentasi remediasi.',
      objective: 'Menyusun laporan kerentanan keamanan yang dapat direproduksi, berbobot teknis tinggi, dan memuat saran perbaikan yang jelas bagi tim rekayasa.',
      minutes: 12,
      difficulty: 'advanced',
      tags: ['OWASP WSTG', 'CVSS v3.1', 'Penetration Testing', 'Bug Bounty', 'Reporting'],
      toolsUsed: ['CVSS Calculator', 'Markdown', 'Burp Suite Scanner'],
      standardsRef: ['OWASP Web Security Testing Guide (WSTG v4.2)', 'FIRST CVSS v3.1 Specification', 'ISO/IEC 29147 (Vulnerability Disclosure)'],
      sections: [
        {
          title: '1. Landasan Hukum dan Etika Pengujian Keamanan',
          paragraphs: [
            'Pengujian penetrasi keamanan hanya boleh dilakukan setelah memperoleh izin tertulis formal (Rules of Engagement / RoE) dari pemilik sistem yang sah. Pengujian tanpa izin eksplisit melanggar hukum siber (seperti UU ITE di Indonesia atau CFAA di Amerika Serikat).',
            'Ruang lingkup (scope) harus mendefinisikan secara tegas domain, IP, dan API yang diizinkan untuk diuji, serta aset yang dikecualikan (misalnya lingkungan produksi pihak ketiga atau layanan pihak ketiga).',
          ],
        },
        {
          title: '2. Metodologi Penilaian Keparahan CVSS v3.1',
          paragraphs: [
            'Common Vulnerability Scoring System (CVSS) adalah standar industri untuk mengukur tingkat keparahan teknis kerentanan. Metrik dasar mencakup Attack Vector (Network, Adjacent, Local, Physical), Attack Complexity (Low, High), Privileges Required (None, Low, High), User Interaction (None, Required), Scope (Unchanged, Changed), serta dampak Confidentiality, Integrity, dan Availability.',
            'Laporan yang profesional tidak menggunakan terminologi subjektif ("sangat bahaya"), melainkan memaparkan skor numerik CVSS dengan justifikasi vektor yang terukur.',
          ],
        },
        {
          title: '3. Struktur Laporan Kerentanan yang Dapat Ditindaklanjuti',
          paragraphs: [
            'Laporan keamanan berkualitas tinggi memuat: Ringkasan Eksekutif (konteks bisnis dan dampak bagi pemangku kebijakan), Rincian Teknis (komponen terdampak dan versi), Langkah Reproduksi Minimum (Proof of Concept langkah demi langkah dengan tangkapan layar/request mentah yang disanitasi), dan Rekomendasi Remediasi yang konkret serta referensi patch yang relevan.',
          ],
        },
      ],
      practice: 'Susun laporan temuan satu halaman untuk kerentanan IDOR yang ditemukan pada aplikasi lab uji coba, lengkap dengan skenario reproduksi cURL, kalkulasi vektor skor CVSS v3.1, dan kode perbaikan.',
    }),

    createModule({
      id: 'web-capstone-review',
      title: 'Capstone: Tinjauan Keamanan Aplikasi Web',
      summary: 'Gabungkan threat modeling, kontrol akses, validasi API, dan prioritas remediasi dalam tinjauan aplikasi latihan.',
      objective: 'Menyusun tinjauan keamanan berbasis bukti untuk aplikasi lab yang diotorisasi, dari pemetaan aset sampai verifikasi perbaikan.',
      minutes: 25,
      difficulty: 'advanced',
      tags: ['Capstone', 'Threat Modeling', 'OWASP', 'Remediation'],
      toolsUsed: ['OWASP ZAP', 'Browser DevTools', 'Markdown Report'],
      standardsRef: ['OWASP ASVS', 'OWASP Top 10', 'NIST SP 800-115'],
      sections: [
        { title: '1. Tetapkan ruang lingkup dan alur data', paragraphs: ['Gunakan aplikasi latihan lokal dengan akun uji. Catat aset, peran pengguna, endpoint penting, aliran data sensitif, dan tindakan yang secara tertulis diizinkan.', 'Buat threat model sederhana: tandai batas kepercayaan, aktor, aset, dan kemungkinan penyalahgunaan. Jangan mengirim pemindaian ke sistem publik atau produksi.'] },
        { title: '2. Periksa kontrol dan bukti', paragraphs: ['Uji kontrol akses menggunakan dua akun uji, validasi input dengan nilai batas, dan periksa kebijakan sesi serta respons API. Simpan request dan response yang telah disanitasi sebagai bukti.', 'Pisahkan observasi yang dapat direproduksi dari dugaan. Beri prioritas berdasarkan dampak, kemungkinan, cakupan aset, dan kemudahan perbaikan.'] },
        { title: '3. Rekomendasikan lalu verifikasi perbaikan', paragraphs: ['Untuk setiap temuan, tulis dampak, prasyarat, langkah reproduksi minimum, kontrol yang gagal, dan solusi pada sisi server.', 'Ulangi skenario uji setelah perbaikan, catat hasil lulus/gagal, lalu tutup laporan dengan risiko residual dan batasan pemeriksaan.'] },
      ],
      practice: 'Pada aplikasi latihan lokal, buat threat model satu halaman dan laporan dua temuan yang sudah disanitasi. Sertakan bukti sebelum/sesudah perbaikan serta pastikan setiap pengujian berada dalam ruang lingkup izin.',
    }),
  ],

  Forensics: [
    createModule({
      id: 'forensics-ethics',
      title: 'Etika Forensik, Ruang Lingkup, dan Bukti Digital',
      summary: 'Prinsip legalitas investigasi, integritas barang bukti, dan standar dokumentasi Chain of Custody (ISO/IEC 27037).',
      objective: 'Memahami batasan otorisasi hukum, menyusun formulir Chain of Custody, dan menerapkan prinsip minimisasi data.',
      minutes: 10,
      difficulty: 'beginner',
      tags: ['ISO/IEC 27037', 'Chain of Custody', 'Digital Evidence', 'Ethics'],
      toolsUsed: ['Evidence Log Forms', 'Cryptographic Manifests'],
      standardsRef: ['ISO/IEC 27037 (Guidelines for identification, collection, acquisition and preservation of digital evidence)'],
      sections: [
        {
          title: '1. Legalitas dan Batas Kewenangan Investigasi',
          paragraphs: [
            'Investigasi forensik digital harus didasarkan pada landasan hukum yang sah: surat perintah pengadilan, persetujuan tertulis manajemen korporasi, atau ketentuan kebijakan internal ketenagakerjaan. Pemeriksaan yang melampaui surat perintah dapat menyebabkan seluruh bukti gugur di pengadilan (Fruit of the poisonous tree).',
            'Penyelidik harus mematuhi prinsip kehati-hatian dan objektivitas, bertindak murni mencatat fakta teknis tanpa prasangka atau rekayasa narasi spekulatif.',
          ],
        },
        {
          title: '2. Pemeliharaan Rantai Bukti (Chain of Custody)',
          paragraphs: [
            'Chain of Custody adalah catatan kronologis terperinci yang membuktikan pergerakan, pemindahan, analisis, dan penyimpanan barang bukti digital dari titik penyitaan hingga dihadirkan di pengadilan. Setiap orang yang memegang bukti harus mencatat tanggal, waktu, tujuan penanganan, dan kondisi fisik perangkat.',
            'Celah atau ketidakpastian dalam catatan Chain of Custody membuka peluang bagi pihak lawan untuk menggugat bahwa bukti telah terkontaminasi atau dimanipulasi.',
          ],
        },
      ],
      practice: 'Buat lembar formulir intake barang bukti digital untuk sebuah flash drive USB sampel: catat nomor seri perangkat, merek, kapasitas, waktu penerimaan, petugas penanggung jawab, dan nilai hash SHA-256 awal.',
    }),

    createModule({
      id: 'forensics-preservation',
      title: 'Akuisisi Data dan Preservasi Bukti Fisik',
      summary: 'Pembuatan citra bit-stream forensik menggunakan write-blocker, format E01 vs RAW, dan verifikasi integritas hash.',
      objective: 'Membuat salinan forensik bit-for-bit dari media penyimpanan tanpa mengubah metadata asli atau sektor disk.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['Write Blocker', 'Bit-Stream Image', 'E01', 'DD', 'ISO 27037'],
      toolsUsed: ['FTK Imager', 'Guymager', 'dd / dc3dd', 'Hardware Write-Blocker'],
      standardsRef: ['NIST SP 800-86 Guide to Integrating Forensic Techniques into Incident Response'],
      sections: [
        {
          title: '1. Urutan Akuisisi dan Pencegahan Kontaminasi Bukti',
          paragraphs: [
            'Menyalin file secara biasa menggunakan Explorer atau antarmuka OS akan mengubah metadata waktu akses (access time) dan mengabaikan sektor unallocated yang mungkin memuat file yang telah dihapus. Akuisisi forensik mutlak memerlukan salinan bit-stream sektor-per-sektor.',
            'Sebelum menghubungkan media tersangka ke workstation analisis, gunakan Hardware Write-Blocker (pemblokir penulisan fisik) yang memblokir instruksi WRITE di tingkat pengendali SATA/NVMe/USB, memastikan disk asli berstatus murni read-only.',
          ],
        },
        {
          title: '2. Format Citra Forensik: RAW/DD vs Expert Witness Format (E01)',
          paragraphs: [
            'Format RAW/DD adalah salinan biner mentah bit-demi-bit tanpa kompresi atau metadata tambahan. Format Expert Witness (E01) yang dikembangkan EnCase menyertakan metadata investigasi (nama pemeriksa, nomor kasus, catatan) serta checksum CRC di setiap blok sektor data untuk memvalidasi integritas file citra itu sendiri.',
          ],
        },
      ],
      practice: 'Gunakan tool FTK Imager atau dd pada mesin lab untuk membuat citra E01 dari sebuah USB drive sampel. Bandingkan nilai hash SHA-256 media fisik dengan nilai hash citra hasil ekstraksi.',
    }),

    createModule({
      id: 'forensics-filesystems',
      title: 'Sistem Berkas, Metadata, dan Pemulihan Artefak',
      summary: 'Struktur $MFT pada NTFS, inodes pada ext4, analisis file slack space, dan pendeteksian timestomping.',
      objective: 'Memahami bagaimana sistem berkas melacak alokasi blok, mengidentifikasi manipulasi timestamp, dan memulihkan file terhapus dari unallocated space.',
      minutes: 14,
      difficulty: 'intermediate',
      tags: ['NTFS', '$MFT', 'Timestomping', 'File Carving', 'Slack Space'],
      toolsUsed: ['The Sleuth Kit (TSK)', 'Autopsy', 'fls', 'icat'],
      standardsRef: ['ISO/IEC 27037'],
      sections: [
        {
          title: '1. Anatomi NTFS dan Master File Table ($MFT)',
          paragraphs: [
            'Pada sistem berkas NTFS Windows, setiap file dan direktori dipetakan ke dalam satu atau lebih record di tabel `$MFT` berukuran 1024 byte. Record ini menyimpan atribut standar seperti `$STANDARD_INFORMATION` (MACB timestamps yang dapat diubah oleh API pengguna) dan `$FILE_NAME` (MACB timestamps yang dikelola oleh kernel dan sulit dimanipulasi).',
            'Perbedaan signifikan antara timestamp pada `$STANDARD_INFORMATION` dan `$FILE_NAME` merupakan indikator kuat terjadinya tindakan anti-forensik Timestomping oleh penyerang.',
          ],
        },
        {
          title: '2. Mekanisme Penghapusan dan File Carving',
          paragraphs: [
            'Ketika pengguna menghapus file, sistem berkas umumnya hanya menandai cluster alokasi sebagai "bebas" di tabel partisi dan menonaktifkan pointer record. Isi data file sebenarnya tetap utuh di sektor fisik unallocated space hingga tertimpa oleh data baru.',
            'Teknik File Carving memulihkan file dari unallocated space berdasarkan pencarian header dan footer (magic bytes) tanpa bergantung pada tabel sistem berkas.',
          ],
        },
      ],
      practice: 'Jalankan tool `fls` dari The Sleuth Kit pada image disk uji coba untuk mendaftar file yang telah dihapus (ditandai dengan simbol asterisk), lalu ekstrak file tersebut menggunakan perintah `icat`.',
    }),

    createModule({
      id: 'forensics-timeline',
      title: 'Rekonstruksi Garis Waktu Insiden (Timeline Analysis)',
      summary: 'Agregasi artefak MACB, normalisasi zona waktu UTC, deteksi anomali drift jam, dan pengelompokan event super-timeline.',
      objective: 'Menyusun urutan kejadian kronologis insiden dari berbagai sumber artefak sistem berkas, event logs, dan web proxy.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['Timeline', 'Super-timeline', 'Plaso', 'log2timeline', 'MACB'],
      toolsUsed: ['Plaso / log2timeline', 'Timeline Explorer', 'MFTCmd'],
      standardsRef: ['NIST SP 800-86'],
      sections: [
        {
          title: '1. Konsep Super-Timeline dalam Investigasi Siber',
          paragraphs: [
            'Sebuah insiden siber jarang dapat diungkap hanya dari satu file log. Super-timeline menggabungkan seluruh jejak waktu aktivitas sistem: perubahan waktu berkas (Modified, Accessed, Created, Born - MACB), event log logon/logoff, eksekusi program di registry, unduhan browser, dan aktivitas jaringan.',
            'Semua timestamp wajib dikonversi dan dinormalisasi ke Coordinated Universal Time (UTC) guna menghindari kekeliruan urutan akibat perbedaan offset zona waktu lokal atau Daylight Saving Time.',
          ],
        },
      ],
      practice: 'Susun tabel spreadsheet berisi 5 peristiwa sintetis yang dinormalisasi ke UTC. Identifikasi titik awal intrusi (initial access), eskalasi hak akses, dan eksfiltrasi data.',
    }),

    createModule({
      id: 'forensics-logs',
      title: 'Analisis Log Sistem dan Deteksi Serangan',
      summary: 'Audit Windows Security Event Logs (Event ID 4624, 4625, 4688, 7045), Syslog Linux, dan arsitektur sentralisasi SIEM.',
      objective: 'Mendeteksi indikasi lateral movement, brute force, dan instalasi malware service melalui analisis log.',
      minutes: 14,
      difficulty: 'intermediate',
      tags: ['Windows Event Logs', 'Syslog', 'SIEM', 'Event ID 4624', 'Lateral Movement'],
      toolsUsed: ['EvtxECmd', 'Splunk', 'Elasticsearch / Kibana', 'Sigma Rules'],
      standardsRef: ['NIST SP 800-92 Guide to Computer Security Log Management'],
      sections: [
        {
          title: '1. Event Log Kunci pada Investigasi Windows',
          paragraphs: [
            'Windows Event Logs menyimpan bukti berharga: Event ID 4625 menandakan kegagalan login (brute force), Event ID 4624 menandakan login sukses dengan Logon Type yang spesifik (Type 2: interaktif konsol, Type 3: akses jaringan/SMB, Type 10: Remote Desktop RDP).',
            'Event ID 4688 (Process Creation dengan logging command-line aktif) merekam perintah PowerShell dan cmd yang dieksekusi penyerang. Event ID 7045 merekam instalasi service baru di sistem, yang sering dimanfaatkan malware untuk persistence.',
          ],
        },
      ],
      practice: 'Filter file log `.evtx` dummy di lab untuk mengidentifikasi lonjakan event 4625 yang diikuti oleh satu event 4624 dari alamat IP yang sama.',
    }),

    createModule({
      id: 'forensics-hashes',
      title: 'Integritas Hash Kriptografis dan Evidence Manifest',
      summary: 'Peran SHA-256 dalam validasi bukti, avalanche effect, penanganan database hash NSRL, dan pencegahan sengketa.',
      objective: 'Memverifikasi kesamaan bit barang bukti digital sebelum dan sesudah analisis menggunakan digest kriptografis.',
      minutes: 10,
      difficulty: 'beginner',
      tags: ['SHA-256', 'Avalanche Effect', 'NSRL', 'Evidence Integrity'],
      toolsUsed: ['sha256sum', 'HashCalc', 'NIST RDS'],
      standardsRef: ['ISO/IEC 27037'],
      sections: [
        {
          title: '1. Validasi Integritas Matematis Melalui SHA-256',
          paragraphs: [
            'Fungsi hash satu arah menghasilkan ringkasan berukuran tetap (digest) dari data berukuran berapapun. Sifat Avalanche Effect memastikan bahwa perubahan satu bit pada disk 1 Terabyte akan menghasilkan nilai hash yang sama sekali berbeda.',
            'Pemeriksa forensik menghitung nilai hash media bukti asli sebelum akuisisi, memverifikasi nilai hash citra hasil akuisisi, dan menghitung ulang hash sebelum menyajikan barang bukti di persidangan.',
          ],
        },
      ],
      practice: 'Hitung nilai hash SHA-256 sebuah file sampel. Ubah satu karakter teks di dalamnya, simpan, lalu hitung ulang nilai hash untuk mengamati perubahan digest total.',
    }),

    createModule({
      id: 'forensics-memory',
      title: 'Forensik Memori Volatil (RAM) dan Analisis Malware',
      summary: 'Order of Volatility (RFC 3227), ekstraksi proses aktif, token injeksi DLL, dan dump memori dengan Volatility 3.',
      objective: 'Mengisolasi bukti yang hanya ada di RAM (seperti kunci enkripsi, malware fileless, koneksi soket aktif) sebelum mesin dimatikan.',
      minutes: 15,
      difficulty: 'advanced',
      tags: ['Volatility 3', 'RAM Forensics', 'RFC 3227', 'Fileless Malware', 'Process Injection'],
      toolsUsed: ['Volatility 3', 'LiME', 'WinPmem', 'DumpIt'],
      standardsRef: ['RFC 3227 Guidelines for Evidence Collection and Archiving'],
      sections: [
        {
          title: '1. Ordo Volatilitas dan Nilai Kritis Data Memori',
          paragraphs: [
            'Berdasarkan RFC 3227, memori volatil (RAM) menempati prioritas tertinggi dalam pengumpulan bukti karena data hilang seketika saat daya diputus. Malware modern tipe fileless, kunci enkripsi BitLocker, password teks terbuka, dan koneksi soket C2 sering kali hanya berada di RAM tanpa jejak permanen di hard drive.',
          ],
        },
      ],
      practice: 'Jalankan Volatility 3 dengan plugin `windows.pslist` dan `windows.netscan` pada file dump memori uji coba untuk melihat pohon proses dan koneksi jaringan aktif.',
    }),

    createModule({
      id: 'forensics-endpoints',
      title: 'Artefak Eksekusi Endpoint Windows',
      summary: 'Pemeriksaan Windows Prefetch, Shimcache, Amcache, LNK files, dan Shellbags untuk membuktikan eksekusi program.',
      objective: 'Menyusun bukti pasti bahwa suatu program executable telah dijalankan di sistem tersangka.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['Prefetch', 'Shimcache', 'Amcache', 'LNK Files', 'Shellbags'],
      toolsUsed: ['PECmd', 'AppCompatCacheParser', 'AmcacheParser', 'LECmd'],
      standardsRef: ['NIST SP 800-86'],
      sections: [
        {
          title: '1. Menelusuri Eksekusi Program di Windows',
          paragraphs: [
            'Windows menyimpan artefak eksekusi untuk tujuan optimasi performa. Prefetch files (`.pf`) membuktikan nama aplikasi yang dieksekusi, waktu eksekusi terakhir, jumlah frekuensi eksekusi, serta daftar DLL yang dimuat.',
            'Shimcache (AppCompatCache) dan Amcache menyimpan jejak program yang pernah ada di sistem lengkap dengan path lengkap, ukuran, dan hash SHA-1 biner meskipun file aplikasi sudah dihapus.',
          ],
        },
      ],
      practice: 'Gunakan PECmd untuk mengekstrak isi satu file `.pf` dari folder Prefetch lab dan catat timestamp eksekusi terakhir serta path direktori eksekusi.',
    }),

    createModule({
      id: 'forensics-network',
      title: 'Forensik Jaringan dan Analisis File PCAP',
      summary: 'Analisis lalu lintas paket dengan Wireshark, rekonstruksi aliran TCP, ekstraksi objek transfer, dan deteksi DNS tunneling.',
      objective: 'Membedakan metadata alur paket dari payload aplikasi, merekonstruksi sesi komunikasi tersangka, dan mendeteksi eksfiltrasi data.',
      minutes: 14,
      difficulty: 'intermediate',
      tags: ['PCAP', 'Wireshark', 'TCP Stream', 'DNS Tunneling', 'Network Forensics'],
      toolsUsed: ['Wireshark', 'tshark', 'Zeek / Bro', 'NetworkMiner'],
      standardsRef: ['NIST SP 800-86'],
      sections: [
        {
          title: '1. Ekstraksi Data dari Tangkapan Paket Jaringan',
          paragraphs: [
            'Packet capture (PCAP) merekam seluruh lalu lintas transmisi data pada interface jaringan. Walaupun komunikasi HTTPS menyembunyikan payload aplikasi via TLS, metadata seperti Server Name Indication (SNI), volume data, frekuensi interval beaconing, dan query DNS tetap dapat dianalisis.',
            'Fitur "Follow TCP Stream" pada Wireshark memungkinkan penyelidik membaca urutan pertukaran data dua arah secara utuh untuk protokol tidak terenkripsi.',
          ],
        },
      ],
      practice: 'Buka file PCAP sampel di Wireshark. Terapkan filter display `dns` untuk memeriksa pola query yang tidak wajar yang mengarah ke serangan DNS tunneling.',
    }),

    createModule({
      id: 'forensics-malware-triage',
      title: 'Triage Insiden dan Analisis Malware Statis',
      summary: 'Analisis file berbahaya tanpa eksekusi, pemeriksaan header PE, impor API berbahaya, dan isolasi sandbox.',
      objective: 'Melakukan triage file mencurigakan secara aman tanpa risiko membahayakan lingkungan investigasi.',
      minutes: 14,
      difficulty: 'advanced',
      tags: ['Malware Triage', 'PE Header', 'Static Analysis', 'Strings', 'YARA'],
      toolsUsed: ['PEStudio', 'Floss', 'Cuckoo Sandbox', 'YARA'],
      standardsRef: ['NIST SP 800-61 Rev 2 Computer Security Incident Handling Guide'],
      sections: [
        {
          title: '1. Prinsip Analisis Statis yang Aman',
          paragraphs: [
            'Analisis malware statis memeriksa sampel biner tanpa menjalankannya. Langkah awal mencakup kalkulasi hash file untuk pencocokan ke database intelijen ancaman, ekstraksi string teks yang dapat dibaca, serta pemeriksaan impor Windows API (seperti VirtualAlloc, CreateRemoteThread, WriteProcessMemory).',
          ],
        },
      ],
      practice: 'Gunakan tool `strings` atau `floss` untuk memeriksa string biner pada file sampel dummy dan cari indikator URL command-and-control atau alamat IP.',
    }),

    createModule({
      id: 'forensics-report',
      title: 'Penyusunan Laporan Forensik Berstandar Pengadilan',
      summary: 'Struktur laporan formal, pemisahan fakta observasi dari hipotesis, dan penyampaian kesaksian ahli.',
      objective: 'Menyusun laporan investigasi digital komprehensif yang siap dipertanggungjawabkan di hadapan hukum.',
      minutes: 10,
      difficulty: 'advanced',
      tags: ['Expert Witness', 'Forensic Reporting', 'Court Admissibility', 'Documentation'],
      toolsUsed: ['Forensic Report Templates'],
      standardsRef: ['ISO/IEC 27042 (Guidelines for the analysis and interpretation of digital evidence)'],
      sections: [
        {
          title: '1. Prinsip Penyusunan Laporan Forensik yang Valid',
          paragraphs: [
            'Laporan forensik harus memisahkan secara tegas antara Fakta Observasi (apa yang ditemukan secara nyata dengan hash dan timestamp) dan Opini / Hipotesis Ahli. Setiap kesimpulan teknis harus didukung oleh bukti digital yang dapat direproduksi oleh pemeriksa pihak ketiga yang independen.',
          ],
        },
      ],
      practice: 'Tulis ringkasan eksekutif 2 paragraf untuk temuan insiden malware, jelaskan vektor awal intrusi, rentang waktu infeksi, dan tindakan penahanan (containment) yang direkomendasikan.',
    }),

    createModule({
      id: 'forensics-capstone-case',
      title: 'Capstone: Alur Kerja Investigasi Insiden Digital',
      summary: 'Simulasikan penanganan bukti dari penerimaan kasus dan preservasi hingga analisis, timeline, dan laporan.',
      objective: 'Menerapkan alur kerja forensik yang dapat diaudit dengan menjaga otorisasi, integritas bukti, dan pemisahan fakta dari hipotesis.',
      minutes: 25,
      difficulty: 'advanced',
      tags: ['Capstone', 'Evidence Handling', 'Timeline', 'Reporting'],
      toolsUsed: ['SHA-256', 'Autopsy', 'Timeline Worksheet'],
      standardsRef: ['ISO/IEC 27037', 'ISO/IEC 27042', 'NIST SP 800-86'],
      sections: [
        { title: '1. Otorisasi dan preservasi', paragraphs: ['Gunakan image disk sintetis atau dataset forensik publik yang memang disediakan untuk latihan. Catat pemilik bukti, dasar otorisasi, waktu, kondisi media, dan pemeriksa yang bertanggung jawab.', 'Buat salinan kerja, hitung hash sumber dan salinan, dan dokumentasikan setiap perpindahan bukti. Hentikan analisis jika ruang lingkup atau asal bukti tidak dapat dipastikan.'] },
        { title: '2. Analisis dan konstruksi timeline', paragraphs: ['Kumpulkan artefak relevan seperti event log, metadata file, dan catatan aplikasi. Normalisasi zona waktu sambil menyimpan timestamp asli dan metode konversinya.', 'Buat timeline dari artefak independen. Tandai konflik waktu, celah data, dan tingkat keyakinan; korelasi waktu saja tidak membuktikan sebab-akibat.'] },
        { title: '3. Kesimpulan yang dapat direproduksi', paragraphs: ['Hubungkan setiap kesimpulan dengan artefak, hash, metode, dan langkah pemeriksaan yang dapat diulang oleh pemeriksa lain.', 'Nyatakan keterbatasan dataset dan pisahkan fakta observasi, interpretasi, serta hal yang belum dapat disimpulkan.'] },
      ],
      practice: 'Gunakan dataset forensik latihan: isi formulir chain of custody, verifikasi hash, susun timeline minimal lima artefak, dan tulis laporan ringkas yang menyebutkan keterbatasan serta tingkat keyakinan.',
    }),
  ],

  Crypto: [
    createModule({
      id: 'crypto-foundations',
      title: 'Tujuan Kriptografi: Kerahasiaan, Integritas, dan Otentikasi',
      summary: 'Prinsip Kerckhoffs, pembedaan enkripsi vs encoding vs hashing, dan fondasi matematika keamanan modern.',
      objective: 'Memilih algoritma dan mode kriptografi yang tepat berdasarkan kebutuhan perlindungan data.',
      minutes: 10,
      difficulty: 'beginner',
      tags: ['Cryptography', 'Kerckhoffs Principle', 'CIA Triad', 'MAC', 'Signatures'],
      toolsUsed: ['CyberChef', 'OpenSSL CLI'],
      standardsRef: ['NIST SP 800-175B Guideline for Using Cryptographic Standards'],
      sections: [
        {
          title: '1. Prinsip Kerckhoffs dan Keamanan Sistem Kriptografi',
          paragraphs: [
            'Prinsip Kerckhoffs menyatakan bahwa keamanan suatu sistem kriptografi tidak boleh bergantung pada kerahasiaan rancangan algoritma, melainkan semata-mata pada kerahasiaan kunci. Algoritma enkripsi terbaik adalah yang dipublikasikan secara terbuka dan diuji secara ketat oleh komunitas matematikawan global selama bertahun-tahun.',
          ],
        },
      ],
      practice: 'Gunakan CyberChef untuk mengubah teks menjadi Base64, lalu amati bahwa Base64 dapat didecode tanpa kunci apapun, membuktikan bahwa encoding bukan enkripsi.',
    }),

    createModule({
      id: 'crypto-encoding-hash',
      title: 'Encoding, Hash Kriptografis, dan Checksum',
      summary: 'Dekomposisi SHA-256 vs CRC32, sifat collision resistance, dan bahaya penggunaan hash biasa untuk password.',
      objective: 'Membedakan checksum integritas data transmisi dari hash kriptografis yang tahan manipulasi.',
      minutes: 12,
      difficulty: 'beginner',
      tags: ['SHA-256', 'CRC32', 'Pre-image Resistance', 'Collision Resistance'],
      toolsUsed: ['sha256sum', 'CyberChef'],
      standardsRef: ['FIPS 180-4 Secure Hash Standard (SHS)'],
      sections: [
        {
          title: '1. Tiga Karakteristik Utama Hash Kriptografis',
          paragraphs: [
            'Fungsi hash kriptografis yang aman wajib memenuhi: Pre-image resistance (mustahil menemukan input X dari hash H(X)), Second pre-image resistance (diberikan input X1, mustahil menemukan X2 berbeda yang memiliki hash sama), dan Collision resistance (mustahil menemukan dua input berbeda sembarang yang menghasilkan hash identik).',
          ],
        },
      ],
      practice: 'Hitung hash MD5 dan SHA-256 dari teks sampel. Jelaskan mengapa MD5 sudah tidak boleh digunakan lagi untuk sertifikat digital.',
    }),

    createModule({
      id: 'crypto-symmetric',
      title: 'Enkripsi Simetris dan Mode AEAD (AES-GCM)',
      summary: 'Mengapa ECB dan CBC berbahaya, peran Initialization Vector (IV/Nonce), dan jaminan integritas ciphertext AES-GCM.',
      objective: 'Menerapkan mode Authenticated Encryption with Associated Data (AEAD) dan menghindari kesalahan fatal pemakaian ulang nonce.',
      minutes: 14,
      difficulty: 'intermediate',
      tags: ['AES-256-GCM', 'ChaCha20-Poly1305', 'AEAD', 'Nonce Reuse', 'Padding Oracle'],
      toolsUsed: ['OpenSSL', 'WebCrypto API', 'libsodium'],
      cveExamples: ['CVE-2014-3566 (POODLE on CBC)', 'CVE-2016-2107'],
      standardsRef: ['NIST SP 800-38D (Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode)'],
      sections: [
        {
          title: '1. Kegagalan Mode Lama dan Keunggulan Mode AEAD',
          paragraphs: [
            'Mode ECB (Electronic Codebook) mengenkripsi setiap blok plaintext identik menjadi ciphertext identik, sehingga membocorkan pola struktur data asli (fenomena ECB Penguin). Mode CBC rentan terhadap serangan manipulasi bit (bit-flipping) dan serangan Padding Oracle jika integritas ciphertext tidak divalidasi.',
            'Mode AEAD modern seperti AES-GCM dan ChaCha20-Poly1305 mengenkripsi data sekaligus menghasilkan tag otentikasi kriptografis. Jika penyerang mengubah satu bit saja pada ciphertext, dekripsi akan ditolak total.',
          ],
        },
      ],
      practice: 'Gunakan OpenSSL CLI untuk mengenkripsi file teks menggunakan `aes-256-gcm`. Coba ubah 1 byte pada ciphertext dan amati kegagalan verifikasi tag saat dekripsi dijalankan.',
    }),

    createModule({
      id: 'crypto-key-management',
      title: 'Manajemen Kunci Kriptografi dan Secure Storage',
      summary: 'Siklus hidup kunci (pembentukan, rotasi, pencabutan), hardware-backed storage (HSM, Keystore/Keychain), dan KMS.',
      objective: 'Menyimpan kunci enkripsi secara aman di platform mobile dan cloud tanpa kebocoran di repositori.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['KMS', 'HSM', 'Key Rotation', 'Keystore', 'Keychain'],
      toolsUsed: ['expo-secure-store', 'AWS KMS', 'HashiCorp Vault'],
      standardsRef: ['NIST SP 800-57 Part 1 Rev 5 (Recommendation for Key Management)', 'ISO/IEC 11770'],
      sections: [
        {
          title: '1. Siklus Hidup dan Perlindungan Kunci',
          paragraphs: [
            'Kekuatan enkripsi bergantung sepenuhnya pada kerahasiaan kunci. Kunci harus dibangkitkan dari CSPRNG berkualitas tinggi dan disimpan secara terpisah dari ciphertext. Pada platform mobile, gunakan Android Keystore dan iOS Keychain yang didukung modul perangkat keras terisolasi (Secure Enclave).',
          ],
        },
      ],
      practice: 'Audit bagaimana aplikasi menyimpan token sesi: pastikan data disimpan menggunakan secure storage hardware alih-alih AsyncStorage plain-text.',
    }),

    createModule({
      id: 'crypto-public-key',
      title: 'Kriptografi Kunci Publik dan Pasangan Kunci Asimetris',
      summary: 'Prinsip kunci privat dan kunci publik, kurva eliptik (ECC / Ed25519) vs RSA, dan enkripsi hibrida.',
      objective: 'Menjelaskan pertukaran kunci Diffie-Hellman dan penggabungan enkripsi asimetris dengan simetris.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['Asymmetric Cryptography', 'RSA', 'ECC', 'Ed25519', 'Diffie-Hellman'],
      toolsUsed: ['ssh-keygen', 'OpenSSL'],
      standardsRef: ['NIST SP 800-56A Rev 3 (Recommendation for Pair-Wise Key-Establishment Schemes)'],
      sections: [
        {
          title: '1. Arsitektur Kunci Publik dan Enkripsi Hibrida',
          paragraphs: [
            'Kriptografi asimetris menggunakan sepasang kunci: kunci publik untuk enkripsi atau verifikasi, dan kunci privat untuk dekripsi atau penandatanganan. Karena operasi matematika asimetris lambat untuk data besar, sistem modern menggunakan skema hibrida: kunci publik digunakan untuk menyepakati kunci sesi simetris, lalu data payload dienkripsi dengan AES-GCM.',
          ],
        },
      ],
      practice: 'Bangkitkan pasangan kunci Ed25519 menggunakan perintah `ssh-keygen -t ed25519`. Identifikasi file publik (.pub) yang boleh dibagikan dan file privat yang wajib dilindungi.',
    }),

    createModule({
      id: 'crypto-rsa-signatures',
      title: 'Tanda Tangan Digital, RSA-PSS, dan Sertifikat X.509',
      summary: 'Peran tanda tangan digital dalam autentisitas, struktur Public Key Infrastructure (PKI), dan rantai sertifikat Root CA.',
      objective: 'Memvalidasi sertifikat digital, mendeteksi certificate mismatch, dan memahami non-repudiation.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['Digital Signatures', 'X.509', 'PKI', 'RSA-PSS', 'Certificates'],
      toolsUsed: ['OpenSSL', 'Browser Certificate Viewer'],
      standardsRef: ['RFC 5280 (Internet X.509 Public Key Infrastructure Certificate)'],
      sections: [
        {
          title: '1. Mekanisme Tanda Tangan Digital',
          paragraphs: [
            'Tanda tangan digital dibentuk dengan cara membuat hash dokumen, lalu mengenkripsi hash tersebut menggunakan kunci privat pengirim. Siapapun yang memiliki kunci publik pengirim dapat memverifikasi bahwa pesan tersebut benar-benar berasal dari pemilik kunci dan belum diubah sedikit pun.',
          ],
        },
      ],
      practice: 'Tinjau sertifikat SSL/TLS domain pada peramban web: periksa validitas tanggal berlaku, Subject Alternative Name (SAN), dan rantai penerbit Intermediate hingga Root CA.',
    }),

    createModule({
      id: 'crypto-randomness',
      title: 'Entropi Kriptografis, Nonce, dan Salt',
      summary: 'Perbedaan PRNG biasa vs CSPRNG, eksploitasi seed yang dapat ditebak, dan peran keunikan nonce.',
      objective: 'Menggunakan generator acak berkekuatan kriptografi dari operating system untuk seluruh token keamanan.',
      minutes: 10,
      difficulty: 'beginner',
      tags: ['CSPRNG', 'Entropy', 'Nonce', 'Salt', 'Randomness'],
      toolsUsed: ['crypto.getRandomValues', 'expo-crypto'],
      standardsRef: ['NIST SP 800-90A Rev 1 (Recommendation for Random Number Generation)'],
      sections: [
        {
          title: '1. Bahaya Penggunaan PRNG Biasa untuk Keamanan',
          paragraphs: [
            'Fungsi acak biasa seperti `Math.random()` pada JavaScript adalah pseudo-random generator deterministik berbasis algoritma PRNG seperti xorshift128+. Penyerang yang mengamati beberapa output berurutan dapat merekonstruksi internal state dan memprediksi seluruh angka acak berikutnya.',
            'Token autentikasi, reset password, dan nonce mutlak harus dibangkitkan dari CSPRNG OS (seperti `crypto.getRandomValues()` atau `/dev/urandom`).',
          ],
        },
      ],
      practice: 'Periksa kode pembuatan token reset password di aplikasi Anda untuk memastikan tidak ada pemanggilan fungsi Math.random().',
    }),

    createModule({
      id: 'crypto-passwords',
      title: 'Hashing Kata Sandi Berstandar Industri (Argon2id)',
      summary: 'Analisis memori dan waktu komputasi KDF, mitigasi serangan GPU brute force, dan parameter migrasi hash.',
      objective: 'Mengimplementasikan password hashing menggunakan Argon2id atau bcrypt dengan parameter work factor yang teruji.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['Argon2id', 'bcrypt', 'Scrypt', 'Password Hashing', 'OWASP'],
      toolsUsed: ['Argon2 CLI', 'CyberChef'],
      standardsRef: ['RFC 9106 (Argon2 Memory-Hard Function)', 'OWASP Password Storage Cheat Sheet'],
      sections: [
        {
          title: '1. Mengapa Algoritma Memory-Hard Adalah Masa Depan',
          paragraphs: [
            'Argon2id menggabungkan pertahanan terhadap serangan trade-off waktu-memori (memory-time trade-off) dan serangan saluran samping (side-channel attacks). Kebutuhan memori yang besar (misalnya 64 MB per hash) membuat serangan massal menggunakan GPU atau ASIC menjadi sangat mahal secara finansial dan fisik bagi penyerang.',
          ],
        },
      ],
      practice: 'Bandingkan waktu eksekusi hash SHA-256 dengan hash bcrypt berbobot biaya (cost) 12 pada komputer pengujian Anda.',
    }),

    createModule({
      id: 'crypto-tls',
      title: 'Protokol Transport Layer Security (TLS 1.3)',
      summary: 'Handshake 1-RTT, Forward Secrecy dengan ephemeral Diffie-Hellman, dan bahaya menonaktifkan validasi sertifikat.',
      objective: 'Mengonfigurasi TLS secara aman dan menghindari penonaktifan pengecekan sertifikat pada aplikasi mobile.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['TLS 1.3', 'Forward Secrecy', 'Certificate Pinning', 'Handshake'],
      toolsUsed: ['testssl.sh', 'SSLLabs Client Test'],
      standardsRef: ['RFC 8446 (The Transport Layer Security (TLS) Protocol Version 1.3)'],
      sections: [
        {
          title: '1. Keunggulan Arsitektur TLS 1.3',
          paragraphs: [
            'TLS 1.3 menghapus seluruh cipher suite usang dan tidak aman (seperti RC4, 3DES, dan mode CBC), serta mewajibkan Perfect Forward Secrecy (PFS) melalui pertukaran kunci ephemeral ECDHE. Jika kunci privat server bocor di masa depan, rekaman lalu lintas masa lalu tetap tidak dapat didekripsi.',
          ],
        },
      ],
      practice: 'Uji endpoint web server Anda menggunakan testssl.sh untuk memastikan protokol TLS 1.0 dan TLS 1.1 yang usang sudah dinonaktifkan.',
    }),

    createModule({
      id: 'crypto-misuse',
      title: 'Kesalahan Implementasi Kriptografi yang Sering Terjadi',
      summary: 'Kunci hardcoded di binary, IV statis pada AES-GCM, implementasi padding buatan sendiri, dan mitigasi.',
      objective: 'Mendeteksi kerentanan implementasi kriptografi pada peninjauan kode sumber (code review).',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['Crypto Misuse', 'Hardcoded Keys', 'Static IV', 'OWASP Cryptographic Failures'],
      toolsUsed: ['Semgrep', 'SonarQube'],
      standardsRef: ['OWASP Top 10 A02:2021 Cryptographic Failures'],
      sections: [
        {
          title: '1. Anatomi Kesalahan Kriptografi di Kode Aplikasi',
          paragraphs: [
            'Penyerang jarang memecahkan matematika algoritma AES; mereka mengeksploitasi kunci yang di-hardcode ke file JavaScript klien, penggunaan IV statis (yang memungkinkan pemulihan plaintext pada stream cipher), atau kegagalan memverifikasi tag otentikasi.',
          ],
        },
      ],
      practice: 'Gunakan Semgrep untuk memindai repositori lokal terhadap pola rahasia dan kunci enkripsi yang tertulis langsung pada kode.',
    }),

    createModule({
      id: 'crypto-ctf',
      title: 'Kriptografi pada Tantangan CTF secara Bertanggung Jawab',
      summary: 'Dekonstruksi sandi klasik, modular arithmetic, kelemahan RSA eksponen kecil, dan penerapan di lab resmi.',
      objective: 'Mengasah kemampuan analisis matematis pada lingkungan tantangan Capture The Flag yang berizin.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['CTF', 'RSA Small e', 'XOR Attacks', 'Crypto Challenges'],
      toolsUsed: ['Python Cryptography Library', 'SageMath', 'CyberChef'],
      standardsRef: ['IEEE Security & Privacy Guidelines'],
      sections: [
        {
          title: '1. Pelajaran Pertahanan dari Analisis Soal CTF',
          paragraphs: [
            'Tantangan CTF kriptografi mendemonstrasikan secara nyata mengapa parameter yang salah (seperti eksponen RSA e=3 tanpa padding optimal atau penggunaan one-time pad berulang) merusak kerahasiaan data secara instan. Pembelajaran ini membantu teknisi memahami pentingnya parameter standar.',
          ],
        },
      ],
      practice: 'Selesaikan tantangan kriptografi sederhana di platform lab lokal: tunjukkan bagaimana dua ciphertext yang dienkripsi dengan kunci XOR sama dapat direkonstruksi plainteksnya.',
    }),

    createModule({
      id: 'crypto-capstone-design',
      title: 'Capstone: Meninjau Rancangan Kriptografi Aplikasi',
      summary: 'Evaluasi kebutuhan perlindungan, pemilihan primitive, siklus hidup kunci, dan batas penggunaan kriptografi.',
      objective: 'Meninjau rancangan perlindungan data tanpa membuat algoritma sendiri dan menyusun kontrol yang dapat diverifikasi.',
      minutes: 25,
      difficulty: 'advanced',
      tags: ['Capstone', 'AEAD', 'Key Management', 'Threat Review'],
      toolsUsed: ['libsodium', 'OWASP Cryptographic Storage Cheat Sheet'],
      standardsRef: ['NIST SP 800-57', 'NIST SP 800-38D', 'OWASP Cryptographic Storage Cheat Sheet'],
      sections: [
        { title: '1. Definisikan aset dan kebutuhan', paragraphs: ['Petakan data saat tersimpan, dikirim, dan diproses. Tentukan kebutuhan kerahasiaan, integritas, autentikasi, retensi, serta pihak yang boleh mengakses kunci.', 'Tentukan batas kepercayaan dan konsekuensi kebocoran. Jangan menganggap encoding atau hashing cepat sebagai enkripsi.'] },
        { title: '2. Tinjau primitive dan kunci', paragraphs: ['Pilih pustaka terpelihara dan mode AEAD standar untuk enkripsi data. Catat format nonce, tag autentikasi, pengikatan metadata, dan perilaku saat verifikasi gagal.', 'Rancang pembuatan, penyimpanan, rotasi, pencabutan, dan pemulihan kunci. Jangan menaruh secret di repositori atau log, dan jangan menggunakan ulang nonce dengan kunci yang sama pada mode yang melarangnya.'] },
        { title: '3. Validasi rancangan', paragraphs: ['Buat daftar skenario uji untuk ciphertext yang dimodifikasi, kunci tidak tersedia, rotasi versi, dan pemulihan cadangan.', 'Minta tinjauan pihak lain dan dokumentasikan asumsi serta risiko residual. Gunakan pustaka standar; jangan merancang algoritma kriptografi baru.'] },
      ],
      practice: 'Buat diagram alur data untuk aplikasi contoh, tulis keputusan primitive dan manajemen kunci, lalu susun lima kasus uji termasuk ciphertext termodifikasi dan rotasi kunci.',
    }),
  ],

  NetworkSec: [
    createModule({
      id: 'network-models',
      title: 'Model Jaringan OSI dan Protokol TCP/IP',
      summary: 'Enkapsulasi paket, pemisahan layer transport vs network, kontrol aliran TCP, dan identifikasi port.',
      objective: 'Menghubungkan lapisan protokol jaringan dengan titik inspeksi keamanan data.',
      minutes: 10,
      difficulty: 'beginner',
      tags: ['OSI Model', 'TCP/IP', 'TCP Handshake', 'UDP', 'Encapsulation'],
      toolsUsed: ['Wireshark', 'netstat', 'ss'],
      standardsRef: ['RFC 793 (Transmission Control Protocol)', 'RFC 791 (Internet Protocol)'],
      sections: [
        {
          title: '1. Model Berlapis dan Prinsip Enkapsulasi Paket',
          paragraphs: [
            'Komunikasi jaringan modern beroperasi berdasarkan enkapsulasi data: data aplikasi dienkapsulasi dengan header transport (TCP/UDP memuat port), kemudian dienkapsulasi dengan header internet (IP memuat alamat asal dan tujuan), dan akhirnya frame link-layer (Ethernet MAC).',
          ],
        },
      ],
      practice: 'Gunakan perintah `ss -tuln` pada terminal untuk mendaftar seluruh port TCP dan UDP yang sedang mendengarkan (listening) koneksi di mesin lokal.',
    }),

    createModule({
      id: 'network-l2-routing',
      title: 'Routing, Subnetting, dan Segmentasi Layer 2/3',
      summary: 'Pemisahan segmen jaringan, tabel routing gateway, ARP spoofing, dan kontrol isolasi VLAN.',
      objective: 'Merancang batasan subnet untuk mencegah pergerakan lateral penyerang di jaringan lokal.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['VLAN', 'Routing', 'Subnetting', 'ARP Spoofing', 'Gateway'],
      toolsUsed: ['traceroute', 'ip route', 'arp -a'],
      standardsRef: ['RFC 1918 (Address Allocation for Private Internets)'],
      sections: [
        {
          title: '1. Segmentasi Jaringan dan Mitigasi Gerakan Lateral',
          paragraphs: [
            'Perangkat di dalam subnet broadcast yang sama dapat berkomunikasi langsung tanpa melewati firewall. Segmentasi jaringan menggunakan VLAN membagi perangkat berdasarkan fungsi (server, staf, tamu, lab), sehingga setiap lalu lintas lintas-segmen wajib diperiksa oleh firewall.',
          ],
        },
      ],
      practice: 'Tentukan apakah dua alamat IP sintetis berada pada subnet yang sama atau memerlukan gateway perutean berdasarkan subnet mask /24.',
    }),

    createModule({
      id: 'network-dns',
      title: 'Keamanan DNS dan Perlindungan Resolusi Nama',
      summary: 'Struktur query DNS, ancaman DNS Cache Poisoning, DNSSEC, dan enkripsi via DNS over HTTPS (DoH).',
      objective: 'Mengamankan resolusi nama domain dari manipulasi pemalsuan record dan penyadapan lalu lintas.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['DNS', 'DNSSEC', 'DNS over HTTPS', 'Cache Poisoning', 'RFC 8484'],
      toolsUsed: ['dig', 'nslookup', 'Wireshark'],
      standardsRef: ['RFC 1035 (Domain Names)', 'RFC 4033 (DNSSEC)', 'RFC 8484 (DoH)'],
      sections: [
        {
          title: '1. Kelemahan Protokol DNS Klasik dan Solusi Modern',
          paragraphs: [
            'Protokol DNS tradisional mentransmisikan query dalam teks terbuka via UDP port 53 tanpa autentikasi, memungkinkan penyerang jaringan menyisipkan balasan palsu (DNS Spoofing). DNSSEC menandatangani record DNS dengan kriptografi, sementara DNS-over-HTTPS (DoH) mengenkripsi saluran query dari intipan penyedia ISP.',
          ],
        },
      ],
      practice: 'Gunakan perintah `dig +dnssec example.com` untuk memverifikasi record RRSIG yang membuktikan validitas data DNS secara kriptografis.',
    }),

    createModule({
      id: 'network-tls',
      title: 'Inspeksi Lalu Lintas Jaringan dan Keamanan TLS',
      summary: 'Deteksi anomali pada metadata TLS, evaluasi cipher suite, dan analisis sertifikat di perimeter jaringan.',
      objective: 'Mengidentifikasi koneksi jaringan mencurigakan melalui analisis pola metadata handshake TLS.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['TLS Handshake', 'JA3 Fingerprint', 'SNI', 'Cipher Suites'],
      toolsUsed: ['Zeek', 'Wireshark'],
      standardsRef: ['RFC 8446 (TLS 1.3)'],
      sections: [
        {
          title: '1. Pemantauan Lalu Lintas Terenkripsi via Fingerprinting',
          paragraphs: [
            'Meskipun payload TLS terenkripsi, parameter handshake Client Hello (seperti daftar cipher yang didukung dan ekstensi) membentuk sidik jari unik (JA3 fingerprint) yang dapat mengidentifikasi malware command-and-control terlepas dari alamat IP yang berganti-ganti.',
          ],
        },
      ],
      practice: 'Gunakan Wireshark untuk menyaring paket `tls.handshake.type == 1` dan periksa nilai field Server Name Indication (SNI) pada request koneksi keluar.',
    }),

    createModule({
      id: 'network-firewalls',
      title: 'Firewall dan Kebijakan Akses Jaringan (Default Deny)',
      summary: 'Stateful vs stateless firewall, aturan ingress dan egress, serta prinsip default-deny pada perimeter.',
      objective: 'Menyusun aturan firewall yang membatasi port listening dan mengontrol koneksi keluar.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['Firewall', 'Default Deny', 'iptables', 'UFW', 'Ingress/Egress'],
      toolsUsed: ['ufw', 'iptables', 'nftables'],
      standardsRef: ['NIST SP 800-41 Rev 1 Guidelines on Firewalls and Firewall Policy'],
      sections: [
        {
          title: '1. Prinsip "Default Deny" dalam Kebijakan Firewall',
          paragraphs: [
            'Kebijakan firewall yang aman selalu diawali dengan aturan: tolak semua lalu lintas yang tidak secara eksplisit diizinkan (default deny). Aturan ingress hanya membuka port layanan publik (seperti 443), sementara aturan egress membatasi koneksi keluar server untuk mencegah malware mengunduh payload tambahan.',
          ],
        },
      ],
      practice: 'Tulis konfigurasi aturan firewall dasar untuk server web: izinkan inbound TCP 443 dan 80, izinkan koneksi SSH admin hanya dari subnet IP tertentu, dan tolak semua port lain.',
    }),

    createModule({
      id: 'network-segmentation',
      title: 'Segmentasi Jaringan dan Arsitektur Zero Trust',
      summary: 'Konsep "Never Trust, Always Verify", mikrosegmentasi, VPN terkendali, dan least privilege jaringan.',
      objective: 'Mencegah eskalasi intrusi lateral dengan membatasi akses antarkomponen di arsitektur cloud dan on-premise.',
      minutes: 14,
      difficulty: 'advanced',
      tags: ['Zero Trust', 'Microsegmentation', 'NIST SP 800-207', 'VPN', 'Least Privilege'],
      toolsUsed: ['Tailscale', 'WireGuard', 'Cloud Security Groups'],
      standardsRef: ['NIST SP 800-207 (Zero Trust Architecture)'],
      sections: [
        {
          title: '1. Transformasi Perimeter: Dari Kastil ke Zero Trust',
          paragraphs: [
            'Model perimeter tradisional berasumsi bahwa siapapun di dalam jaringan kantor dapat dipercaya. Zero Trust (NIST SP 800-207) membuang asumsi kepercayaan implisit ini: setiap permintaan akses ke aset data wajib diautentikasi, diotorisasi, dan dienkripsi secara eksplisit terlepas dari lokasi fisik pengirim.',
          ],
        },
      ],
      practice: 'Rancang diagram topologi jaringan yang memisahkan database internal di private subnet tanpa akses internet langsung, diakses hanya oleh web worker melalui bastion host terenkripsi.',
    }),

    createModule({
      id: 'network-packet-capture',
      title: 'Paket Jaringan dan Diagnosis dengan Wireshark',
      summary: 'Teknik penangkapan paket, penulisan filter BPF (Berkeley Packet Filter), dan analisis latensi transmisi.',
      objective: 'Mengisolasi paket anomali pada rekaman jaringan bervolume tinggi menggunakan ekspresi filter yang tepat.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['Wireshark', 'BPF Filters', 'Packet Dissection', 'Troubleshooting'],
      toolsUsed: ['Wireshark', 'tshark', 'tcpdump'],
      standardsRef: ['NIST SP 800-86'],
      sections: [
        {
          title: '1. Penggunaan Filter Tangkapan dan Filter Display',
          paragraphs: [
            'Capture filters (menggunakan sintaks BPF sebelum paket ditulis ke disk) membatasi volume rekaman pada interface berkecepatan tinggi: contoh `tcp port 443 and host 10.0.0.5`. Display filters pada Wireshark digunakan saat analisis pasca-akuisisi untuk menelusuri protokol spesifik.',
          ],
        },
      ],
      practice: 'Jalankan perintah `tcpdump -i any -c 10 -nn "tcp port 443"` di terminal mesin pengujian untuk menangkap 10 paket TLS pertama.',
    }),

    createModule({
      id: 'network-service-inventory',
      title: 'Inventaris Layanan dan Pemindaian Berizin (Nmap)',
      summary: 'Pemetaan attack surface legal, perbedaan SYN stealth scan vs full connect, dan risiko pemindaian tanpa izin.',
      objective: 'Menginventarisasi port dan layanan yang berjalan pada aset milik sendiri menggunakan Nmap secara bertanggung jawab.',
      minutes: 12,
      difficulty: 'intermediate',
      tags: ['Nmap', 'Port Scanning', 'Attack Surface', 'Asset Inventory'],
      toolsUsed: ['Nmap', 'Masscan'],
      standardsRef: ['NIST SP 800-115 Technical Guide to Information Security Testing and Assessment'],
      sections: [
        {
          title: '1. Teknik Pemindaian Port Bertanggung Jawab',
          paragraphs: [
            'Pemindaian port adalah langkah inventarisasi untuk mendeteksi layanan mana yang terbuka di host. Nmap SYN scan (`-sS`) mengirimkan paket TCP SYN tanpa menyelesaikan 3-way handshake (tidak mengirim ACK), menjadikannya lebih efisien dan minim dampak gangguan pada layanan produksi.',
          ],
        },
      ],
      practice: 'Jalankan `nmap -sT -p 80,443,8080 localhost` pada VM lab lokal Anda untuk memverifikasi layanan web server yang aktif.',
    }),

    createModule({
      id: 'network-monitoring',
      title: 'Monitoring Jaringan, IDS/IPS, dan Korelasi Alert',
      summary: 'Deteksi berbasis signature vs anomali, tuning false positive Snort/Suricata, dan integrasi SIEM alert triage.',
      objective: 'Mengidentifikasi indikasi intrusi jaringan dan merancang aturan deteksi yang dapat ditindaklanjuti.',
      minutes: 14,
      difficulty: 'intermediate',
      tags: ['IDS/IPS', 'Snort', 'Suricata', 'Alert Correlation', 'Monitoring'],
      toolsUsed: ['Suricata', 'Snort', 'Zeek', 'Wazuh'],
      standardsRef: ['NIST SP 800-94 Guide to Intrusion Detection and Prevention Systems (IDPS)'],
      sections: [
        {
          title: '1. Peran Intrusion Detection and Prevention Systems',
          paragraphs: [
            'Network IDS memantau salinan paket jaringan secara pasif (via TAP atau SPAN port) untuk mendeteksi tanda-tanda eksploitasi, sedangkan IPS dipasang in-line untuk memblokir paket berbahaya secara aktif. Kunci keberhasilan monitoring adalah tuning aturan guna meminimalkan alarm palsu (false positive).',
          ],
        },
      ],
      practice: 'Buat aturan deteksi konseptual untuk Suricata yang memicu alert ketika mendeteksi request HTTP dengan user-agent scanner otomatis seperti "sqlmap".',
    }),

    createModule({
      id: 'network-wifi',
      title: 'Keamanan Wi-Fi (WPA3) dan Perangkat Tepi Jaringan',
      summary: 'Simultaneous Authentication of Equals (SAE) WPA3, pengamanan router kantor/rumah, dan isolasi jaringan IoT.',
      objective: 'Mengonfigurasi jaringan nirkabel yang tahan terhadap serangan kamus offline dan mengisolasi perangkat pintar.',
      minutes: 10,
      difficulty: 'beginner',
      tags: ['WPA3', 'SAE', 'Wi-Fi Security', 'IoT Isolation', 'Network Hardening'],
      toolsUsed: ['Router Admin Panel', 'Wi-Fi Analyzers'],
      standardsRef: ['IEEE 802.11i / 802.11ax Standards', 'Wi-Fi Alliance WPA3 Specification'],
      sections: [
        {
          title: '1. Keunggulan WPA3 Dibandingkan WPA2',
          paragraphs: [
            'WPA3 menggantikan 4-way handshake WPA2 yang rentan serangan kamus offline dengan Simultaneous Authentication of Equals (SAE, berbasis protokol Dragonfly). Penyerang yang merekam lalu lintas handshake tidak dapat memecahkan kata sandi secara offline dan dilindungi oleh forward secrecy.',
          ],
        },
      ],
      practice: 'Lakukan audit konfigurasi router lab Anda: pastikan enkripsi menggunakan WPA3-Personal atau WPA2-AES, remote management dari internet dinonaktifkan, dan jaringan tamu (Guest Network) terisolasi.',
    }),

    createModule({
      id: 'network-incident',
      title: 'Respons Insiden Jaringan dan Rencana Penahanan',
      summary: 'Protokol penanganan insiden NIST SP 800-61, strategi isolasi jaringan terdampak, dan dokumentasi pemulihan.',
      objective: 'Mengeksekusi penahanan (containment) insiden jaringan tanpa merusak bukti digital yang tersimpan.',
      minutes: 12,
      difficulty: 'advanced',
      tags: ['Incident Response', 'Containment', 'NIST SP 800-61', 'Remediation'],
      toolsUsed: ['Incident Playbooks', 'Firewall Quarantine Rules'],
      standardsRef: ['NIST SP 800-61 Rev 2 Computer Security Incident Handling Guide'],
      sections: [
        {
          title: '1. Fase Penanganan Insiden Keamanan Jaringan',
          paragraphs: [
            'Empat fase utama respons insiden: Preparation (kesiapan SOP dan alat), Detection & Analysis (validasi alert dan penilaian dampak), Containment, Eradication & Recovery (mengisolasi aset yang terkena tanpa merusak bukti di RAM, membersihkan malware, dan memulihkan dari cadangan terverifikasi), serta Post-Incident Activity (evaluasi Lessons Learned).',
          ],
        },
      ],
      practice: 'Susun checklist respons cepat penanganan alert beaconing malware: pihak internal yang harus dihubungi, aturan isolasi VLAN darurat, dan instruksi preservasi memori RAM sebelum reboot.',
    }),

    createModule({
      id: 'network-capstone-defense',
      title: 'Capstone: Rancangan Pertahanan dan Respons Jaringan',
      summary: 'Rancang segmentasi, pemantauan, aturan akses, dan respons terukur untuk topologi perusahaan simulasi.',
      objective: 'Menghasilkan rancangan pertahanan jaringan yang membatasi pergerakan lateral sekaligus mendukung investigasi dan pemulihan.',
      minutes: 25,
      difficulty: 'advanced',
      tags: ['Capstone', 'Segmentation', 'Monitoring', 'Incident Response'],
      toolsUsed: ['Network Diagram', 'Wireshark', 'Suricata'],
      standardsRef: ['NIST SP 800-41', 'NIST SP 800-61', 'NIST SP 800-94'],
      sections: [
        { title: '1. Petakan aset dan batas jaringan', paragraphs: ['Gunakan topologi simulasi dengan workstation, server aplikasi, database, perangkat administrasi, dan jaringan tamu. Labeli pemilik, klasifikasi data, jalur komunikasi yang diperlukan, dan layanan yang terekspos.', 'Pisahkan zona berdasarkan kebutuhan akses. Dokumentasikan aturan yang mengizinkan alur bisnis dan aturan eksplisit yang menolak akses lain.'] },
        { title: '2. Rencanakan telemetri dan alert', paragraphs: ['Pilih sumber log untuk DNS, autentikasi, firewall, endpoint, dan sensor jaringan. Catat sinkronisasi waktu, retensi, akses, serta data sensitif yang perlu disamarkan.', 'Buat alert konseptual dengan konteks aset, baseline, ambang, tingkat keparahan, dan langkah validasi agar alert dapat ditindaklanjuti.'] },
        { title: '3. Simulasikan containment dan pemulihan', paragraphs: ['Tuliskan siapa yang berwenang mengisolasi aset, bagaimana bukti relevan dipertahankan, dan cara menjaga layanan penting tetap tersedia.', 'Tetapkan kriteria eradikasi, pemulihan dari cadangan tervalidasi, pemantauan pasca-insiden, dan tinjauan pembelajaran.'] },
      ],
      practice: 'Gambar topologi lab tiga zona, buat matriks alur yang diizinkan, satu alert dengan prosedur triase, dan runbook containment yang menjaga bukti serta layanan kritis.',
    }),
  ],
};

export const ALL_LEARNING_MODULES = FOCUS_AREAS.flatMap((focus) =>
  LEARNING_MODULES[focus.id].map((item) => ({ focusId: focus.id, item })),
);

export function getLearningItemId(focusId: FocusId, moduleId: string) {
  return `curriculum:${focusId}:${moduleId}`;
}

export function getLearningQuizItemId(focusId: FocusId, moduleId: string) {
  return `${getLearningItemId(focusId, moduleId)}:quiz`;
}

export function getLearningPracticeItemId(focusId: FocusId, moduleId: string) {
  return `${getLearningItemId(focusId, moduleId)}:practice`;
}

export function isFocusId(value: string): value is FocusId {
  return FOCUS_AREAS.some((focus) => focus.id === value);
}
