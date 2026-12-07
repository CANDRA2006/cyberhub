export type JournalReference = {
  title: string;
  journal: string;
  year: number;
  doi: string;
};

const reference = (
  title: string,
  journal: string,
  year: number,
  doi: string,
): JournalReference => ({ title, journal, year, doi });

const accessControl = reference('Automated reverse engineering of role-based access control policies of web applications', 'Journal of Systems and Software', 2022, '10.1016/j.jss.2021.111109');
const xssSurvey = reference('Twenty-two years since revealing cross-site scripting attacks: A systematic mapping and a comprehensive survey', 'Computer Science Review', 2024, '10.1016/j.cosrev.2024.100634');
const outputEncoding = reference('Taint Inference for Cross-Site Scripting in Context of URL Rewriting and HTML Sanitization', 'ETRI Journal', 2016, '10.4218/etrij.16.0115.0570');
const sqliSurvey = reference('SQL injection attack: Detection, prioritization & prevention', 'Journal of Information Security and Applications', 2024, '10.1016/j.jisa.2024.103871');
const csrf = reference('Study of Cross-Site Request Forgery on Web-Based Application: Exploitations and Preventions', 'Procedia Computer Science', 2023, '10.1016/j.procs.2023.10.506');
const httpSecurity = reference('A hands-on gaze on HTTP/3 security through the lens of HTTP/2 and a public dataset', 'Computers & Security', 2023, '10.1016/j.cose.2022.103051');
const sessionSecurity = reference('Measuring Web Session Security at Scale', 'Computers & Security', 2021, '10.1016/j.cose.2021.102472');
const ssrf = reference('SSRFinder: SSRF vulnerability detection and validation based on program dependency graphs and pre-trained models', 'Expert Systems with Applications', 2026, '10.1016/j.eswa.2026.132725');
const apiSecurity = reference('Bridging the Gap in Web API Security: A Systematic Review of Vulnerabilities, Misuse Patterns, and Developer Challenges', 'Software', 2026, '10.3390/software5020025');
const dependencySecurity = reference('Detection, assessment and mitigation of vulnerabilities in open source dependencies', 'Empirical Software Engineering', 2021, '10.1007/s10664-020-09830-x');
const webAuth = reference('A security analysis of authentication and authorization implemented in web applications based on the REST architecture', 'Journal of Computer Sciences Institute', 2020, '10.35784/jcsi.1925');

const chainOfCustody = reference('Protecting Digital Evidence Integrity and Preserving Chain of Custody', 'Journal of Digital Forensics, Security and Law', 2017, '10.15394/jdfsl.2017.1478');
const acquisition = reference('An “order of data acquisition” for digital forensic investigations', 'Journal of Forensic Sciences', 2022, '10.1111/1556-4029.14979');
const fileMetadata = reference('On the role of file system metadata in digital forensics', 'Digital Investigation', 2004, '10.1016/j.diin.2004.10.002');
const timestampForensics = reference('A practical approach to detecting file timestamp manipulation for digital forensic investigations', 'Expert Systems with Applications', 2025, '10.1016/j.eswa.2025.128630');
const logForensics = reference('A survey on forensic investigation of operating system logs', 'Digital Investigation', 2019, '10.1016/j.diin.2019.02.005');
const hashForensics = reference('Digital Evidence Integrity System Using SHA-256 Hashing for Digital Forensic Data Tracking', 'International Journal of Informatics and Computer Science', 2026, '10.30865/ijics.v10i2.9999');
const memoryForensics = reference('A Comprehensive Literature Review on Volatile Memory Forensics', 'Electronics', 2024, '10.3390/electronics13153026');
const networkForensics = reference('Packet analysis for network forensics: A comprehensive survey', 'Forensic Science International: Digital Investigation', 2020, '10.1016/j.fsidi.2019.200892');
const malwareForensics = reference('Forensic investigation and analysis of malware in Windows OS', 'International Journal of Electronic Security and Digital Forensics', 2025, '10.1504/IJESDF.2025.143477');
const forensicReporting = reference('What does a digital forensics opinion look like? A comparative study of digital forensics and forensic science reporting practices', 'Science & Justice', 2021, '10.1016/j.scijus.2021.06.010');

const authenticatedEncryption = reference('Authenticated Encryption Schemes: A Systematic Review', 'IEEE Access', 2022, '10.1109/ACCESS.2022.3147201');
const keyManagement = reference('Improving the ISO/IEC 11770 standard for key management techniques', 'International Journal of Information Security', 2016, '10.1007/s10207-015-0306-9');
const digitalSignature = reference('A Digital Signature Scheme Secure Against Adaptive Chosen-Message Attacks', 'SIAM Journal on Computing', 1988, '10.1137/0217017');
const passwordHashing = reference('Comparison of Argon2id and Bcrypt with Default Parameters in Performance and Security Aspect for Secure Authentication', 'Procedia Computer Science', 2025, '10.1016/j.procs.2025.08.293');
const webPki = reference('On the Complexity of the Web’s PKI: Evaluating Certificate Validation of Mobile Browsers', 'IEEE Transactions on Dependable and Secure Computing', 2024, '10.1109/TDSC.2023.3255869');
const cryptoMisuse = reference('Can generative AI detect and fix real-world cryptographic misuses?', 'Journal of Systems and Software', 2026, '10.1016/j.jss.2025.112650');
const ctfLearning = reference('Cybersecurity knowledge and skills taught in capture the flag challenges', 'Computers & Security', 2021, '10.1016/j.cose.2020.102154');

const routingSecurity = reference('Toward the mutual routing security in wide area networks: A scoping review of current threats and countermeasures', 'Computer Networks', 2023, '10.1016/j.comnet.2023.109778');
const dnsSecurity = reference('Domain name system security and privacy: A contemporary survey', 'Computer Networks', 2021, '10.1016/j.comnet.2020.107699');
const firewallPolicy = reference('Mining a high level access control policy in a network with multiple firewalls', 'Journal of Information Security and Applications', 2015, '10.1016/j.jisa.2014.10.010');
const networkSegmentation = reference('A Formal Approach to Network Segmentation', 'Computers & Security', 2021, '10.1016/j.cose.2020.102162');
const alertCorrelation = reference('A Survey of Intrusion Alert Correlation and Its Design Considerations', 'IETE Technical Review', 2014, '10.1080/02564602.2014.906864');
const wifiSecurity = reference('Wireless Security Protocols WPA3: A Systematic Literature Review', 'IEEE Access', 2023, '10.1109/ACCESS.2023.3322931');
const incidentResponse = reference('On Incident Handling and Response: A state-of-the-art approach', 'Computers & Security', 2006, '10.1016/j.cose.2005.09.006');
const networkScanning = reference('Deep mining port scans from darknet', 'International Journal of Network Management', 2019, '10.1002/nem.2065');

export const LEARNING_REFERENCES: Record<string, JournalReference[]> = {
  'web-http': [httpSecurity],
  'web-trust-boundaries': [accessControl],
  'web-input-validation': [outputEncoding, xssSurvey],
  'web-sqli': [sqliSurvey],
  'web-xss': [xssSurvey],
  'web-csrf': [csrf],
  'web-auth-sessions': [sessionSecurity, webAuth],
  'web-files-ssrf': [ssrf, apiSecurity],
  'web-api-security': [apiSecurity, webAuth],
  'web-config-dependencies': [dependencySecurity],
  'web-test-report': [apiSecurity, webAuth],
  'web-capstone-review': [apiSecurity, webAuth],
  'forensics-ethics': [chainOfCustody],
  'forensics-preservation': [acquisition, chainOfCustody],
  'forensics-filesystems': [fileMetadata],
  'forensics-timeline': [timestampForensics, fileMetadata],
  'forensics-logs': [logForensics],
  'forensics-hashes': [hashForensics, chainOfCustody],
  'forensics-memory': [memoryForensics, acquisition],
  'forensics-endpoints': [malwareForensics, logForensics],
  'forensics-network': [networkForensics],
  'forensics-malware-triage': [malwareForensics, memoryForensics],
  'forensics-report': [forensicReporting, chainOfCustody],
  'forensics-capstone-case': [forensicReporting, acquisition, chainOfCustody],
  'crypto-foundations': [authenticatedEncryption],
  'crypto-encoding-hash': [hashForensics, authenticatedEncryption],
  'crypto-symmetric': [authenticatedEncryption],
  'crypto-key-management': [keyManagement],
  'crypto-public-key': [digitalSignature, webPki],
  'crypto-rsa-signatures': [digitalSignature, webPki],
  'crypto-randomness': [authenticatedEncryption],
  'crypto-passwords': [passwordHashing],
  'crypto-tls': [webPki],
  'crypto-misuse': [cryptoMisuse, authenticatedEncryption],
  'crypto-ctf': [ctfLearning],
  'crypto-capstone-design': [cryptoMisuse, authenticatedEncryption, keyManagement],
  'network-models': [routingSecurity, networkSegmentation],
  'network-l2-routing': [routingSecurity],
  'network-dns': [dnsSecurity],
  'network-tls': [webPki],
  'network-firewalls': [firewallPolicy],
  'network-segmentation': [networkSegmentation],
  'network-packet-capture': [networkForensics],
  'network-service-inventory': [networkScanning],
  'network-monitoring': [alertCorrelation],
  'network-wifi': [wifiSecurity],
  'network-incident': [incidentResponse],
  'network-capstone-defense': [networkSegmentation, alertCorrelation, incidentResponse],
};
