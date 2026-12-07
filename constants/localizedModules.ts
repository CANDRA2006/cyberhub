import { LEARNING_MODULES, type FocusId, type LearningModule } from './learningModules';
import { LEARNING_EXTENSIONS } from './learningExtensions';
import type { Language } from './translations';
import { type LearningQuiz } from './learningQuizzes';

type ModuleLocalization = {
  title: string;
  summary: string;
  objective: string;
  sections?: { title: string; paragraphs: string[] }[];
  practice?: string;
  quiz?: Partial<LearningQuiz>;
};

const EN_MODULES: Record<string, ModuleLocalization> = {
  // --- WebSec (11) ---
  'web-http': {
    title: 'How Web and HTTP Work',
    summary: 'Explore the full request lifecycle from browser to server.',
    objective: 'Read and understand HTTP requests, responses, headers, cookies, and status codes.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['The browser sends requests containing methods, URLs, headers, and optional payloads. The server processes them and returns status codes, response headers, and body content. HTTPS encrypts data in transit via TLS, but does not guarantee server-side business logic security.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Cookies, caching, redirects, and status codes dictate behavior. When investigating vulnerabilities, record relevant request/response headers and sanitize sensitive credentials or tokens from captures.'],
      },
    ],
    practice: 'Open browser DevTools on your local sandbox lab. Inspect a page request, verify request headers, response status code, and security headers like HSTS or CSP.',
    quiz: {
      question: 'What does HTTPS secure, and what must still be validated on the application side?',
      options: [
        'HTTPS secures data in transit; business logic and access control must still be enforced.',
        'HTTPS automatically prevents all server-side application vulnerabilities.',
        'HTTPS only hides the destination URL from internet service providers.',
      ],
      explanation: 'TLS encrypts the transport channel, but does not sanitize input or validate permissions.',
    },
  },
  'web-trust-boundaries': {
    title: 'Trust Boundaries and Access Control',
    summary: 'Determine who can perform which actions on every object.',
    objective: 'Differentiate authentication from authorization and map trust boundaries.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Authentication identifies who the user is; authorization enforces what actions they are permitted to perform. Hiding UI buttons or using unguessable IDs is not access control. The backend server must strictly validate object ownership on every request.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Establish an explicit matrix of roles, operations, and resources. For every API endpoint, enforce ownership and permission checks for reading, creating, modifying, and deleting assets.'],
      },
    ],
    practice: 'In your local test app, register two test accounts. Verify that Account B is forbidden from reading or altering private records owned by Account A.',
    quiz: {
      question: 'What is the primary control to prevent users from accessing objects owned by others?',
      options: [
        'Hiding navigation buttons on client-side views.',
        'Validating object ownership and permissions on the server for each request.',
        'Using long, random alphanumeric object identifiers.',
      ],
      explanation: 'Authorization decisions must be evaluated on the server side on every operation.',
    },
  },
  'web-input-validation': {
    title: 'Input Validation and Output Encoding',
    summary: 'Separate business rule validation from how data is rendered across contexts.',
    objective: 'Apply allowlist validation, canonicalization, and contextual output encoding.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Validation verifies that user input adheres to strict business rules (length, charset, structure). Enforce validation on the server using an explicit allowlist, reject oversized payloads, and normalize values before evaluation.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Output encoding depends on the rendering context: HTML body, attributes, JavaScript blocks, and URLs require distinct escaping rules. Use safe templating engines that escape data by default.'],
      },
    ],
    practice: 'Build a practice form with bounded input lengths. Test edge cases with null bytes, extreme string lengths, and special characters without submitting to production systems.',
    quiz: {
      question: 'What is the most reliable way to safely display user-supplied text in HTML?',
      options: [
        'Blacklisting select dangerous HTML keywords.',
        'Relying solely on client-side JavaScript form validation.',
        'Applying context-aware output encoding and using safe DOM APIs like textContent.',
      ],
      explanation: 'Contextual encoding prevents input from being misinterpreted as executable code.',
    },
  },
  'web-sqli': {
    title: 'SQL Injection and Parameterized Queries',
    summary: 'Learn why parameterized queries and prepared statements safeguard database queries.',
    objective: 'Differentiate between raw string concatenation and parameterized SQL queries.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['SQL injection occurs when untrusted user input is concatenated directly into SQL command strings. Parameterization transmits query structure and parameter values separately, ensuring input is treated solely as data.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Always use parameterized queries or trusted ORMs. Adhere to least privilege for database accounts and handle database exceptions without exposing query syntax or table structures.'],
      },
    ],
    practice: 'Inspect sample code snippets, locate dynamic SQL concatenations, and refactor them into parameterized prepared statements.',
    quiz: {
      question: 'Why do parameterized queries effectively eliminate SQL injection vulnerabilities?',
      options: [
        'User parameters are treated strictly as data, separate from the SQL command structure.',
        'The database engine automatically removes all punctuation characters.',
        'The database rejects all queries coming from regular user roles.',
      ],
      explanation: 'Parameters separate query instructions from parameters, preventing data from altering SQL execution.',
    },
  },
  'web-xss': {
    title: 'Cross-Site Scripting (XSS) Defenses',
    summary: 'Understand how unescaped user data can execute unauthorized scripts in browser contexts.',
    objective: 'Identify Stored, Reflected, and DOM-based XSS and apply modern mitigations.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['XSS happens when untrusted user data is executed by a browser as code. Stored XSS is persisted in the database; Reflected returns immediately in responses; DOM-based stems from unsafe client-side JavaScript sinks.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Use secure DOM APIs like textContent. Deploy a robust Content Security Policy (CSP) with nonce-based script loading as defense-in-depth, alongside contextual output encoding.'],
      },
    ],
    practice: 'Create a local test page that accepts user strings and renders them safely using textContent, confirming angle brackets are not rendered as HTML elements.',
    quiz: {
      question: 'Which DOM API safely sets user text without risking HTML/script injection?',
      options: [
        'Assigning directly to element.innerHTML.',
        'Using element.textContent.',
        'Serializing input into document.location.hash.',
      ],
      explanation: 'textContent assigns the value as pure text rather than parsing it as markup or scripts.',
    },
  },
  'web-csrf': {
    title: 'Cross-Site Request Forgery (CSRF) & State Changes',
    summary: 'Mitigate unauthorized actions triggered using authenticated ambient browser sessions.',
    objective: 'Implement anti-CSRF tokens, SameSite cookies, and Origin/Referer verification.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['CSRF abuses the browser’s behavior of automatically attaching stored cookies to cross-origin requests, tricking an authenticated victim into unknowingly triggering state-altering actions.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Use unique, cryptographically random CSRF tokens bound to user sessions. Configure cookies with SameSite=Lax or SameSite=Strict, verify Origin headers, and never use HTTP GET for mutations.'],
      },
    ],
    practice: 'Draft a sequence diagram for a fund transfer form showing where the CSRF token is generated, transmitted, and verified on the server.',
    quiz: {
      question: 'Which defense prevents browsers from sending session cookies on cross-site requests?',
      options: [
        'SameSite cookie attribute (Strict or Lax).',
        'Enabling browser autocomplete on inputs.',
        'Converting POST requests into GET requests.',
      ],
      explanation: 'The SameSite cookie attribute controls whether cookies are sent with cross-site requests.',
    },
  },
  'web-auth-sessions': {
    title: 'Authentication, Sessions, and Account Recovery',
    summary: 'Safeguard user account lifecycles from sign-in to revocation.',
    objective: 'Implement modern password hashing, secure session tokens, and rate limiting.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Authentication establishes caller identity. Store passwords using adaptive key derivation functions (Argon2id, bcrypt). Issue cryptographically random session tokens with rotation upon privilege elevation.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Mark cookies with Secure, HttpOnly, and SameSite attributes. Implement short expiration windows, single-use password reset tokens, and multi-factor authentication for sensitive actions.'],
      },
    ],
    practice: 'Audit session cookies on a local test deployment and confirm that Secure and HttpOnly flags are active.',
    quiz: {
      question: 'Why should session cookies always specify the HttpOnly attribute?',
      options: [
        'It prevents client-side scripts from reading session tokens during XSS attacks.',
        'It makes network transfers twice as fast.',
        'It forces users to change passwords every week.',
      ],
      explanation: 'HttpOnly prevents client-side JavaScript access via document.cookie, mitigating session theft via XSS.',
    },
  },
  'web-files-ssrf': {
    title: 'File Uploads and Server-Side Request Forgery',
    summary: 'Audit high-risk endpoints accepting uploads or external URLs.',
    objective: 'Validate file signatures, randomize stored filenames, and restrict outbound server requests.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: [
          'File extensions do not guarantee content safety. Malicious uploads can lead to remote code execution. Similarly, fetching arbitrary URLs from server contexts can expose internal networks via SSRF.',
          'Treat the original filename, declared MIME type, and metadata as untrusted. Enforce file-size and count limits before expensive processing, then validate the decoded content with a parser appropriate to the allowed format.',
        ],
      },
      {
        title: 'Secure Implementation',
        paragraphs: [
          'Store uploaded files outside the web root, inspect magic bytes, generate random filenames, and serve via separate static domains. For URL fetchers, enforce strict destination domain allowlists.',
          'Resolve and validate destinations at connection time, repeat checks after redirects, block private and link-local ranges, and cap response size and duration. These controls reduce DNS-rebinding and redirect-based bypasses.',
        ],
      },
    ],
    practice: 'Define validation rules for avatar uploads: maximum size (2MB), MIME-type verification, and isolated cloud bucket storage.',
    quiz: {
      question: 'What is the primary danger when an application fetches URLs supplied by untrusted users?',
      options: [
        'Server-Side Request Forgery (SSRF) accessing internal microservices or metadata APIs.',
        'Excessive hard drive storage usage on the user’s device.',
        'Browsers crashing when loading PNG images.',
      ],
      explanation: 'SSRF allows attackers to abuse the server as an internal proxy to query non-public systems.',
    },
  },
  'web-api-security': {
    title: 'API Security, Schemas, and Rate Limiting',
    summary: 'Build robust endpoints enforcing schema validation and throttling.',
    objective: 'Enforce JSON schema validation, object-level authorization, and rate limiting.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Mobile and SPA apps rely heavily on REST or GraphQL APIs. Because client-side code can be inspected and altered, server-side APIs must independently authenticate and authorize every single operation.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Validate input schemas strictly, drop unexpected fields to prevent mass assignment, and enforce rate limits based on IP and authenticated user identity.'],
      },
    ],
    practice: 'Draft an OpenAPI specification for a profile endpoint, explicitly defining allowed fields, types, and status codes.',
    quiz: {
      question: 'Why is client-side field validation alone insufficient for API endpoints?',
      options: [
        'Attackers can bypass client interfaces and send arbitrary HTTP requests directly to APIs.',
        'Client-side validation increases server network bandwidth.',
        'JSON format is not supported by mobile operating systems.',
      ],
      explanation: 'APIs can be called directly via curl, scripts, or proxies without using client UI checks.',
    },
  },
  'web-config-dependencies': {
    title: 'Security Configuration and Dependency Auditing',
    summary: 'Reduce exposure from hardcoded secrets, misconfigured headers, and outdated packages.',
    objective: 'Audit supply chain dependencies and enforce secure configuration baselines.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Modern applications rely on dozens of third-party packages. Vulnerable dependencies or exposed development secrets in version control represent common initial access vectors.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Lock dependency versions, run automated vulnerability scans (npm audit, Snyk), and manage secrets through environment variables or dedicated secret vaults.'],
      },
    ],
    practice: 'Inspect package.json and lockfiles in a practice project to verify that known vulnerability warnings are addressed.',
    quiz: {
      question: 'Where should production API keys and database credentials be stored?',
      options: [
        'In environment variables or managed secrets managers, never in client source code.',
        'Hardcoded directly into front-end JavaScript bundles.',
        'Stored in public GitHub repositories for team access.',
      ],
      explanation: 'Source code in client bundles or public repositories can be extracted by any user or scraper.',
    },
  },
  'web-test-report': {
    title: 'Vulnerability Testing and Security Reporting',
    summary: 'Transform security findings into clear, reproducible remediation reports.',
    objective: 'Structure actionable vulnerability reports with reproduction steps and CVSS severity.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Responsible security testing requires explicit authorization and documented scope. A high-quality report clearly communicates business impact, reproduction steps, and concrete fixes.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Detail prerequisite conditions, minimal reproducible proof of concept, affected components, and recommended remediation without exposing real user data.'],
      },
    ],
    practice: 'Write a one-page sample vulnerability advisory for an IDOR finding in a lab environment.',
    quiz: {
      question: 'What is the most critical element of a professional security vulnerability report?',
      options: [
        'Clear, minimal reproduction steps with documented business impact and remediation advice.',
        'Sensational headlines and public disclosure before vendor patching.',
        'Exploit scripts designed to disrupt live production services.',
      ],
      explanation: 'Actionable reproduction steps and business impact enable engineering teams to verify and fix flaws.',
    },
  },

  // --- Crypto (11) ---
  'crypto-foundations': {
    title: 'Cryptography Goals and Core Terminology',
    summary: 'Distinguish confidentiality, integrity, authenticity, and non-repudiation.',
    objective: 'Select appropriate cryptographic primitives based on specific security requirements.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Cryptography provides four primary security properties: confidentiality (encryption), integrity (hashes), authenticity (MACs/signatures), and non-repudiation. Encoding is not encryption; modern algorithms fail if modes, keys, or nonces are improperly configured.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Avoid inventing custom cryptographic algorithms. Use standard, peer-reviewed libraries (libsodium, WebCrypto, OpenSSL) and maintain separation between key generation, storage, and usage.'],
      },
    ],
    practice: 'Classify four sample requirements: hiding backup contents, detecting file tampering, authenticating API calls, and signing software releases.',
    quiz: {
      question: 'What is the fundamental difference between Base64 encoding and AES encryption?',
      options: [
        'Base64 is a reversible representation without a key; AES requires a secret key for security.',
        'Base64 is stronger because it uses alphabetic characters.',
        'AES does not protect data confidentiality.',
      ],
      explanation: 'Encoding merely changes data representation, whereas encryption secures confidentiality using a secret key.',
    },
  },
  'crypto-encoding-hash': {
    title: 'Encoding, Cryptographic Hashes, and Checksums',
    summary: 'Understand pre-image resistance and collision resistance in hash functions.',
    objective: 'Differentiate simple checksums (CRC32) from cryptographic hashes (SHA-256, SHA-3).',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Checksums like CRC32 detect accidental transmission errors but provide zero defense against deliberate tampering. Cryptographic hash functions guarantee pre-image resistance and collision resistance.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Never use MD5 or SHA-1 for digital signatures or security validation. Adopt SHA-256, SHA-512, or SHA-3 for integrity verification, and HMAC when authenticity is required.'],
      },
    ],
    practice: 'Compute the SHA-256 checksum of a test file. Make a 1-byte alteration and observe the dramatic avalanche effect.',
    quiz: {
      question: 'Why is MD5 considered unsafe for digital certificates and signatures?',
      options: [
        'Practical collision attacks allow attackers to generate two distinct files with identical MD5 hashes.',
        'MD5 output strings are too short to display on modern screens.',
        'MD5 requires internet connectivity to calculate hashes.',
      ],
      explanation: 'Demonstrated hash collisions allow forgery of digital signatures without detection.',
    },
  },
  'crypto-symmetric': {
    title: 'Symmetric Encryption and Authenticated Modes (AEAD)',
    summary: 'Protect confidential data using AES-GCM and ChaCha20-Poly1305.',
    objective: 'Explain why modern systems mandate Authenticated Encryption with Associated Data (AEAD).',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Symmetric encryption uses the same key for encryption and decryption. Legacy modes like CBC or ECB are vulnerable to padding oracle and bit-flipping attacks unless paired with authenticated encryption.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Always use AEAD ciphers such as AES-256-GCM or ChaCha20-Poly1305. Never reuse an initialization vector (IV) or nonce with the same key, as doing so completely destroys encryption confidentiality.'],
      },
    ],
    practice: 'Inspect sample encryption code. Confirm that AES-GCM generates an authentication tag that is verified before plaintext decryption.',
    quiz: {
      question: 'Why is AES-GCM preferred over unauthenticated AES-CBC?',
      options: [
        'AES-GCM simultaneously guarantees both data confidentiality and ciphertext integrity.',
        'AES-GCM does not require a secret key.',
        'AES-CBC cannot encrypt files larger than 1 megabyte.',
      ],
      explanation: 'AEAD modes prevent bit-flipping and padding oracle attacks by validating an cryptographic authentication tag.',
    },
  },
  'crypto-key-management': {
    title: 'Key Management and Secure Storage',
    summary: 'Protect the cryptographic lifecycle from key generation to rotation and disposal.',
    objective: 'Store cryptographic keys securely using HSMs, KMS, and hardware enclaves.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: [
          'An algorithm is only as secure as its key storage. Storing keys in plain application files or source code repositories completely negates any cryptographic benefit.',
          'Separate key material from encrypted data and application releases. Grant each service only the operations it needs, and audit key use without placing secret values in logs.',
        ],
      },
      {
        title: 'Secure Implementation',
        paragraphs: [
          'Use dedicated Key Management Systems (AWS KMS, Google Cloud KMS, Vault) or hardware enclaves (iOS Secure Enclave, Android Keystore). Establish clear key rotation and revocation policies.',
          'Plan recovery and compromise procedures before a rotation: determine how old data will be re-encrypted, how backups remain readable, and when retired key versions can be destroyed.',
        ],
      },
    ],
    practice: 'Review how expo-secure-store uses native hardware keychains (Keystore on Android, Keychain on iOS) to store tokens.',
    quiz: {
      question: 'Where should mobile app encryption keys be safeguarded on physical devices?',
      options: [
        'Hardware-backed keystores (iOS Keychain / Android Keystore), never in AsyncStorage plain text.',
        'In public root directories of the internal SD card.',
        'Hardcoded as constant strings inside source code files.',
      ],
      explanation: 'Hardware-backed keystores use hardware-isolated security modules to prevent unauthorized extraction.',
    },
  },
  'crypto-public-key': {
    title: 'Asymmetric Cryptography and Key Pairs',
    summary: 'Understand public-private key mathematics, RSA, and Elliptic Curves.',
    objective: 'Explain encryption with public keys and decryption with private keys.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Asymmetric cryptography generates mathematical key pairs: a public key shared freely, and a private key kept strictly confidential. Public keys encrypt data or verify signatures; private keys decrypt or sign.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Modern protocols prefer Elliptic Curve Cryptography (ECDSA, Ed25519) over large RSA keys for improved computational performance and equivalent or superior cryptographic strength.'],
      },
    ],
    practice: 'Generate an Ed25519 key pair using SSH or OpenSSL and inspect the distinct public and private components.',
    quiz: {
      question: 'In asymmetric key pairs, which key must remain strictly private to the owner?',
      options: [
        'The private key, used for decrypting incoming messages and creating digital signatures.',
        'The public key, distributed to all communication partners.',
        'Both keys must be distributed publicly.',
      ],
      explanation: 'Compromise of the private key allows adversaries to decrypt data and impersonate the owner.',
    },
  },
  'crypto-rsa-signatures': {
    title: 'Digital Signatures, RSA, and Trust Chains',
    summary: 'Verify software authenticity and identity using cryptographic signatures.',
    objective: 'Explain how hashing combined with private key signing guarantees authenticity.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['A digital signature is created by hashing a message and encrypting the hash with the signer’s private key. Anyone with the public key can verify the signature and detect unauthorized tampering.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Use RSA-PSS padding or Ed25519. Avoid raw (textbook) RSA signatures, which are vulnerable to mathematical manipulation and existential forgery attacks.'],
      },
    ],
    practice: 'Sign a Git commit or release file with a GPG/SSH key, then verify the signature against the verified public key.',
    quiz: {
      question: 'What does a valid digital signature mathematically prove to the recipient?',
      options: [
        'The message originated from the private key holder and has not been altered since signing.',
        'The message is encrypted and hidden from eavesdroppers.',
        'The message transmission completed in under 5 milliseconds.',
      ],
      explanation: 'Digital signatures provide authentication and non-repudiation, not confidentiality.',
    },
  },
  'crypto-randomness': {
    title: 'Cryptographic Randomness, Nonces, and Salts',
    summary: 'Generate unpredictable entropy for cryptographic keys and tokens.',
    objective: 'Differentiate pseudo-random generators (Math.random) from CSPRNGs (crypto.getRandomValues).',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Standard pseudo-random number generators (PRNGs) like Math.random() or rand() are predictable and must NEVER be used for security-critical values such as session IDs, salts, or keys.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Always query Cryptographically Secure Pseudo-Random Number Generators (CSPRNGs) backed by operating system entropy (/dev/urandom, CryptGenRandom, WebCrypto getRandomValues).'],
      },
    ],
    practice: 'Audit token generation in an auth flow to ensure it uses expo-crypto or crypto.randomUUID() rather than Math.random().',
    quiz: {
      question: 'Why is JavaScript Math.random() strictly prohibited for session tokens and password salts?',
      options: [
        'Its internal state can be reconstructed, allowing attackers to predict future generated tokens.',
        'Math.random() only outputs negative integers.',
        'Math.random() generates network traffic that slows down rendering.',
      ],
      explanation: 'PRNG algorithms are deterministic and lack the unpredictability of operating system entropy.',
    },
  },
  'crypto-passwords': {
    title: 'Password Hashing and Key Derivation Functions',
    summary: 'Protect stored credentials using slow, memory-hard hashing algorithms.',
    objective: 'Implement Argon2id, bcrypt, or scrypt with unique cryptographic salts.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Fast hash algorithms like SHA-256 or MD5 are catastrophic for passwords because modern GPUs can compute billions of guesses per second. Password hashing must be computationally intensive and memory-hard.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Use Argon2id, bcrypt, or PBKDF2 with high iteration counts and unique salts per user. Salting neutralizes precomputed rainbow table attacks.'],
      },
    ],
    practice: 'Compare execution time: compute a SHA-256 hash versus a bcrypt hash with work factor 12.',
    quiz: {
      question: 'What is the primary defensive purpose of a per-user cryptographic salt?',
      options: [
        'It prevents attackers from using precomputed rainbow tables across multiple user accounts.',
        'It automatically sends an email confirmation when users log in.',
        'It compresses the password so it fits into database columns.',
      ],
      explanation: 'Salts guarantee that identical passwords result in completely unique hash digests.',
    },
  },
  'crypto-tls': {
    title: 'TLS Protocols and Certificate Validation',
    summary: 'Secure transport layer data between mobile clients and API servers.',
    objective: 'Explain TLS handshakes, certificate authority chains, and certificate pinning.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Transport Layer Security (TLS 1.3) establishes an encrypted, authenticated session between client and server. Validating certificate authority chains prevents Man-in-the-Middle (MITM) inspection.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Enforce TLS 1.3, disable deprecated cipher suites (RC4, 3DES), enforce strict hostname verification, and consider certificate pinning for high-security mobile applications.'],
      },
    ],
    practice: 'Inspect SSL/TLS certificate details of an API endpoint in your browser, verifying the root CA and intermediate trust chain.',
    quiz: {
      question: 'What attack does strict TLS certificate chain validation prevent?',
      options: [
        'Man-in-the-Middle (MITM) attacks intercepting or tampering with network traffic.',
        'Denial of Service attacks against local routers.',
        'Physical theft of the mobile handset.',
      ],
      explanation: 'Verifying trusted root CAs prevents rogue proxy certificates from intercepting encrypted communication.',
    },
  },
  'crypto-misuse': {
    title: 'Common Cryptographic Vulnerabilities and Flaws',
    summary: 'Avoid common pitfalls: ECB mode, nonce reuse, and hardcoded secrets.',
    objective: 'Identify and remediate textbook cryptographic vulnerabilities.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Cryptographic failures rarely stem from breaking mathematical algorithms; they almost always arise from flawed implementation (ECB mode revealing data patterns, static IVs, or custom padding).'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Never invent your own cryptographic protocol. Review code against OWASP Cryptographic Failures guidelines and use automated static analysis tools to catch hardcoded keys.'],
      },
    ],
    practice: 'Review the classic ECB penguin visualization to understand how lack of randomization leaks image structure.',
    quiz: {
      question: 'Why does Electronic Codebook (ECB) mode fail to provide confidentiality for structured data?',
      options: [
        'Identical plaintext blocks produce identical ciphertext blocks, preserving visual or structural patterns.',
        'ECB mode requires supercomputers to compute.',
        'ECB mode only supports 8-bit keys.',
      ],
      explanation: 'Deterministic block-by-block encryption without an IV leaks patterns in the encrypted output.',
    },
  },
  'crypto-ctf': {
    title: 'Responsible Cryptography in CTF Challenges',
    summary: 'Analyze cryptographic puzzles and learn through hands-on lab challenges.',
    objective: 'Solve modular arithmetic, RSA weakness, and XOR challenges in authorized lab environments.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Capture The Flag (CTF) challenges teach practical cryptanalysis: small RSA public exponents (e=3), reused XOR one-time pads, and weak random number seeds. Always practice exclusively in authorized CTFs.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Understanding how flawed parameters break encryption helps engineers choose secure configurations in production systems.'],
      },
    ],
    practice: 'In a local CTF lab, demonstrate how reusing a single one-time pad key across two messages allows recovering both plaintexts.',
    quiz: {
      question: 'What fatal flaw occurs when a one-time pad key is reused across two different messages?',
      options: [
        'XORing the two ciphertexts cancels out the key and yields the XOR of both plaintexts.',
        'The server hardware immediately overheats.',
        'The key becomes completely random and impossible to decrypt.',
      ],
      explanation: 'C1 ⊕ C2 = P1 ⊕ P2, exposing statistical language patterns and allowing plaintext recovery.',
    },
  },

  // --- Forensics (11) ---
  'forensics-ethics': {
    title: 'Forensics Ethics, Scope, and Evidence Handling',
    summary: 'Conduct investigations with proper authorization, documented scope, and chain of custody.',
    objective: 'Understand legal authorization, scope limitations, and evidence integrity principles.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Digital forensics must always be conducted under legal authority and defined scope. Accessing systems outside authorized boundaries constitutes unauthorized access.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Document every investigative action, maintain continuous chain of custody logs, and compute cryptographic hashes immediately upon evidence acquisition.'],
      },
    ],
    practice: 'Draft a chain of custody evidence intake form documenting date, custodian, serial number, and SHA-256 hash.',
    quiz: {
      question: 'Why must cryptographic hashes be generated immediately when acquiring digital evidence?',
      options: [
        'To mathematically prove that evidence has remained untampered throughout the investigation.',
        'To compress disk images for faster email transmission.',
        'To speed up CPU processing during string searches.',
      ],
      explanation: 'Matching hash digests prove that evidence copies are bit-for-bit identical to the original media.',
    },
  },
  'forensics-preservation': {
    title: 'Evidence Acquisition and Preservation',
    summary: 'Create bit-stream forensically sound copies using hardware write blockers.',
    objective: 'Differentiate logical copies from bit-stream forensic images (E01, RAW).',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: [
          'Standard file copying alters metadata (access timestamps) and misses deleted or unallocated sectors. Forensic imaging copies every single sector bit-by-bit.',
          'Record the source identifier, device condition, time zone, tool and version, operator, and start/end times. On a live incident, agree with the incident lead on whether volatile evidence must be collected first.',
        ],
      },
      {
        title: 'Secure Implementation',
        paragraphs: [
          'Always use hardware or software write-blockers before connecting suspect media, and perform all investigative analysis exclusively on verified forensic copies.',
          'Hash the acquired image and its verified copy, then record each transfer and custodian. Matching hashes show that two copies are bit-for-bit equal; they do not by themselves prove who created the evidence or that the collection was complete.',
        ],
      },
    ],
    practice: 'Inspect write-blocking procedures and explain why mounting suspect drives in read-write mode corrupts evidence.',
    quiz: {
      question: 'What is the purpose of a hardware write-blocker in forensic acquisition?',
      options: [
        'It intercepts and blocks all write commands, ensuring the suspect drive cannot be modified.',
        'It recovers deleted files automatically.',
        'It encrypts the destination drive with AES-GCM.',
      ],
      explanation: 'Write blockers prevent the operating system from modifying access times or altering disk contents.',
    },
  },
  'forensics-filesystems': {
    title: 'File Systems, Metadata, and Artifact Recovery',
    summary: 'Recover deleted files and parse filesystem structures (NTFS, ext4, APFS).',
    objective: 'Understand master file tables, inodes, deleted data carving, and timestamp anomalies.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['When a file is deleted, the filesystem typically only marks the index record as available; actual file content remains in unallocated clusters until overwritten.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Analyze NTFS $MFT records, ext4 inodes, and file slack space to reconstruct file lifecycles and detect timestamp tampering (timestomping).'],
      },
    ],
    practice: 'Use a forensic tool (The Sleuth Kit / Autopsy) in a lab environment to inspect unallocated space for deleted documents.',
    quiz: {
      question: 'What happens to file data immediately following standard operating system deletion?',
      options: [
        'The filesystem marks the cluster pointers as unallocated; data remains until overwritten.',
        'The storage sectors are immediately filled with zeros.',
        'The hard drive firmware permanently destroys the sector.',
      ],
      explanation: 'Deletion frees pointer records; file carving tools can recover contents from unallocated space.',
    },
  },
  'forensics-timeline': {
    title: 'Timeline Reconstruction and Event Correlation',
    summary: 'Build chronological incident narratives from multiple forensic artifacts.',
    objective: 'Reconstruct timelines using filesystem MACB timestamps and system logs.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Individual artifacts gain meaning when placed in chronological context. Correlating filesystem timestamps with network and application logs reveals attack sequences.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Normalize all event timestamps to UTC to avoid timezone confusion, and verify clock drift across distributed source systems.'],
      },
    ],
    practice: 'Create a mini-timeline correlating user login, file download, and registry modification events in a sample lab incident.',
    quiz: {
      question: 'Why should all timestamps be converted to Coordinated Universal Time (UTC) during analysis?',
      options: [
        'To establish a consistent, reliable chronological order across systems located in different time zones.',
        'Because local time formats are not supported by spreadsheets.',
        'To automatically disguise confidential investigator identities.',
      ],
      explanation: 'UTC normalization prevents misinterpreting event sequences due to daylight saving or regional offsets.',
    },
  },
  'forensics-logs': {
    title: 'System and Application Log Analysis',
    summary: 'Investigate security events using Windows Event Logs, Syslog, and web access logs.',
    objective: 'Detect unauthorized access, privilege escalation, and lateral movement in logs.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Logs record historical activity across operating systems and services. Attackers frequently attempt to clear or tamper with local logs to conceal their presence.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Stream logs in real time to centralized, write-once SIEM solutions. Key events include Event ID 4624 (Logon), 4688 (Process Creation), and authentication failures.'],
      },
    ],
    practice: 'Filter a sample Windows security log to identify failed logon spikes followed by successful admin logons.',
    quiz: {
      question: 'Which Windows Security Event ID signals a successful account logon?',
      options: [
        'Event ID 4624.',
        'Event ID 1102.',
        'Event ID 7045.',
      ],
      explanation: 'Event ID 4624 indicates an account was successfully logged on, documenting logon type and caller IP.',
    },
  },
  'forensics-hashes': {
    title: 'Hashes, Integrity Verification, and Evidence Manifests',
    summary: 'Produce repeatable proof of evidence integrity throughout forensic lifecycles.',
    objective: 'Generate and verify evidence manifests using SHA-256 digests.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Any change to digital evidence compromises its legal admissibility. Generating cryptographic hashes at every handover verifies evidence integrity.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Maintain comprehensive evidence manifests documenting file sizes, acquisition timestamps, hardware serials, and cryptographic hash verification logs.'],
      },
    ],
    practice: 'Write a script to generate a CSV manifest of files in an evidence folder with corresponding SHA-256 hashes.',
    quiz: {
      question: 'What does a mismatched SHA-256 hash indicate when reopening a forensic disk image?',
      options: [
        'The file content has been altered or corrupted since the initial acquisition.',
        'The file was created on a different operating system.',
        'The investigator used the wrong password to log in.',
      ],
      explanation: 'Cryptographic hash functions are deterministic; any modification yields a completely different digest.',
    },
  },
  'forensics-memory': {
    title: 'Memory Forensics and Volatile Data Analysis',
    summary: 'Extract running processes, network connections, and injected code from RAM dumps.',
    objective: 'Analyze volatile RAM using Volatility and detect in-memory malware artifacts.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Volatile data is lost when a computer is powered off. Active malware, decrypted encryption keys, and network sockets often exist solely in RAM.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Follow the Order of Volatility: capture RAM first before powering off or taking disk images. Analyze process trees, hidden threads, and unmapped executable memory.'],
      },
    ],
    practice: 'Inspect a Volatility command output listing active network sockets and hidden process parents.',
    quiz: {
      question: 'According to RFC 3227, why must physical RAM be acquired before powering down a machine?',
      options: [
        'RAM is volatile; all resident data, active connections, and in-memory malware are lost on power loss.',
        'RAM contains physical hard drive sector backup copies.',
        'Powering down damages the CPU permanently.',
      ],
      explanation: 'Volatile system memory loses all contents when power is disconnected.',
    },
  },
  'forensics-endpoints': {
    title: 'Endpoint Artifacts and User Activity Forensics',
    summary: 'Investigate user execution history via Prefetch, Shimcache, Amcache, and LNK files.',
    objective: 'Reconstruct evidence of program execution on suspect endpoints.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Operating systems track program execution for performance optimization. Forensic examiners leverage these artifacts to prove whether an attacker executed malware.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Parse Windows Prefetch (.pf), UserAssist registry keys, and Jump Lists to establish exact program execution times and file paths.'],
      },
    ],
    practice: 'Inspect a Prefetch file to extract the application name, execution count, and last run timestamp.',
    quiz: {
      question: 'What investigative evidence does a Windows Prefetch file primarily provide?',
      options: [
        'Proof of program execution, execution count, and associated file references.',
        'Full decrypted contents of incoming email attachments.',
        'The user’s Wi-Fi network password.',
      ],
      explanation: 'Prefetch files confirm that an executable ran on the system, including last execution timestamps.',
    },
  },
  'forensics-network': {
    title: 'Network Forensics and Packet Capture Analysis',
    summary: 'Investigate network intrusion alerts using Wireshark and PCAP analysis.',
    objective: 'Reconstruct sessions, identify command and control channels, and carve data streams.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Network forensics analyzes data packets captured in transit. It reveals external IP addresses, DNS queries, data exfiltration, and lateral movement between hosts.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Filter captures using Berkeley Packet Filters (BPF). Reconstruct TCP streams, extract transmitted files, and inspect DNS query anomalies (DNS tunneling).'],
      },
    ],
    practice: 'Open a sample PCAP file in Wireshark, filter for suspicious HTTP POST requests, and export the uploaded file artifact.',
    quiz: {
      question: 'What does a high volume of unusually long DNS TXT queries often indicate in network captures?',
      options: [
        'DNS tunneling used for command & control (C2) or data exfiltration.',
        'A normal operating system software update.',
        'High-speed video streaming.',
      ],
      explanation: 'Attackers encode stolen data inside DNS queries and responses to bypass egress firewall restrictions.',
    },
  },
  'forensics-malware-triage': {
    title: 'Malware Triage and Suspicious File Inspection',
    summary: 'Analyze suspicious files safely using static and dynamic sandboxing techniques.',
    objective: 'Inspect file hashes, strings, import tables, and sandbox execution behavior.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Malware triage quickly determines whether an unfamiliar file is malicious, its capabilities, and its network indicators without undertaking full reverse engineering.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Always analyze suspicious files in isolated, air-gapped virtual sandboxes. Extract embedded strings, examine PE headers, and query VirusTotal hash reputations.'],
      },
    ],
    practice: 'Run strings and PE header inspection on a benign test executable to view imported DLL functions.',
    quiz: {
      question: 'Where must suspicious binary executables be executed for dynamic analysis?',
      options: [
        'In an isolated, monitored virtual machine sandbox with network isolation.',
        'Directly on production database servers.',
        'On an administrator’s primary workstation.',
      ],
      explanation: 'Sandboxes isolate execution to prevent malware from infecting host networks.',
    },
  },
  'forensics-report': {
    title: 'Forensic Investigation Reporting and Presentation',
    summary: 'Document factual findings, analysis methodology, and expert testimony standards.',
    objective: 'Write defensible forensic reports suitable for leadership and legal proceedings.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['A forensic report must distinguish documented facts from investigator hypotheses. Conclusions must be objectively supported by verifiable digital evidence.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Include executive summaries for decision makers, detailed technical methodology for peer review, and annexes containing verified hashes and artifact locations.'],
      },
    ],
    practice: 'Structure an executive summary for an investigation report explaining initial compromise, impacted systems, and containment actions.',
    quiz: {
      question: 'What is the most essential principle when formulating conclusions in a formal forensic report?',
      options: [
        'Conclusions must be directly supported by verified, documented digital artifacts, clearly separating facts from opinions.',
        'Investigators should guess attacker motivations without evidence.',
        'Reports should omit technical hashes to keep documents short.',
      ],
      explanation: 'Forensic reports must be objective, repeatable, and grounded in verifiable evidence.',
    },
  },

  // --- NetworkSec (11) ---
  'network-models': {
    title: 'Network Models, TCP/IP, and OSI Architecture',
    summary: 'Understand protocols across the physical, transport, and application layers.',
    objective: 'Map network communications across OSI and TCP/IP protocol layers.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Network communication relies on layered abstraction. The TCP/IP model organizes protocols into Network Interface, Internet (IP), Transport (TCP/UDP), and Application layers.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Security controls must operate at appropriate layers: MAC filtering at L2, firewall rules at L3/L4, TLS at L5/L6, and Web Application Firewalls (WAF) at L7.'],
      },
    ],
    practice: 'Trace the encapsulation journey of an HTTP request as it receives TCP, IP, and Ethernet frame headers.',
    quiz: {
      question: 'At which OSI layer does the TCP protocol establish reliable three-way handshakes?',
      options: [
        'Layer 4 (Transport Layer).',
        'Layer 2 (Data Link Layer).',
        'Layer 7 (Application Layer).',
      ],
      explanation: 'TCP operates at Layer 4, providing flow control, reliability, and connection state.',
    },
  },
  'network-l2-routing': {
    title: 'Ethernet, Subnets, and IP Routing',
    summary: 'Understand packet forwarding, CIDR subnetting, and Layer 2 broadcast domains.',
    objective: 'Calculate CIDR subnets and trace routing decisions between network segments.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Switches forward frames using Layer 2 MAC addresses within broadcast domains; routers inspect Layer 3 IP headers to forward packets across interconnected subnets.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Prevent ARP poisoning attacks with Dynamic ARP Inspection (DAI), and restrict subnet boundaries with Access Control Lists (ACLs).'],
      },
    ],
    practice: 'Calculate usable IP host ranges for a /24 subnet versus a /28 management subnet.',
    quiz: {
      question: 'What attack intercepts local network traffic by spoofing Layer 2 MAC-to-IP mappings?',
      options: [
        'ARP Spoofing / Poisoning.',
        'SQL Injection.',
        'Buffer Overflow.',
      ],
      explanation: 'ARP poisoning sends forged ARP replies to link the attacker’s MAC address with a gateway IP.',
    },
  },
  'network-dns': {
    title: 'DNS Architecture and Name Resolution Security',
    summary: 'Understand recursive resolution, DNS records, and DNSSEC protections.',
    objective: 'Explain DNS queries, record types (A, AAAA, MX, TXT), and DNS cache poisoning.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['DNS translates human-readable domain names into IP addresses. Unauthenticated DNS is vulnerable to cache poisoning, spoofing, and malicious redirection.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Deploy DNSSEC to cryptographically validate response authenticity. Use DNS-over-HTTPS (DoH) or DNS-over-TLS (DoT) to protect user query privacy from local network eavesdroppers.'],
      },
    ],
    practice: 'Query DNS records for a domain using dig or nslookup, inspecting A, AAAA, and TXT SPF/DMARC records.',
    quiz: {
      question: 'What security feature does DNSSEC add to domain name resolution?',
      options: [
        'Cryptographic digital signatures that verify DNS records originate from the authoritative zone and were not modified.',
        'Encryption that hides domain names from internet service providers.',
        'Faster connection speeds for web browsing.',
      ],
      explanation: 'DNSSEC validates record authenticity and integrity using cryptographic signatures.',
    },
  },
  'network-tls': {
    title: 'Transport Layer Security (TLS) and HTTPS',
    summary: 'Configure cipher suites, enforce HSTS, and inspect certificate authorities.',
    objective: 'Verify TLS configuration and prevent downgrade and certificate attacks.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['HTTPS encrypts web traffic using TLS. Modern standards require strong ephemeral key exchange (ECDHE) and authenticated encryption (AES-GCM, ChaCha20).'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Enforce HTTP Strict Transport Security (HSTS) with includeSubDomains, disable SSLv3 through TLS 1.1, and verify that certificate revocation lists (OCSP) are reachable.'],
      },
    ],
    practice: 'Audit a server’s TLS configuration using an online scanner (SSL Labs) or testssl.sh in a lab environment.',
    quiz: {
      question: 'What does the HTTP Strict Transport Security (HSTS) response header enforce?',
      options: [
        'It instructs browsers to automatically convert all future HTTP requests to HTTPS for that domain.',
        'It disables all cookies across the entire website.',
        'It restricts database query lengths on the backend.',
      ],
      explanation: 'HSTS prevents SSL-stripping MITM attacks by enforcing HTTPS connections directly in the browser.',
    },
  },
  'network-firewalls': {
    title: 'Firewalls and Access Control Rules',
    summary: 'Implement least-privilege packet filtering and stateful inspection.',
    objective: 'Construct stateful firewall rules based on source, destination, protocol, and port.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Firewalls monitor and control incoming and outgoing network traffic based on predetermined security rules. Stateful firewalls track active connection states (SYN, ESTABLISHED).'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Enforce a default-deny policy: drop all traffic unless explicitly permitted by an approved rule with documented business justification and regular review.'],
      },
    ],
    practice: 'Draft three minimal firewall rules for a web server: allow inbound HTTPS (443), allow SSH from management IP only, deny all other traffic.',
    quiz: {
      question: 'What is the standard best-practice default policy for firewall rule configuration?',
      options: [
        'Default Deny: block all incoming and outgoing traffic unless explicitly permitted.',
        'Default Allow: allow everything and block individual known bad IPs.',
        'Allow all traffic on weekends.',
      ],
      explanation: 'Default Deny guarantees that unmanaged or newly opened ports are protected by default.',
    },
  },
  'network-segmentation': {
    title: 'Network Segmentation and Zero Trust Architecture',
    summary: 'Isolate sensitive workloads and limit attacker blast radiuses.',
    objective: 'Design segmented networks using VLANs, micro-segmentation, and Zero Trust principles.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Flat networks allow attackers who compromise a single workstation to move laterally to critical database servers without resistance. Segmentation isolates assets by security classification.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Implement VLANs with strict inter-VLAN routing firewalls. Adopt Zero Trust architecture: never trust based solely on network location; verify identity and device health continuously.'],
      },
    ],
    practice: 'Draft a segmented network diagram separating guest Wi-Fi, staff workstations, production servers, and management interfaces.',
    quiz: {
      question: 'What is the primary objective of network micro-segmentation?',
      options: [
        'To prevent lateral movement by restricting communication between workloads even within the same subnet.',
        'To increase internet download bandwidth for user workstations.',
        'To eliminate the need for endpoint antivirus software.',
      ],
      explanation: 'Micro-segmentation restricts east-west lateral movement if an attacker breaches the perimeter.',
    },
  },
  'network-packet-capture': {
    title: 'Packet Analysis with Wireshark',
    summary: 'Capture and diagnose network anomalies using packet capture tools.',
    objective: 'Apply Wireshark display filters and extract payloads from network streams.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Packet sniffing records raw network frames passing through a network interface. Analysis reveals protocol negotiations, errors, latency, and security anomalies.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Capturing network packets requires administrative authorization because packets can contain unencrypted credentials or sensitive communications.'],
      },
    ],
    practice: 'Apply Wireshark display filters to isolate DNS requests (dns) or failed TCP handshakes (tcp.flags.reset==1).',
    quiz: {
      question: 'Which Wireshark filter isolates DNS queries and responses in a packet capture?',
      options: [
        'dns',
        'http.status == 200',
        'ip.addr == 0.0.0.0',
      ],
      explanation: 'The "dns" filter displays all domain name resolution traffic.',
    },
  },
  'network-service-inventory': {
    title: 'Service Inventory and Authorized Port Scanning',
    summary: 'Discover exposed network assets and services using Nmap responsibly.',
    objective: 'Perform authorized port discovery scans and interpret service banners.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['You cannot defend what you do not know exists. Port scanning probes destination IP addresses to identify open listening ports and service versions.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Scanning external networks without permission is illegal and disruptive. Scan exclusively within defined scopes using low-impact timing flags in lab environments.'],
      },
    ],
    practice: 'Run an Nmap scan against localhost or a sandbox VM to identify open ports and service versions (nmap -sV 127.0.0.1).',
    quiz: {
      question: 'What information does an Nmap service detection scan (-sV) provide to an administrator?',
      options: [
        'The application name and version number running on open listening ports.',
        'The cleartext password of the server administrator.',
        'The physical GPS location of the server rack.',
      ],
      explanation: 'Service detection analyzes protocol banners to determine running server versions.',
    },
  },
  'network-monitoring': {
    title: 'Network Monitoring, IDS, and Alert Triage',
    summary: 'Detect intrusions in real time using Snort, Suricata, and Zeek.',
    objective: 'Differentiate signature-based from anomaly-based Intrusion Detection Systems.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Intrusion Detection Systems (IDS) inspect network traffic for known attack signatures or statistical anomalies. Alerts highlight suspicious patterns for human analyst triage.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Tune detection rules regularly to reduce false positives that cause alert fatigue. Correlate IDS alerts with host logs to confirm actual exploit success.'],
      },
    ],
    practice: 'Examine a conceptual Snort rule detecting port scans: alert tcp any any -> $HOME_NET any (flags:S; threshold: ...).',
    quiz: {
      question: 'What is the main difference between an IDS and an IPS?',
      options: [
        'An IDS alerts on detected threats; an IPS actively blocks or drops matching malicious packets in real time.',
        'An IDS operates on databases; an IPS operates on mobile phones.',
        'An IPS can only monitor outgoing web traffic.',
      ],
      explanation: 'Intrusion Prevention Systems (IPS) sit inline and actively terminate malicious network connections.',
    },
  },
  'network-wifi': {
    title: 'Wi-Fi Security and Edge Device Hardening',
    summary: 'Secure wireless access points, routers, and IoT devices.',
    objective: 'Deploy WPA3 encryption, guest isolation, and secure router configurations.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: ['Wireless signals propagate through physical walls. Weak encryption (WEP, WPA) allows nearby adversaries to capture frames and crack network passwords.'],
      },
      {
        title: 'Secure Implementation',
        paragraphs: ['Use WPA3-Personal or WPA3-Enterprise with 802.1X authentication. Disable WPS, segment IoT devices on separate VLANs, and update router firmware regularly.'],
      },
    ],
    practice: 'Audit your test router settings: confirm WPA3/WPA2-AES encryption, unique admin password, and disabled remote management.',
    quiz: {
      question: 'Which Wi-Fi security standard protects against offline dictionary attacks via Simultaneous Authentication of Equals (SAE)?',
      options: [
        'WPA3.',
        'WEP.',
        'WPA (TKIP).',
      ],
      explanation: 'WPA3 uses SAE to protect against passive eavesdropping and offline dictionary guessing attacks.',
    },
  },
  'network-incident': {
    title: 'Network Incident Response and Containment',
    summary: 'Coordinate triage, containment, and eradication during network compromises.',
    objective: 'Execute containment steps without destroying forensic evidence.',
    sections: [
      {
        title: 'Core Concept',
        paragraphs: [
          'When a network breach occurs, responders must act quickly to contain the spread while preserving evidence required to understand root causes.',
          'Validate the alert, identify the affected asset and owner, estimate business impact, and record confidence before making changes. Follow the organization’s authority and escalation path.',
        ],
      },
      {
        title: 'Secure Implementation',
        paragraphs: [
          'Isolate compromised subnets at the firewall level rather than immediately powering off servers. Preserve network flow logs, capture active sessions, and verify eradication before reconnecting.',
          'Use the narrowest approved containment that stops spread, preserve logs with their time zone and retention context, and monitor restored systems for recurrence. Document who approved each change and when recovery criteria were met.',
        ],
      },
    ],
    practice: 'Draft an incident response flowchart: from initial high-severity IDS alert to host isolation and post-incident review.',
    quiz: {
      question: 'What is the first priority when an active network breach is confirmed on an endpoint?',
      options: [
        'Isolate the host from the network to prevent lateral movement while preserving volatile memory.',
        'Immediately format the hard drive and reinstall the operating system.',
        'Publish the details on social media.',
      ],
      explanation: 'Network isolation stops attacker propagation while preserving volatile evidence for forensic analysis.',
    },
  },
  'web-capstone-review': {
    title: 'Capstone: Web Application Security Review',
    summary: 'Combine threat modeling, access controls, API validation, and remediation priorities in a review of a training app.',
    objective: 'Produce an evidence-based security review for an authorized lab app, from asset mapping to fix verification.',
    sections: [
      { title: '1. Set scope and map data flows', paragraphs: ['Use a local training app and test accounts. Record assets, user roles, sensitive data flows, key endpoints, and explicitly authorized actions.', 'Build a simple threat model with trust boundaries, actors, assets, and abuse cases. Keep scans within the authorized lab scope.'] },
      { title: '2. Check controls and evidence', paragraphs: ['Test access controls with two test accounts, validate API input boundaries, and review session behavior. Save sanitized requests and responses as evidence.', 'Separate reproducible observations from hypotheses. Prioritize findings by impact, likelihood, affected assets, and remediation effort.'] },
      { title: '3. Recommend and verify fixes', paragraphs: ['For each finding, describe impact, prerequisites, minimal reproduction steps, failed control, and a server-side fix.', 'Repeat the test after remediation, record pass/fail results, and state residual risk and review limitations.'] },
    ],
    practice: 'For a local training app, create a one-page threat model and a report with two sanitized findings. Include evidence before and after fixes and confirm the tests stayed in scope.',
    quiz: { question: 'What should you do before reviewing a web app in this capstone?', options: ['Confirm authorization and scope, then use the provided lab and test accounts.', 'Scan a similar-looking public domain for realism.', 'Test production services during peak hours to collect more data.'], explanation: 'Testing is limited to authorized assets. Sanitize evidence and verify findings after remediation.' },
  },
  'forensics-capstone-case': {
    title: 'Capstone: Digital Incident Investigation Workflow',
    summary: 'Simulate evidence intake and preservation through analysis, timeline construction, and reporting.',
    objective: 'Apply an auditable forensic workflow that preserves authorization, evidence integrity, and the distinction between facts and hypotheses.',
    sections: [
      { title: '1. Authorization and preservation', paragraphs: ['Use a synthetic disk image or a forensic dataset explicitly released for training. Record authority, evidence owner, time, media condition, and examiner.', 'Create a working copy, hash source and copy, and document every transfer. Stop if scope or provenance cannot be established.'] },
      { title: '2. Analyze and build a timeline', paragraphs: ['Collect relevant artifacts such as event logs, file metadata, and application records. Normalize time zones while preserving original timestamps and conversion methods.', 'Build a timeline from independent artifacts. Flag conflicts, data gaps, and confidence; timestamps alone do not prove causality.'] },
      { title: '3. Write reproducible conclusions', paragraphs: ['Link each conclusion to artifacts, hashes, methods, and steps another examiner can repeat.', 'State dataset limitations and distinguish observed facts, interpretation, and questions that remain unresolved.'] },
    ],
    practice: 'Using a training dataset, complete a chain-of-custody form, verify hashes, build a timeline from at least five artifacts, and write a concise report with limitations and confidence.',
    quiz: { question: 'What best supports an auditable forensic conclusion?', options: ['A conclusion based on the initial assumption without examination notes.', 'Verified artifacts, documented methods, and a clear separation of facts and interpretation.', 'A single timestamp without context or time-zone details.'], explanation: 'Evidence integrity, chain of custody, repeatable methods, and stated limitations let another examiner assess the conclusion.' },
  },
  'crypto-capstone-design': {
    title: 'Capstone: Review an Application Cryptography Design',
    summary: 'Evaluate protection needs, primitive selection, key lifecycle, and the limits of cryptography.',
    objective: 'Review an application data-protection design without inventing algorithms and specify verifiable controls.',
    sections: [
      { title: '1. Define assets and requirements', paragraphs: ['Map data at rest, in transit, and in use. Define confidentiality, integrity, authentication, retention, and who may access keys.', 'Identify trust boundaries and breach impact. Do not treat encoding or a fast hash as encryption.'] },
      { title: '2. Review primitives and keys', paragraphs: ['Choose a maintained library and a standard AEAD mode for data encryption. Document nonce format, authentication tag, associated data, and failure behavior.', 'Plan key generation, storage, rotation, revocation, and recovery. Keep secrets out of source code and logs; avoid nonce reuse where the mode forbids it.'] },
      { title: '3. Validate the design', paragraphs: ['Write test cases for modified ciphertext, unavailable keys, version rotation, and backup recovery.', 'Request peer review and record assumptions and residual risk. Use standard libraries; do not design a new cryptographic algorithm.'] },
    ],
    practice: 'Diagram a sample app data flow, document primitive and key-management choices, then define five tests including modified ciphertext and key rotation.',
    quiz: { question: 'What is the best choice when reviewing application data encryption?', options: ['Invent an algorithm tailored exactly to the application.', 'Use Base64 encoding because the application can reverse it.', 'Use a maintained library and standard mode with a defined nonce and key lifecycle.'], explanation: 'Standard primitives and tested libraries reduce implementation risk, while nonce and key management still require careful design.' },
  },
  'network-capstone-defense': {
    title: 'Capstone: Network Defense and Incident Response Design',
    summary: 'Design segmentation, monitoring, access rules, and proportionate response for a simulated enterprise network.',
    objective: 'Produce a network defense design that limits lateral movement while supporting investigation and recovery.',
    sections: [
      { title: '1. Map assets and network boundaries', paragraphs: ['Use a simulated topology with workstations, application servers, databases, admin devices, and guest networks. Label owners, data classes, required communication, and exposed services.', 'Separate zones by access needs. Document business flows that are allowed and explicitly deny other access.'] },
      { title: '2. Plan telemetry and alerts', paragraphs: ['Select sources for DNS, authentication, firewall, endpoint, and network sensor logs. Record time synchronization, retention, access, and sensitive data that must be masked.', 'Design actionable alerts with asset context, baseline, threshold, severity, and validation steps.'] },
      { title: '3. Simulate containment and recovery', paragraphs: ['Specify who can isolate an asset, how relevant evidence is preserved, and how critical services remain available.', 'Define eradication criteria, recovery from verified backups, post-incident monitoring, and lessons learned.'] },
    ],
    practice: 'Draw a three-zone lab topology, define an allowlist of network flows, write one alert triage procedure, and create a containment runbook that preserves evidence and critical services.',
    quiz: { question: 'What is the main purpose of a network flow matrix in a defense design?', options: ['Document required communication and explicitly deny other access.', 'Allow all zones to communicate to simplify troubleshooting.', 'Remove all logs so no sensitive data is retained.'], explanation: 'Clear flows support segmentation, limit lateral movement, and provide a basis for validation and incident response.' },
  },
};

const ZH_MODULES: Record<string, ModuleLocalization> = {
  // --- WebSec (11) ---
  'web-http': {
    title: 'Web 与 HTTP 运行机制',
    summary: '全面了解网络请求从浏览器发出到服务器响应的完整生命周期。',
    objective: '掌握 HTTP 请求方法、请求与响应头、状态码及 Cookie 机制。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['客户端浏览器向服务端发送包含请求方法、URL、标头及可选正文的 HTTP 请求。服务器处理后返回状态码、响应标头及内容。尽管 HTTPS 通过 TLS 加密传输层数据，但无法自动保障应用层业务逻辑的安全。'],
      },
      {
        title: '安全实践',
        paragraphs: ['Cookie、缓存策略、重定向及状态码直接影响系统行为。在复现与排查漏洞时，必须记录相关请求与响应头，并对凭证、令牌及个人敏感信息进行脱敏处理。'],
      },
    ],
    practice: '在本地沙盒环境中打开浏览器开发者工具，检查页面请求的请求头、响应状态码以及 HSTS 和 CSP 等安全标头。',
    quiz: {
      question: 'HTTPS 能够保障什么，应用层仍需独立验证什么？',
      options: [
        'HTTPS 保障传输过程中的数据加密与完整性；业务逻辑与访问控制仍需应用端严格校验。',
        'HTTPS 可以自动杜绝服务器端的一切应用层漏洞。',
        'HTTPS 仅对网络管理员隐藏访问的具体 URL 地址。',
      ],
      explanation: 'TLS 保护数据在通信链路中的保密性与完整性，但不处理业务权限与数据合法性。',
    },
  },
  'web-trust-boundaries': {
    title: '信任边界与访问控制',
    summary: '界定每个接口中各个对象的数据归属与细粒度权限校验。',
    objective: '明确身份认证与权限授权的差异，划定系统信任边界。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['身份认证解决“你是谁”的问题；权限授权裁定“你可以执行什么操作”。在界面隐藏按钮或采用不可猜测的随机 ID 并不构成安全控制。服务端必须在每一次请求中独立校验对目标对象的操作权限。'],
      },
      {
        title: '安全实践',
        paragraphs: ['制定明确的角色、资源与操作权限矩阵。对于每个 API 端点，严格在服务器端执行读、写、修改及删除的所有权与授权校验。'],
      },
    ],
    practice: '在本地测试应用中创建两个测试账号，验证账号 B 绝对无法读取或修改属于账号 A 的私有对象。',
    quiz: {
      question: '防止普通用户横向越权访问他人对象的核心控制措施是什么？',
      options: [
        '在前端界面隐藏未授权的导航按钮。',
        '在服务器端对每一次数据请求严格校验对象所有权与操作权限。',
        '将对象的数字 ID 替换为更长的随机字符串。',
      ],
      explanation: '授权决策必须在服务端对每一个对象操作独立执行，前端隐藏或随机 ID 均无法抵御越权。',
    },
  },
  'web-input-validation': {
    title: '输入验证与输出编码',
    summary: '将业务规则校验与不同渲染上下文的输出编码处理彻底解耦。',
    objective: '运用白名单验证、数据规范化以及上下文自适应输出编码。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['输入验证确保用户提交的数据符合既定的业务规范（如长度、字符集与格式）。验证必须在服务端严格执行，优先采用明确的白名单策略，限制输入大小并在比较前进行规范化。'],
      },
      {
        title: '安全实践',
        paragraphs: ['输出编码必须依据渲染上下文（HTML 正文、属性、JavaScript 块或 URL）采用针对性的转义规则。采用默认自动转义的安全模板引擎，杜绝直接拼接原生字符串构建 HTML。'],
      },
    ],
    practice: '编写一个具备严格字段边界的测试表单，测试空值、超长字符串及特殊字符的处理，确保其不会产生非预期解析。',
    quiz: {
      question: '在网页中安全呈现用户输入文本的最可靠方式是什么？',
      options: [
        '过滤或剔除部分已知的危险 HTML 关键字。',
        '完全依赖浏览器前端的表单验证逻辑。',
        '依据渲染上下文执行严格的输出编码，并采用 textContent 等安全 DOM API。',
      ],
      explanation: '上下文编码可防止用户数据被浏览器意外解析为可执行指令。',
    },
  },
  'web-sqli': {
    title: 'SQL 注入与参数化查询',
    summary: '深入理解为何参数化查询与预编译语句能彻底防护数据库注入。',
    objective: '区分原生字符串拼接与参数化 SQL 查询的底层差异。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['SQL 注入通常发生于不受信任的用户输入被直接拼接到 SQL 命令字符串中。参数化查询将 SQL 语句结构与参数数值分开传递，确保输入始终被数据库当作纯数据处理。'],
      },
      {
        title: '安全实践',
        paragraphs: ['始终采用参数化查询或成熟的 ORM 框架。对数据库连接账号执行最小权限原则，并在错误处理中屏蔽底层 SQL 语法及表结构详情。'],
      },
    ],
    practice: '审查一段示例代码，找出直接拼接字符串的动态 SQL 语句，并将其重构成参数化预编译语句。',
    quiz: {
      question: '为什么参数化查询能够有效根除 SQL 注入漏洞？',
      options: [
        '用户输入参数与 SQL 指令结构完全隔离，仅作为纯数据处理。',
        '数据库引擎会自动删除输入中的所有标点符号。',
        '数据库拒绝所有来自普通用户权限的查询请求。',
      ],
      explanation: '参数化查询将指令与数据分离，使得输入无法改变原本的 SQL 执行逻辑。',
    },
  },
  'web-xss': {
    title: '跨站脚本攻击 (XSS) 防御体系',
    summary: '理解未经转义的输入如何在浏览器环境中被执行，以及现代多层防御策略。',
    objective: '识别存储型、反射型及 DOM 型 XSS，并实施综合防御方案。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['当不受信任的用户数据被浏览器当成可执行脚本解析时，便引发 XSS。存储型注入数据持久保存在数据库中；反射型在响应中即时返回；DOM 型则源自客户端 JavaScript 危险 Sink 的不安全操作。'],
      },
      {
        title: '安全实践',
        paragraphs: ['优先使用 textContent 等安全的 DOM API。部署包含严格 Nonce 的内容安全策略 (CSP) 作为深度防御，并配合上下文自适应的输出编码。'],
      },
    ],
    practice: '在本地测试页面中，通过 textContent 安全呈现包含尖括号的字符串，验证浏览器不会将其解析为 HTML 标签。',
    quiz: {
      question: '哪一个浏览器 DOM API 能够在不引起 HTML/脚本注入的前提下安全呈现纯文本？',
      options: [
        '直接赋值给 element.innerHTML。',
        '使用 element.textContent。',
        '将输入序列化后存入 document.location.hash。',
      ],
      explanation: 'textContent 会将输入作为纯字符串处理，不会触发浏览器 HTML 语法解析器。',
    },
  },
  'web-csrf': {
    title: '跨站请求伪造 (CSRF) 与状态保护',
    summary: '防范第三方恶意网页利用浏览器受信任会话凭据发起未授权操作。',
    objective: '运用 Anti-CSRF Token、SameSite Cookie 属性以及 Origin 验证。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['CSRF 利用了浏览器在发起跨站请求时自动携带目标域 Cookie 的特性，诱骗已登录的受害者无意中执行包含敏感状态变更的操作。'],
      },
      {
        title: '安全实践',
        paragraphs: ['对修改数据的请求强制要求包含与会话绑定的强随机 CSRF 令牌。将 Cookie 配置为 SameSite=Lax 或 SameSite=Strict，并在服务端验证 Origin/Referer 标头。'],
      },
    ],
    practice: '绘制转账表单的时序图，标注 CSRF 令牌生成、前端回传以及服务端验证的完整环节。',
    quiz: {
      question: '哪项设置能够有效防止浏览器在跨站请求中自动携带 Cookie？',
      options: [
        'Cookie 的 SameSite 属性（Strict 或 Lax）。',
        '开启输入框的浏览器自动补全功能。',
        '将 POST 请求全部转为 GET 请求。',
      ],
      explanation: 'SameSite 属性指示浏览器在跨站上下文中限制发送第三方 Cookie。',
    },
  },
  'web-auth-sessions': {
    title: '身份认证、会话管理与密码恢复',
    summary: '保护用户账户从登录、会话轮转到登出的全生命周期安全。',
    objective: '实施自适应密码哈希、安全的会话凭据以及请求速率限制。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['认证确立访问者的身份。使用 Argon2id 或 bcrypt 等自适应密钥派生算法安全存储密码。权限提升或登录时必须轮换生成高强度随机的会话令牌。'],
      },
      {
        title: '安全实践',
        paragraphs: ['为会话 Cookie 标记 Secure、HttpOnly 和 SameSite 属性。为敏感操作设置短有效期的重置令牌与双重多因素认证 (MFA)。'],
      },
    ],
    practice: '在本地部署中审查会话 Cookie，确认已启用 Secure 与 HttpOnly 安全标志。',
    quiz: {
      question: '为什么会话 Cookie 必须始终设置 HttpOnly 属性？',
      options: [
        '防止客户端脚本在发生 XSS 攻击时窃取用户的会话凭证。',
        '使网络传输速度提升一倍。',
        '强制用户每周更换一次账户密码。',
      ],
      explanation: 'HttpOnly 禁止前端 JavaScript 访问 document.cookie，防御会话劫持。',
    },
  },
  'web-files-ssrf': {
    title: '文件上传防御与服务端请求伪造 (SSRF)',
    summary: '审查接收文件上传或外部网络地址的高风险 API 端点。',
    objective: '验证文件真实魔数、随机化存储路径，并严密限制服务端外部请求。',
    sections: [
      {
        title: '核心原理',
        paragraphs: [
          '文件扩展名不能证明内容的真实安全性。恶意上传可能导致远程代码执行。同样，在服务端代为拉取任意 URL 容易遭受 SSRF 攻击泄露内网服务。',
          '原始文件名、客户端声明的 MIME 类型和元数据都应视为不可信。在昂贵的处理开始前限制文件大小和数量，再用适合允许格式的解析器验证实际内容。',
        ],
      },
      {
        title: '安全实践',
        paragraphs: [
          '将上传的文件存储在 Web 根目录之外，检查文件魔数，生成无序的随机文件名。针对外部 URL 请求，实施严格的白名单机制并封禁私有内网 IP。',
          '在建立连接时解析并验证目标；遇到重定向后重新检查，阻止私有及链路本地地址，并限制响应大小和等待时间，以降低 DNS 重绑定和重定向绕过风险。',
        ],
      },
    ],
    practice: '为头像上传功能制定安全规范：限制 2MB 大小、验证真实 MIME 类型，并在独立存储桶中隔离托管。',
    quiz: {
      question: '当应用程序随意代为访问用户指定的外部 URL 时，最主要的风险是什么？',
      options: [
        '服务端请求伪造 (SSRF) 访问内部微服务或云厂商元数据接口。',
        '用户手机设备本地存储空间被占满。',
        '浏览器加载 PNG 图片时发生崩溃。',
      ],
      explanation: 'SSRF 允许攻击者将服务端当作内网代理来探测和攻击未对公网开放的内部服务。',
    },
  },
  'web-api-security': {
    title: 'API 安全、Schema 验证与速率限制',
    summary: '构建具备严格数据规范校验与防暴力攻击保护的 API 端点。',
    objective: '实施 JSON Schema 校验、对象级细粒度权限控制与请求限流。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['移动端与单页应用高度依赖 REST 或 GraphQL API。由于客户端代码完全透明且可被篡改，服务端 API 必须独立校验每一次操作的权限。'],
      },
      {
        title: '安全实践',
        paragraphs: ['对传入参数做严格的 Schema 校验，丢弃非预期字段以防批量赋值漏洞，并基于 IP 和用户标识设置多级限流规则。'],
      },
    ],
    practice: '为用户资料接口编写 OpenAPI 规范，明确字段类型、长度上限及可能返回的状态码。',
    quiz: {
      question: '为什么仅仅依赖前端客户端的字段校验是完全不可靠的？',
      options: [
        '攻击者可以绕过前端界面，直接通过脚本或工具向 API 发起任意 HTTP 请求。',
        '客户端验证会增加服务器带宽消耗。',
        '移动端操作系统无法解析 JSON 数据。',
      ],
      explanation: 'API 可以被任何网络客户端直接调用，服务端必须承担最终的输入校验防线。',
    },
  },
  'web-config-dependencies': {
    title: '安全配置基线与开源依赖审计',
    summary: '排查硬编码密钥、错误安全标头及存在已知漏洞的第三方依赖。',
    objective: '审查软件供应链依赖安全性，落实代码仓库与运行时配置基线。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['现代软件深度依赖开源生态。第三方包中的已知安全漏洞以及代码仓库中不慎泄露的开发密钥，是攻击者入侵系统的常见入口。'],
      },
      {
        title: '安全实践',
        paragraphs: ['锁定依赖版本锁文件，执行自动化依赖安全漏洞扫描（npm audit），并通过环境变量或专用密钥管理系统托管私密凭证。'],
      },
    ],
    practice: '在测试项目中检查 package.json 和锁文件，排查并修复已知的高危漏洞告警。',
    quiz: {
      question: '生产环境的 API 密钥与数据库连接密码应当如何安全存储？',
      options: [
        '存储在服务端环境变量或专业的密钥管理服务中，绝不能写在前端代码中。',
        '直接硬编码在前端 JavaScript 代码中。',
        '上传至公开的 GitHub 仓库方便团队访问。',
      ],
      explanation: '前端静态资源和公开仓库中的所有字符串均可被轻易逆向提取。',
    },
  },
  'web-test-report': {
    title: '漏洞测试规范与专业安全报告编写',
    summary: '将发现的安全缺陷转化为结构严谨、可复现、可修复的专业报告。',
    objective: '规范撰写包含详细复现步骤、CVSS 评分及针对性修复建议的安全报告。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['合法的安全测试必须取得书面授权并严格限定在授权范围之内。高质量的漏洞报告能够清晰阐明业务危害、最小复现步骤以及工程落地建议。'],
      },
      {
        title: '安全实践',
        paragraphs: ['报告应包含前置条件、无害化的概念验证 (PoC)、受影响的系统组件以及具体的防御性重构代码示例。'],
      },
    ],
    practice: '针对靶场环境中的一个越权漏洞，撰写一份包含影响范围与修复建议的单页漏洞报告。',
    quiz: {
      question: '一份专业的安全漏洞评估报告中，最核心的关键要素是什么？',
      options: [
        '清晰详尽的最小可复现步骤、准确的业务影响评估以及具体的修复建议。',
        '夸张的惊悚标题以及在厂商修复前公开披露细节。',
        '旨在破坏线上生产服务的破坏性攻击脚本。',
      ],
      explanation: '清晰可复现的步骤与清晰的影响分析有助于工程研发团队快速定位并完成修复。',
    },
  },

  // --- Crypto (11) ---
  'crypto-foundations': {
    title: '密码学基本目标与核心术语',
    summary: '辨析保密性、完整性、真实性与抗抵赖性。',
    objective: '根据具体业务安全需求，准确选择适当的密码学算法原语。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['密码学主要保障四大目标：保密性（加密）、完整性（哈希）、真实性（消息认证码/签名）以及抗抵赖性。编码绝非加密；现代加密算法若选错分组模式、密钥或 Nonce，安全性将彻底失效。'],
      },
      {
        title: '安全实践',
        paragraphs: ['切勿自行设计未经同行验证的私有加密算法。始终采用成熟的标准加密库（libsodium、WebCrypto、OpenSSL），并严格分离密钥的生成、存储与使用环节。'],
      },
    ],
    practice: '对四个实际场景进行分类：隐藏备份文件内容、检测文件是否被篡改、验证接口调用来源真实性以及签署软件安装包。',
    quiz: {
      question: 'Base64 编码与 AES 对称加密的本质区别是什么？',
      options: [
        'Base64 仅是无需密钥的可逆数据表示；AES 必须依赖秘密密钥才能保障机密性。',
        'Base64 更安全，因为它使用了英文字母。',
        'AES 无法保护数据的保密性。',
      ],
      explanation: '编码只改变数据的表达格式，任何人都可以随意解码；而加密依赖密码学密钥提供保密防线。',
    },
  },
  'crypto-encoding-hash': {
    title: '编码、加密哈希与数据校验和',
    summary: '深入理解哈希函数的单向原像抗性与强抗碰撞性。',
    objective: '区分普通校验和（CRC32）与安全加密哈希（SHA-256、SHA-3）的本质差异。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['CRC32 等普通校验和仅用于检测网络传输中的偶发比特错误，无法抵御蓄意伪造。密码学哈希函数必须具备单向性、弱抗碰撞性与强抗碰撞性。'],
      },
      {
        title: '安全实践',
        paragraphs: ['切勿使用 MD5 或 SHA-1 签署数字证书或验证重要文件完整性。推荐采用 SHA-256、SHA-512 或 SHA-3，并在涉及身份真实性时使用 HMAC。'],
      },
    ],
    practice: '计算测试文件的 SHA-256 哈希值；修改其中 1 个比特后重新计算，观察哈希值的巨大雪崩效应。',
    quiz: {
      question: '为什么 MD5 算法被严格禁止用于数字证书和签名？',
      options: [
        '实际碰撞攻击已被证实，攻击者可以轻易生成哈希值完全相同的两个不同文件。',
        'MD5 的输出字符串太短，无法在现代显示器上显示。',
        '计算 MD5 哈希必须连接互联网。',
      ],
      explanation: '已知的哈希碰撞攻击可以让伪造的恶意文件拥有与正规文件完全相同的 MD5 值。',
    },
  },
  'crypto-symmetric': {
    title: '对称加密与认证加密模式 (AEAD)',
    summary: '使用 AES-GCM 和 ChaCha20-Poly1305 确保数据保密与防篡改。',
    objective: '掌握现代系统强制要求采用带有关联数据的认证加密 (AEAD) 的原因。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['对称加密使用相同的密钥完成加密与解密。未经消息认证的传统分组模式（如 CBC、ECB）极易遭受填充提示攻击 (Padding Oracle) 或比特翻转篡改。'],
      },
      {
        title: '安全实践',
        paragraphs: ['始终优先采用 AES-256-GCM 或 ChaCha20-Poly1305 等现代 AEAD 模式。绝不能在相同密钥下重复使用相同的初始化向量 (IV) 或 Nonce。'],
      },
    ],
    practice: '检查示例代码，确认 AES-GCM 生成了认证标签 (Tag)，并且在解密前进行了校验。',
    quiz: {
      question: '为什么 AES-GCM 模式比未经认证的 AES-CBC 模式更具优势？',
      options: [
        'AES-GCM 同时保障了密文的机密性与防篡改完整性。',
        'AES-GCM 完全不需要使用密钥。',
        'AES-CBC 无法加密大于 1MB 的文件。',
      ],
      explanation: 'AEAD 模式通过校验认证标签，彻底杜绝了密文被微调翻转的攻击隐患。',
    },
  },
  'crypto-key-management': {
    title: '密钥全生命周期管理与安全存储',
    summary: '保障密钥从生成、分发、轮换到最终销毁的全程安全。',
    objective: '运用云 KMS、硬件安全模块 (HSM) 与系统安全隔区保护核心密钥。',
    sections: [
      {
        title: '核心原理',
        paragraphs: [
          '加密算法的强度完全取决于密钥的安全。将密钥明文硬编码在配置文件、应用安装包或代码仓库中，会让加密形同虚设。',
          '密钥材料应与密文和应用发布包分离。为每个服务只授予所需操作，并审计密钥使用情况，同时避免将密钥值写入日志。',
        ],
      },
      {
        title: '安全实践',
        paragraphs: [
          '采用云 KMS、专用硬件加密机 (HSM) 或移动端安全芯片（iOS Secure Enclave / Android Keystore），并制定定期密钥轮转策略。',
          '轮换前先规划恢复和密钥泄露处置：确定如何重新加密旧数据、如何让备份继续可读，以及何时可以销毁已退役的密钥版本。',
        ],
      },
    ],
    practice: '了解 expo-secure-store 如何借助移动操作系统底层的硬件密钥库安全保管凭据。',
    quiz: {
      question: '移动设备本地敏感凭据的最佳存储方案是什么？',
      options: [
        '由硬件芯片保护的系统密钥库（iOS Keychain / Android Keystore），而非明文存储。',
        '保存在 SD 卡公开的根目录下。',
        '作为常量字符串硬编码在源码文件中。',
      ],
      explanation: '系统密钥库利用硬件安全芯片隔离密钥操作，能有效抵御提取与逆向攻击。',
    },
  },
  'crypto-public-key': {
    title: '非对称公钥密码学原理',
    summary: '深入理解公钥与私钥配对的数学逻辑及加密流程。',
    objective: '解释公钥加密与私钥解密的完整通信过程。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['非对称密码学使用具有数学关联的密钥对：公钥对外公开，私钥必须严格由持有者秘密保管。公钥用于加密或验签；私钥用于解密或签名。'],
      },
      {
        title: '安全实践',
        paragraphs: ['现代网络安全协议（如 TLS 1.3）更推崇椭圆曲线密码学（ECDSA、Ed25519），相比大长度 RSA 具备更优异的运算性能与等效安全强度。'],
      },
    ],
    practice: '使用 SSH 或 OpenSSL 生成一套 Ed25519 密钥对，观察公钥与私钥的不同文件结构。',
    quiz: {
      question: '在非对称密钥对体系中，哪一个密钥绝对不能向外泄露？',
      options: [
        '私钥，用于解密收到的消息并生成数字签名。',
        '公钥，广泛分发给通信各方。',
        '两个密钥都必须公开发布。',
      ],
      explanation: '私钥一旦泄露，攻击者即可肆意伪造签名并解密往来的私密通信。',
    },
  },
  'crypto-rsa-signatures': {
    title: '数字签名、RSA 与信任链认证',
    summary: '利用密码学签名验证软件发布与消息来源的不可伪造性。',
    objective: '掌握消息哈希结合私钥签名如何保证数据的真实性与不可抵赖性。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['数字签名的生成方式是对原始数据计算哈希值，随后使用私钥对哈希值进行计算签名。任何持有对应公钥的人均可验证签名的合法性。'],
      },
      {
        title: '安全实践',
        paragraphs: ['使用 RSA-PSS 填充或现代 Ed25519。切勿使用未经填充的教科书式原始 RSA，其极易受到同态数学变换攻击。'],
      },
    ],
    practice: '使用 GPG 或 SSH 密钥对 Git 提交或发布包进行签名，并在另一台机器上校验公钥指纹。',
    quiz: {
      question: '一个有效的数字签名向接收方在数学上证明了什么？',
      options: [
        '消息确实由私钥持有者发送，且在签名后未被任何第三方篡改。',
        '消息已经被加密，第三方完全无法读取内容。',
        '消息的网络传输耗时在 5 毫秒以内。',
      ],
      explanation: '数字签名提供的是身份真实性与完整性保证，不负责内容加密。',
    },
  },
  'crypto-randomness': {
    title: '密码学安全伪随机数 (CSPRNG) 与 Nonce',
    summary: '为密钥、会话令牌与 Salt 生成真正不可预测的熵源。',
    objective: '明确普通随机函数 (Math.random) 与密码学安全随机函数 (CSPRNG) 的鸿沟。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['普通的伪随机数生成器（如 Math.random）本质是确定性的数学递推算法，输出序列极易被逆向还原推算，绝不可用于安全凭证生成。'],
      },
      {
        title: '安全实践',
        paragraphs: ['必须调用操作系统内核熵源支持的 CSPRNG（/dev/urandom、WebCrypto 的 crypto.getRandomValues）。'],
      },
    ],
    practice: '检查认证逻辑，确认令牌生成使用了 expo-crypto 或 crypto.randomUUID() 而非 Math.random()。',
    quiz: {
      question: '为什么严禁在会话令牌和加密 Salt 中使用 JavaScript 的 Math.random()？',
      options: [
        '其内部算法状态可被逆向计算，攻击者能够精准预测后续生成的全部令牌。',
        'Math.random() 只能返回负整数。',
        'Math.random() 会发送网络请求严重拖慢前端渲染。',
      ],
      explanation: '普通随机数发生器不具备密码学安全抗预测性，极易被爆破推导。',
    },
  },
  'crypto-passwords': {
    title: '密码存储哈希与密钥派生算法 (KDF)',
    summary: '使用计算与内存密集型算法抵御 GPU 暴力破解。',
    objective: '熟练运用 Argon2id、bcrypt 或 scrypt 为密码加盐哈希。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['SHA-256 等普通哈希计算速度极快，现代 GPU 每秒可计算数十亿次，用于存储用户密码极其危险。密码哈希必须引入高昂的计算与内存成本。'],
      },
      {
        title: '安全实践',
        paragraphs: ['采用 Argon2id、bcrypt 或 PBKDF2，并为每一个用户密码配备全球唯一的随机 Salt，彻底粉碎彩虹表攻击。'],
      },
    ],
    practice: '对比计算耗时：体验计算一次 SHA-256 与计算一次成本系数为 12 的 bcrypt 之间的巨大时间差异。',
    quiz: {
      question: '在密码哈希中，为每位用户添加唯一随机 Salt 的最主要目的是什么？',
      options: [
        '防止攻击者使用预先计算好的彩虹表批量破解相同密码。',
        '在用户登录时自动发送通知邮件。',
        '压缩密码长度以适应数据库字段限制。',
      ],
      explanation: 'Salt 确保了即使多位用户设置了相同密码，其数据库密文也截然不同。',
    },
  },
  'crypto-tls': {
    title: 'TLS 传输层安全与数字证书校验',
    summary: '构建移动客户端与服务端之间抗窃听与防中间人的加密信道。',
    objective: '深入掌握 TLS 握手过程、证书链信任模型与客户端证书锁定 (Pinning)。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['TLS 1.3 确保客户端与服务器建立保密且可信的加密链路。校验根 CA 证书链是防御中间人 (MITM) 攻击的核心前提。'],
      },
      {
        title: '安全实践',
        paragraphs: ['强制要求 TLS 1.3，弃用 RC4 和 3DES 等不安全密码套件，并在高安全移动应用中配置证书锁定防止中间人抓包。'],
      },
    ],
    practice: '在浏览器中查看 API 接口的 TLS 证书详情，逐层梳理根 CA 与中继 CA 信任链路。',
    quiz: {
      question: '客户端严格校验服务器 TLS 证书链的最主要作用是什么？',
      options: [
        '防御中间人攻击 (MITM) 窃听或篡改加密数据。',
        '阻止针对局域网路由器的拒绝服务攻击。',
        '防止手机设备发生物理丢失。',
      ],
      explanation: '严格验证受信任 CA 颁发的证书可以阻止伪造代理证书劫持会话流量。',
    },
  },
  'crypto-misuse': {
    title: '常见密码学工程实现陷阱与漏洞',
    summary: '规避典型误用：ECB 模式泄密、Nonce 复用以及硬编码密钥。',
    objective: '排查并修复常见的教科书式密码学工程实现漏洞。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['现实中的密码学攻破极少是因为数学难题被解开，绝大多数都源自工程实现缺陷（如使用 ECB 模式导致明文图像结构泄露、重复使用 IV 等）。'],
      },
      {
        title: '安全实践',
        paragraphs: ['切勿自己创造加密逻辑。遵循 OWASP 密码学规范，并运用静态代码扫描工具识别硬编码密钥。'],
      },
    ],
    practice: '观察著名的 ECB 企鹅图，直观体会未经随机初始化的分组加密是如何泄露底层数据轮廓的。',
    quiz: {
      question: '为什么电子密码本 (ECB) 模式无法为有规律的数据提供保密性？',
      options: [
        '相同的明文分组始终产生完全相同的密文分组，保留了数据的视觉与统计模式。',
        'ECB 模式需要超级计算机才能计算。',
        'ECB 模式仅支持 8 位密钥。',
      ],
      explanation: '没有引入初始化向量的确定性加密会让重复的数据结构在密文中原形毕露。',
    },
  },
  'crypto-ctf': {
    title: 'CTF 赛事中的密码学实战与负责任分析',
    summary: '在安全受控的靶场中解析密码学谜题与常见破绽。',
    objective: '在合法靶场中攻克模运算缺陷、RSA 参数薄弱及 XOR 密钥复用挑战。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['CTF 密码学题目能够强化安全直觉：极小的 RSA 公钥指数 (e=3)、重复使用的一次性密码本 (OTP) 等。所有练习必须在授权靶场中进行。'],
      },
      {
        title: '安全实践',
        paragraphs: ['理解参数失误是如何导致加密崩塌的，有助于工程师在实际生产环境中做出审慎可靠的密码学选型。'],
      },
    ],
    practice: '在靶场中模拟一次性密码本密钥被复用于两条明文的场景，通过密文异或还原原始文本。',
    quiz: {
      question: '一次性密码本 (OTP) 的密钥若被复用于加密两条不同消息，会引发什么致命后果？',
      options: [
        '将两份密文异或后会抵消密钥，直接得到两条明文的异或结果，极易被统计学破解。',
        '服务器硬件会立即过热烧毁。',
        '密钥会变成纯随机字符无法解密。',
      ],
      explanation: 'C1 ⊕ C2 = P1 ⊕ P2，直接暴露出两条明文之间的关联规律。',
    },
  },

  // --- Forensics (11) ---
  'forensics-ethics': {
    title: '数字取证伦理、合法授权与证据准则',
    summary: '在合法授权与严谨的证据监管链 (Chain of Custody) 下开展调查。',
    objective: '理解司法管辖范围、证据留存原则以及哈希完整性校验。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['数字取证必须以合法书面授权和明确界定的调查范围为前提。越界访问其他系统属于违法入侵行为。'],
      },
      {
        title: '安全实践',
        paragraphs: ['详尽记录调查操作日志，保持证据链全程可追溯，并在提取介质瞬间立即计算并记录加密哈希值。'],
      },
    ],
    practice: '起草一份包含时间戳、保管人姓名、设备序列号及 SHA-256 哈希的证据流转记录表。',
    quiz: {
      question: '为什么在固定数字证据的第一时间必须计算其密码学哈希值？',
      options: [
        '在数学层面上证明证据在后续调查分析全过程中未受到任何篡改。',
        '压缩镜像文件以便于通过邮件发送。',
        '加快后续文本关键词检索的 CPU 速度。',
      ],
      explanation: '完全一致的哈希值能够向法庭和利益相关方证明副本与原始介质完全一致。',
    },
  },
  'forensics-preservation': {
    title: '证据介质固定、镜像提取与只读保护',
    summary: '借助硬件只读锁完整制作逐扇区物理镜像 (E01/RAW)。',
    objective: '区分普通逻辑复制与逐位镜像 (Bit-stream image) 的核心区别。',
    sections: [
      {
        title: '核心原理',
        paragraphs: [
          '普通复制会篡改系统访问时间戳，并丢失未分配扇区与已删除碎片。物理镜像则逐扇区复制整块存储介质。',
          '记录证据编号、设备状态、时区、工具及版本、操作人员和起止时间。处理正在发生的事件时，先与事件负责人确认是否需要优先采集易失数据。',
        ],
      },
      {
        title: '安全实践',
        paragraphs: [
          '在接入嫌疑介质前必须连接只读锁（Write Blocker），并始终在只读镜像副本上展开取证分析。',
          '对镜像及其验证副本计算哈希，并记录每次移交和经手人。哈希相同可以说明两份副本逐位一致，但不能单独证明证据由谁创建或采集过程完整无误。',
        ],
      },
    ],
    practice: '了解硬件只读锁的工作机制，理解为何直接以读写模式挂载嫌疑磁盘会破坏关键证据。',
    quiz: {
      question: '取证过程中硬件只读锁 (Write Blocker) 的关键使命是什么？',
      options: [
        '拦截并阻断操作系统发出的所有写指令，确保嫌疑存储介质绝对不被修改。',
        '自动恢复已删除的所有文件。',
        '使用 AES-GCM 对目标磁盘进行加密。',
      ],
      explanation: '只读锁确保介质在连接到取证机时不会被操作系统自动更新访问时间和元数据。',
    },
  },
  'forensics-filesystems': {
    title: '文件系统取证、元数据解析与数据雕刻',
    summary: '解析 NTFS、ext4 等文件系统结构并恢复已删除文件。',
    objective: '掌握主文件表 (MFT)、Inode 结构、文件雕刻及时间戳防伪。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['文件被常规删除后，文件系统通常只是将索引记录标记为可用，实际文件内容仍保留在未分配簇中直至被新数据覆盖。'],
      },
      {
        title: '安全实践',
        paragraphs: ['解析 NTFS $MFT 记录、ext4 Inode 及空闲簇，还原文件生命周期并识别时间伪造 (Timestomping) 痕迹。'],
      },
    ],
    practice: '在沙盒环境中使用 Autopsy 等工具扫描未分配空间，雕刻恢复被删除的文件碎片。',
    quiz: {
      question: '操作系统执行常规文件删除操作后，磁盘扇区中的真实数据发生了什么？',
      options: [
        '文件系统仅将簇标记为未分配；在被新数据覆盖前，文件内容仍完整存在。',
        '磁盘扇区被立即全部填零抹除。',
        '硬盘固件永久销毁了该扇区。',
      ],
      explanation: '常规删除只是释放指针，文件雕刻工具依然能从未分配空间中提取完整内容。',
    },
  },
  'forensics-timeline': {
    title: '事件时间线重构与多源日志关联',
    summary: '整合文件系统 MACB 时间戳与系统日志，复原入侵全过程。',
    objective: '基于多维度时间戳构建严谨的攻击行为编年史。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['单一证据往往孤立模糊，只有置于严格的时间轴中才能呈现全貌。将文件时间与网络日志关联能揭示攻击路径。'],
      },
      {
        title: '安全实践',
        paragraphs: ['将所有证据源的时间戳统一换算为协调世界时 (UTC)，以防时区差异或夏令时造成时间顺序错乱。'],
      },
    ],
    practice: '梳理一份微型时间线：关联用户登录、恶意脚本下载与注册表持久化修改的具体时间点。',
    quiz: {
      question: '在取证时间线分析中，为什么必须将所有时间戳标准化为 UTC 时间？',
      options: [
        '消除不同时区及系统时间偏移带来的混淆，建立全局可靠的事件先后顺序。',
        '因为 Excel 表格不支持本地时区格式。',
        '自动隐匿调查人员的真实地理位置。',
      ],
      explanation: '统一换算为 UTC 可以防止因跨时区或夏令时设置误判攻击动作的先后顺序。',
    },
  },
  'forensics-logs': {
    title: '操作系统与应用安全日志审计',
    summary: '深入分析 Windows 安全事件日志、Linux Syslog 及 Web 访问日志。',
    objective: '在海量日志中捕获越权登录、权限提升与横向移动事件。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['日志记录了系统的关键历史活动。入侵者得手后通常会试图清除本地日志以销毁痕迹。'],
      },
      {
        title: '安全实践',
        paragraphs: ['通过集中式 SIEM 实时推送并保存只读日志。重点关注 Windows Event 4624（登录成功）、4688（进程创建）等关键事件。'],
      },
    ],
    practice: '在 Windows 安全日志中筛选异常的连续登录失败后紧跟成功提权的高危记录。',
    quiz: {
      question: 'Windows 安全事件日志中，哪一个事件 ID 表示账户登录成功？',
      options: [
        'Event ID 4624。',
        'Event ID 1102。',
        'Event ID 7045。',
      ],
      explanation: 'Event ID 4624 详细记录了登录成功的账户、登录类型及源 IP 地址。',
    },
  },
  'forensics-hashes': {
    title: '哈希完整性校验与证据清单清单化',
    summary: '在取证全程确保数字物证的法律效力与数学可重复验证性。',
    objective: '编制包含 SHA-256 指纹的严谨数字证据交接与验证清单。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['数字证据一旦发生任何微小变更，其证明力便会遭受质疑。在每次交接与分析前后校验哈希是核心行业标准。'],
      },
      {
        title: '安全实践',
        paragraphs: ['建立包含文件大小、提取时间、硬件编号及校验哈希的标准化清单。'],
      },
    ],
    practice: '编写脚本遍历证据目录，自动生成包含全部文件路径与对应 SHA-256 的 CSV 清单。',
    quiz: {
      question: '重新打开取证镜像时，若 SHA-256 哈希值与初始记录不一致说明了什么？',
      options: [
        '镜像文件自提取后已被篡改或发生了数据损坏，证据失效。',
        '该文件是在不同的操作系统上创建的。',
        '调查员输入了错误的登录密码。',
      ],
      explanation: '密码学哈希具备强确定性，任何哪怕 1 比特的微小变动都会产生完全不同的哈希值。',
    },
  },
  'forensics-memory': {
    title: '内存取证分析与易失性数据提取',
    summary: '从物理内存 (RAM) 镜像中提取活跃进程、网络连接及无文件注入。',
    objective: '使用 Volatility 框架分析转储内存，捕获驻留型恶意代码。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['计算机断电后内存中的全部数据将彻底丢失。许多现代恶意代码与解密密钥仅短暂存在于内存之中。'],
      },
      {
        title: '安全实践',
        paragraphs: ['严格遵循易失性顺序：在断电关机前首先提取内存镜像。排查异常进程树、隐藏线程及注入代码块。'],
      },
    ],
    practice: '分析一段 Volatility 进程树输出，找出父进程异常的可疑伪装进程。',
    quiz: {
      question: '根据 RFC 3227 准则，为什么在关机前必须优先提取系统物理内存？',
      options: [
        '内存属于高度易失性介质，断电后所有进程、网络连接及无文件恶意代码将全部丢失。',
        '内存中备份了硬盘上的全部文件扇区。',
        '关机操作会永久损毁 CPU 处理器。',
      ],
      explanation: '系统物理内存在电源切断的瞬间会丢失全部未保存的易失性证据。',
    },
  },
  'forensics-endpoints': {
    title: '终端运行痕迹与用户活动取证',
    summary: '通过 Prefetch、Shimcache、Amcache 及快捷方式挖掘程序执行痕迹。',
    objective: '确凿证明嫌疑终端上特定恶意程序是否曾经被启动运行。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['操作系统为了加速性能会缓存程序启动元数据。取证人员可借此查明攻击者具体运行过哪些黑客工具。'],
      },
      {
        title: '安全实践',
        paragraphs: ['解析 Windows 预取文件 (.pf)、UserAssist 注册表键值及最近打开项，锁定精确的执行时间与路径。'],
      },
    ],
    practice: '提取并解析一个 Prefetch 文件，读取该可执行文件的启动次数与最后一次执行时间戳。',
    quiz: {
      question: 'Windows 预取文件 (Prefetch) 主要能为取证调查提供什么核心证据？',
      options: [
        '确凿证明某程序曾在该系统上运行过，以及具体的运行次数与时间戳。',
        '收件箱中所有未读邮件的明文附件内容。',
        '当前连接的 Wi-Fi 路由器管理密码。',
      ],
      explanation: 'Prefetch 机制明确记录了可执行文件的运行轨迹、启动次数与最近运行时间。',
    },
  },
  'forensics-network': {
    title: '网络流量取证与数据包捕获 (PCAP) 分析',
    summary: '运用 Wireshark 深入排查网络入侵警报与数据渗漏行为。',
    objective: '重组 TCP 会话流，定位命令与控制 (C2) 信道并提取外传文件。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['网络取证通过分析传输介质中的数据包，还原外部攻击者的通信 IP、DNS 探测、内网横向移动与数据外传行为。'],
      },
      {
        title: '安全实践',
        paragraphs: ['使用 BPF 过滤器提取目标流量，重组 TCP 流恢复外传文档，并检测异常的 DNS 隧道通信。'],
      },
    ],
    practice: '在 Wireshark 中加载一段捕获数据，过滤可疑的 HTTP POST 流量并导出攻击者上传的脚本木马。',
    quiz: {
      question: '网络流量中若突然出现大量异常超长的 DNS TXT 请求通常暗示了什么？',
      options: [
        '可能存在利用 DNS 隧道进行的隐蔽命令控制 (C2) 或数据外发隐匿传输。',
        '操作系统正在进行正常的版本更新。',
        '局域网正在进行高清视频点播。',
      ],
      explanation: '攻击者常利用防火墙通常放行的 DNS 协议封装外传敏感数据。',
    },
  },
  'forensics-malware-triage': {
    title: '恶意样本快速分流与静态动态初筛',
    summary: '在安全隔离的沙箱中分析未知文件的危险等级与行为特征。',
    objective: '检查文件哈希、导入表、硬编码字符串及沙箱动态行为。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['恶意代码初筛能够在不展开深度逆向的前提下，快速判定未知文件的危害程度并提取威胁情报指标 (IOC)。'],
      },
      {
        title: '安全实践',
        paragraphs: ['始终在物理或网络隔离的沙箱虚拟机中运行样本。提取可疑字符串、审查导入 DLL 并联动威胁情报中心比对。'],
      },
    ],
    practice: '使用 strings 命令检查一个良性测试程序的导入表，观察其调用了哪些系统底层 API。',
    quiz: {
      question: '在对未知可疑程序执行动态运行分析时，必须在何种环境中开展？',
      options: [
        '在网络隔离、具备监控探针的沙箱虚拟机环境中进行。',
        '直接在企业核心生产数据库服务器上运行。',
        '在管理员的日常办公电脑桌面直接双击运行。',
      ],
      explanation: '沙箱能够限制恶意行为蔓延，避免对真实办公系统和生产业务造成感染。',
    },
  },
  'forensics-report': {
    title: '取证调查报告编制与法律审查规范',
    summary: '撰写事实严谨、逻辑清晰且符合法庭证言标准的正式调查报告。',
    objective: '编写兼顾管理层摘要与底层技术佐证的权威取证报告。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['取证报告必须严格区分“已证实的物证事实”与“推论假设”。所有结论都必须建立在可重复验证的数字证据之上。'],
      },
      {
        title: '安全实践',
        paragraphs: ['报告应包含面向管理层的执行摘要、供同行评审的详尽技术方法论，以及包含校验哈希的完整附录。'],
      },
    ],
    practice: '撰写一份安全事件报告的执行摘要，涵盖入侵初期突破口、受波及资产及应急处置方案。',
    quiz: {
      question: '在正式司法或企业调查报告中推导结论时，必须坚守的最关键原则是什么？',
      options: [
        '结论必须由可验证的数字物证直接支撑，严格区分客观事实与主观推测。',
        '在缺乏证据的情况下大胆推测攻击者的真实动机。',
        '为了精简篇幅省略所有技术哈希值和时间戳。',
      ],
      explanation: '报告结论必须客观、严谨、可复现，且完全受实据支撑。',
    },
  },

  // --- NetworkSec (11) ---
  'network-models': {
    title: '网络分层模型、TCP/IP 与 OSI 架构',
    summary: '理解网络协议在物理层、网络层、传输层与应用层的协作机制。',
    objective: '掌握 TCP/IP 体系结构并准确定位不同层级的安全防御控制。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['现代通信基于分层抽象。TCP/IP 模型将协议划分为网络接口层、网际层 (IP)、传输层 (TCP/UDP) 以及应用层。'],
      },
      {
        title: '安全实践',
        paragraphs: ['安全策略应在各层级协同生效：L2 实行端口隔离与 MAC 绑定，L3/L4 配置防火墙，L7 部署 Web 应用防火墙 (WAF)。'],
      },
    ],
    practice: '追踪一次 HTTP 请求在依次封装 TCP 头部、IP 头部和以太网帧头时的完整过程。',
    quiz: {
      question: 'TCP 协议在 OSI 七层模型中的哪一层通过三次握手建立可靠连接？',
      options: [
        '第 4 层（传输层）。',
        '第 2 层（数据链路层）。',
        '第 7 层（应用层）。',
      ],
      explanation: 'TCP 协议工作在传输层，负责连接管理、流量控制与差错校验。',
    },
  },
  'network-l2-routing': {
    title: '以太网交换、CIDR 子网划分与 IP 路由',
    summary: '理解广播域、MAC 地址表以及跨子网路由转发原理。',
    objective: '熟练计算 CIDR 子网掩码并梳理报文跨网段路由跳数。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['二层交换机依靠 MAC 地址表在同一广播域内转发数据帧；路由器根据三层 IP 路由表在不同子网间决定转发下一跳。'],
      },
      {
        title: '安全实践',
        paragraphs: ['配置动态 ARP 检查 (DAI) 防御局域网中间人嗅探，并在核心路由器边界部署访问控制列表 (ACL)。'],
      },
    ],
    practice: '分别计算 /24 子网与 /28 管理子网的可用主机地址范围与广播地址。',
    quiz: {
      question: '攻击者在局域网内通过伪造 IP 与 MAC 地址映射实施嗅探的攻击手法被称为？',
      options: [
        'ARP 欺骗 / ARP 投毒攻击。',
        'SQL 注入攻击。',
        '缓冲区溢出攻击。',
      ],
      explanation: 'ARP 欺骗伪造网关 MAC 应答，诱使受害机将局域网流量送至攻击者机器。',
    },
  },
  'network-dns': {
    title: 'DNS 域名系统架构与名称解析安全',
    summary: '理解递归解析、DNS 记录类型以及 DNSSEC 数字签名保护。',
    objective: '排查 DNS 欺骗、缓存投毒漏洞并实施域名安全配置。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['DNS 负责将人类易读的域名解析为机器通信的 IP 地址。未加保护的纯明文 DNS 极易遭受缓存投毒与劫持。'],
      },
      {
        title: '安全实践',
        paragraphs: ['部署 DNSSEC 验证解析响应的真实性；采用 DNS-over-HTTPS (DoH) 或 DNS-over-TLS (DoT) 保护用户查询隐私。'],
      },
    ],
    practice: '使用 dig 命令查询域名的 A、AAAA 以及用于邮件防伪的 TXT (SPF/DMARC) 记录。',
    quiz: {
      question: 'DNSSEC 机制为域名解析服务引入了什么核心安全保证？',
      options: [
        '使用数字签名验证 DNS 记录确实源自权威域且未经任何中间篡改。',
        '向电信运营商彻底隐匿访问的域名。',
        '让网页加载速度提升数倍。',
      ],
      explanation: 'DNSSEC 通过公钥信任链为 DNS 解析结果提供完整性与权威来源验证。',
    },
  },
  'network-tls': {
    title: '传输层安全协议 (TLS) 与 HTTPS 部署',
    summary: '加固密码套件、配置 HSTS 强制跳转并排查证书吊销状态。',
    objective: '评估 TLS 配置强度，消除协议降级与弱密码算法风险。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['HTTPS 借由 TLS 协议保障通信安全。现代标准强制要求采用前向保密密钥协商 (ECDHE) 与高强度 AEAD 模式。'],
      },
      {
        title: '安全实践',
        paragraphs: ['配置 HTTP 严格传输安全 (HSTS)，禁用 SSLv3、TLS 1.0 和 1.1，并定期通过 OCSP 检验数字证书有效状态。'],
      },
    ],
    practice: '使用 SSL Labs 等安全工具审计目标站点的 HTTPS 配置评级，排查协议与弱套件隐患。',
    quiz: {
      question: '服务端下发的 HSTS (HTTP Strict Transport Security) 响应头有什么作用？',
      options: [
        '强制浏览器在后续访问该域名时自动且全部使用 HTTPS 加密连接。',
        '禁用该站点下的所有 Cookie。',
        '限制后端服务器的数据库查询长度。',
      ],
      explanation: 'HSTS 从浏览器端杜绝了明文 HTTP 降级与 SSL 剥离中间人攻击。',
    },
  },
  'network-firewalls': {
    title: '网络防火墙架构与最小权限访问控制策略',
    summary: '部署有状态连接检测，贯彻默认全部拒绝的防御策略。',
    objective: '依据源地址、目标地址、协议与端口定制高安全防火墙规则。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['防火墙根据预设规则过滤进出网络的数据包。状态化防火墙能够智能追踪 TCP 连接握手状态，阻断非法乱序报文。'],
      },
      {
        title: '安全实践',
        paragraphs: ['践行默认拒绝 (Default Deny) 黄金准则：除明确审批的业务端口外，所有未声明的访问一律丢弃，并定期审计过时规则。'],
      },
    ],
    practice: '为内部 Web 服务器规划最简防火墙规则：允许入站 HTTPS (443)、允许管理机 SSH (22)，其余一切连接默认拒绝。',
    quiz: {
      question: '在制定防火墙访问规则时，业界公认的最佳安全策略基线是什么？',
      options: [
        '默认拒绝 (Default Deny)：默认阻断全部连接，仅放行明确列入白名单的流量。',
        '默认放行 (Default Allow)：允许全部连接，仅拦截已知的攻击 IP。',
        '仅在周末开放全部端口。',
      ],
      explanation: '默认拒绝确保了任何新开放或未被管理的端口不会意外暴露给外界。',
    },
  },
  'network-segmentation': {
    title: '网络微隔离与零信任 (Zero Trust) 架构',
    summary: '隔离关键业务资产，严格约束攻击者的横向移动爆炸半径。',
    objective: '借助 VLAN 与微隔离技术，践行“持续验证、永不信任”的零信任理念。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['扁平化的大二层网络会让单台办公电脑沦陷的风险直接蔓延至核心数据库。网络隔离按安全等级将资产划分到独立区域。'],
      },
      {
        title: '安全实践',
        paragraphs: ['划分 VLAN 并经由防火墙做三层受控路由。拥抱零信任架构：不再盲目信任内网，对每一次通信均做强身份与设备健康度校验。'],
      },
    ],
    practice: '绘制一张分层隔离网络架构拓扑：严格隔离访客 Wi-Fi、员工办公区、核心生产集群与带外运维通道。',
    quiz: {
      question: '在内网环境中推进微隔离 (Micro-segmentation) 的最核心收益是什么？',
      options: [
        '即使同一子网内的机器被攻陷，也能阻断攻击者向相邻服务器横向渗透。',
        '显著提升员工电脑的外网下载速度。',
        '彻底免除在终端安装杀毒软件的需要。',
      ],
      explanation: '微隔离严格控制东西向流量，极大压缩了攻击者突破边界后的活动空间。',
    },
  },
  'network-packet-capture': {
    title: '数据包捕获技术与 Wireshark 协议分析',
    summary: '运用抓包工具捕获原始数据帧，排查网络异常与安全威胁。',
    objective: '熟练运用 Wireshark 过滤语法并从流量中提取可疑协议载荷。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['网络嗅探捕获网卡收发的底层以太网数据帧，能够详实反映三次握手交互、协议异常、网络延迟及入侵通信。'],
      },
      {
        title: '安全实践',
        paragraphs: ['捕获真实网络流量必须获得正式书面授权，因报文中可能包含明文敏感通信，保存与分析过程必须脱敏并合规留存。'],
      },
    ],
    practice: '在 Wireshark 中运用过滤器精准锁定 DNS 解析请求 (dns) 或连接异常重置包 (tcp.flags.reset==1)。',
    quiz: {
      question: '在 Wireshark 中，哪一个显示过滤器可以直接筛选出所有 DNS 协议流量？',
      options: [
        'dns',
        'http.status == 200',
        'ip.addr == 0.0.0.0',
      ],
      explanation: '直接输入 "dns" 即可过滤并显示所有与域名解析相关的数据包。',
    },
  },
  'network-service-inventory': {
    title: '网络资产暴露面测绘与合规端口扫描',
    summary: '运用 Nmap 全面盘点监听服务与端口，排查意外暴露的薄弱点。',
    objective: '在授权范围内执行服务版本探测并研判端口监听状态。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['未知的资产无法被防御。端口扫描通过向目标发送探测数据包，根据应答特征识别开放端口及背后运行的服务软件与版本。'],
      },
      {
        title: '安全实践',
        paragraphs: ['未经许可对外部公网主机执行端口扫描属于违规侵害。仅在明确授权的实验或业务范围内执行低速率探测。'],
      },
    ],
    practice: '在本地沙盒环境中针对测试虚拟机执行 Nmap 服务版本探测 (nmap -sV 127.0.0.1)。',
    quiz: {
      question: '在 Nmap 扫描中，带上 -sV 参数能够为管理员提供什么关键情报？',
      options: [
        '探测开放端口上正在运行的具体服务软件名称及精确版本号。',
        '直接导出该服务器管理员的明文密码。',
        '定位目标服务器所在的物理 GPS 经纬度。',
      ],
      explanation: '-sV 通过匹配应用层指纹 Banner 来推断所运行服务的具体版本信息。',
    },
  },
  'network-monitoring': {
    title: '网络入侵检测 (IDS) 与告警分析分流',
    summary: '基于 Snort/Suricata 实时监测异常流量并研判告警。',
    objective: '区分特征匹配型与基线异常型网络入侵检测系统。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['网络入侵检测系统 (IDS) 持续旁路分析流量，对比已知攻击特征规则或统计学基线，并在发现威胁时发出告警。'],
      },
      {
        title: '安全实践',
        paragraphs: ['持续调优规则集以抑制误报泛滥引起的告警疲劳。将网络 IDS 告警与主机日志联动分析，研判攻击是否真实得逞。'],
      },
    ],
    practice: '阅读一条概念性的 Snort 规则：alert tcp any any -> $HOME_NET any (flags:S; ...)，理解其如何捕获端口扫描行为。',
    quiz: {
      question: '入侵检测系统 (IDS) 与入侵防御系统 (IPS) 的最主要区别是什么？',
      options: [
        'IDS 仅对检测到的威胁产生告警；IPS 部署在通信链路中，能实时主动丢弃恶意攻击报文。',
        'IDS 仅用于数据库监控；IPS 仅用于智能手机保护。',
        'IPS 只能检测对外的 Web 流量。',
      ],
      explanation: 'IPS 具备串联阻断能力，能够在发现攻击特征的第一时间切断网络连接。',
    },
  },
  'network-wifi': {
    title: 'Wi-Fi 无线网络安全与边缘路由器加固',
    summary: '加固无线接入点 (AP)、配置 WPA3 加密并排查边缘设备弱口令。',
    objective: '部署 WPA3、开启访客隔离网络并规范路由器安全配置。',
    sections: [
      {
        title: '核心原理',
        paragraphs: ['无线电波能够穿透物理墙体向外传播。使用薄弱的加密协议（WEP/WPA）允许附近攻击者轻易监听抓包并爆破密码。'],
      },
      {
        title: '安全实践',
        paragraphs: ['全面采用 WPA3-Personal 或 802.1X WPA3-Enterprise。关闭不安全的 WPS 功能，将智能家居与访客划分至独立网段。'],
      },
    ],
    practice: '检查测试路由器的无线配置：确认启用 WPA3/WPA2-AES 加密、修改了默认管理员密码并禁用了外网远程管理接口。',
    quiz: {
      question: 'WPA3 无线安全协议通过引入何种技术有效抵御了离线字典暴力破解？',
      options: [
        '同时对等认证 (SAE) 机制。',
        '有线等效保密 (WEP)。',
        '临时密钥完整性协议 (TKIP)。',
      ],
      explanation: 'WPA3 使用 SAE 取代了传统四次握手，使攻击者无法再利用捕获的握手包做离线字典爆破。',
    },
  },
  'network-incident': {
    title: '网络安全事件应急响应与横向止血遏制',
    summary: '规范化执行事件分流、受害主机隔离、威胁清除与复盘总结。',
    objective: '在不破坏数字取证痕迹的前提下执行高效的网络隔离与止损。',
    sections: [
      {
        title: '核心原理',
        paragraphs: [
          '当确凿发生网络入侵时，应急响应团队必须以最快速度阻止威胁扩散，同时谨慎保留现场数据以供根因分析。',
          '变更前先核实告警、确认受影响资产及负责人、评估业务影响并记录判断依据。所有处置都应遵循组织授权和升级流程。',
        ],
      },
      {
        title: '安全实践',
        paragraphs: [
          '优先通过防火墙隔离受害子网通信，切忌盲目强制断电导致内存证据蒸发。在确认彻底清除威胁前切勿贸然恢复上线。',
          '使用经批准且范围最小的隔离策略，保留带有时区和保留期限信息的日志，并持续监控恢复后的系统。记录每项变更的批准人、时间以及满足恢复条件的依据。',
        ],
      },
    ],
    practice: '起草一份应急响应流程图：从接收高危 IDS 告警、主机网络隔离、镜像保全到安全复盘的各步骤责任分工。',
    quiz: {
      question: '当确认某台服务器正在遭受活跃的网络黑客入侵控制时，第一优先处置动作应当是什么？',
      options: [
        '在网络层面快速切断该机器的通信隔离受害者，同时保留系统开机状态以便提取物理内存。',
        '立即格式化硬盘并重新安装操作系统。',
        '在社交媒体上公开发布被黑详情。',
      ],
      explanation: '网络隔离可以立即阻断攻击者向内网渗透，同时保持开机能完整保留宝贵的内存取证数据。',
    },
  },
};

export function getLocalizedLearningModules(focusId: FocusId, language: Language): LearningModule[] {
  const baseModules = LEARNING_MODULES[focusId] || [];
  if (language === 'ID') {
    return baseModules.map((mod) => {
      const extension = LEARNING_EXTENSIONS[mod.id];
      return extension
        ? { ...mod, sections: [...mod.sections, extension] }
        : mod;
    });
  }

  const dictionary = language === 'ZH' ? ZH_MODULES : EN_MODULES;

  return baseModules.map((mod) => {
    const loc = dictionary[mod.id];
    if (!loc) return mod;

    return {
      ...mod,
      title: loc.title || mod.title,
      summary: loc.summary || mod.summary,
      objective: loc.objective || mod.objective,
      sections: loc.sections || mod.sections,
      practice: loc.practice || mod.practice,
      quiz: loc.quiz
        ? {
            ...mod.quiz,
            question: loc.quiz.question || mod.quiz.question,
            options: loc.quiz.options ? (loc.quiz.options as [string, string, string]) : mod.quiz.options,
            explanation: loc.quiz.explanation || mod.quiz.explanation,
          }
        : mod.quiz,
    };
  });
}

export function getLocalizedLearningModule(
  focusId: FocusId,
  moduleId: string,
  language: Language,
): LearningModule | undefined {
  const modules = getLocalizedLearningModules(focusId, language);
  return modules.find((m) => m.id === moduleId);
}
