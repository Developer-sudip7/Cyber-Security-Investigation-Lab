// ============================================================
// CASE DATA — PRESERVED SOURCE OF TRUTH
// Extracted programmatically from the original index.html.
// Every id, evidence label, evidence content, question text,
// answer, option order, and investigation note is UNCHANGED.
// Only additive, non-destructive metadata (difficulty, evidence
// type icons) has been layered on top — it does not alter any
// case content, answer key, or scoring.
// ============================================================

const CASES = [
  {
    id: 1,
    caseNumber: '01',
    title: `The Fake Login`,
    difficulty: 'Easy',
    evidence: [
      { id: '01-A', type: `Suspicious Email`, content: `URGENT! Your college account will be suspended. Verify your password immediately.` },
      { id: '01-B', type: `Sender Address`, content: `support@college-verify.com — not the official college domain.` },
      { id: '01-C', type: `Login Log`, content: `18:42 — Kolkata — Normal\\n19:03 — Kolkata — Normal\\n19:07 — Unknown IP — Successful` },
      { id: '01-D', type: `Website URL`, content: `college-verification.com/login` },
      { id: '01-E', type: `Browser History`, content: `19:02 — visited the suspicious verification website.` },
    ],
    questions: [
      {
        text: `What type of attack?`,
        correct: `Phishing`,
        options: [
          `DDoS`,
          `Phishing`,
          `Ransomware`,
          `Brute Force`,
        ],
      },
      {
        text: `Attacker goal?`,
        correct: `Credential Theft`,
        options: [
          `Credential Theft`,
          `Backup`,
          `Update`,
          `Speed test`,
        ],
      },
      {
        text: `Best supporting evidence?`,
        correct: `Evidence 01-A and 01-B`,
        options: [
          `01-C only`,
          `Evidence 01-A and 01-B`,
          `01-E only`,
          `None`,
        ],
      },
      {
        text: `First response?`,
        correct: `Change credentials and report the phishing attempt`,
        options: [
          `Reply`,
          `Change credentials and report the phishing attempt`,
          `Forward`,
          `Disable router`,
        ],
      },
    ],
    investigationNote: `Phishing led to a fake login page and likely credential theft.`,
  },
  {
    id: 2,
    caseNumber: '02',
    title: `The Weak Password`,
    difficulty: 'Easy',
    evidence: [
      { id: '02-A', type: `Password Policy`, content: `Minimum 8 characters recommended; unique passwords required.` },
      { id: '02-B', type: `Login Attempts`, content: `02:14 failed\\n02:14 failed\\n02:15 failed\\n02:15 failed\\n02:16 successful` },
      { id: '02-C', type: `Recovered Password Pattern`, content: `rahul2005` },
      { id: '02-D', type: `Attacker Wordlist`, content: `rahul\\n2005\\nrahul2005\\nrahul123` },
      { id: '02-E', type: `Security Log`, content: `Multiple attempts from the same IP.` },
    ],
    questions: [
      {
        text: `Attack pattern?`,
        correct: `Brute Force`,
        options: [
          `Phishing`,
          `Brute Force`,
          `DDoS`,
          `Ransomware`,
        ],
      },
      {
        text: `Why vulnerable?`,
        correct: `Predictable personal information`,
        options: [
          `Encrypted`,
          `Predictable personal information`,
          `Too long`,
          `MFA`,
        ],
      },
      {
        text: `Best evidence pair?`,
        correct: `Evidence 02-B and 02-D`,
        options: [
          `02-A`,
          `Evidence 02-B and 02-D`,
          `02-C`,
          `None`,
        ],
      },
      {
        text: `Prevention?`,
        correct: `Strong unique password and MFA`,
        options: [
          `Reuse`,
          `Strong unique password and MFA`,
          `Share`,
          `Disable alerts`,
        ],
      },
    ],
    investigationNote: `Repeated attempts and a predictable password pattern indicate password guessing.`,
  },
  {
    id: 3,
    caseNumber: '03',
    title: `The Infected USB`,
    difficulty: 'Medium',
    evidence: [
      { id: '03-A', type: `USB Label`, content: `FREE_MOVIE.exe` },
      { id: '03-B', type: `Antivirus Log`, content: `Threat detected: Trojan.Generic` },
      { id: '03-C', type: `File Properties`, content: `Executable file disguised as a movie.` },
      { id: '03-D', type: `System Activity`, content: `Unknown process started immediately after USB insertion.` },
      { id: '03-E', type: `Network Log`, content: `Compromised PC attempted connection to an unknown server.` },
    ],
    questions: [
      {
        text: `Threat?`,
        correct: `Trojan/Malware`,
        options: [
          `Trojan/Malware`,
          `DDoS`,
          `Phishing`,
          `SQL Injection`,
        ],
      },
      {
        text: `Delivery method?`,
        correct: `USB/removable media`,
        options: [
          `USB/removable media`,
          `Email`,
          `DNS`,
          `Speaker`,
        ],
      },
      {
        text: `Confirmation?`,
        correct: `Evidence 03-B and 03-D`,
        options: [
          `03-A`,
          `Evidence 03-B and 03-D`,
          `03-E`,
          `None`,
        ],
      },
      {
        text: `Response?`,
        correct: `Isolate computer and investigate/remove malware`,
        options: [
          `Keep using`,
          `Isolate computer and investigate/remove malware`,
          `Copy file`,
          `Disable monitor`,
        ],
      },
    ],
    investigationNote: `A disguised executable on removable media triggered a Trojan and suspicious process.`,
  },
  {
    id: 4,
    caseNumber: '04',
    title: `The Ransomware Incident`,
    difficulty: 'Hard',
    evidence: [
      { id: '04-A', type: `Screen Message`, content: `YOUR FILES HAVE BEEN ENCRYPTED. PAYMENT REQUIRED.` },
      { id: '04-B', type: `File Extensions`, content: `student_data.pdf.locked\\nmarks.xlsx.locked\\nproject.docx.locked` },
      { id: '04-C', type: `Security Status`, content: `Endpoint protection was disabled shortly before encryption.` },
      { id: '04-D', type: `Email Attachment`, content: `Scholarship_Form.zip` },
      { id: '04-E', type: `Timeline`, content: `10:02 email received\\n10:05 ZIP opened\\n10:07 security disabled\\n10:08 files encrypted` },
    ],
    questions: [
      {
        text: `Incident?`,
        correct: `Ransomware`,
        options: [
          `Ransomware`,
          `Phishing`,
          `DDoS`,
          `Brute Force`,
        ],
      },
      {
        text: `Entry point?`,
        correct: `Malicious email attachment`,
        options: [
          `Malicious email attachment`,
          `USB`,
          `Wi-Fi`,
          `Password manager`,
        ],
      },
      {
        text: `Timeline evidence?`,
        correct: `Evidence 04-D and 04-E`,
        options: [
          `04-A`,
          `Evidence 04-D and 04-E`,
          `04-B`,
          `None`,
        ],
      },
      {
        text: `First response?`,
        correct: `Isolate systems and preserve evidence`,
        options: [
          `Pay`,
          `Isolate systems and preserve evidence`,
          `Delete logs`,
          `Reconnect`,
        ],
      },
    ],
    investigationNote: `The timeline connects a malicious attachment with file encryption; containment and evidence preservation are the first response.`,
  },
  {
    id: 5,
    caseNumber: '05',
    title: `The Fake College Website`,
    difficulty: 'Medium',
    evidence: [
      { id: '05-A', type: `Website`, content: `Near-copy of the official college admission page.` },
      { id: '05-B', type: `URL`, content: `college-admission-2026.net` },
      { id: '05-C', type: `Official Domain`, content: `college.edu.in` },
      { id: '05-D', type: `Form Fields`, content: `Name • Phone • Email • Password • OTP` },
      { id: '05-E', type: `Message`, content: `Submit your OTP to complete verification.` },
    ],
    questions: [
      {
        text: `Threat?`,
        correct: `Credential/OTP phishing`,
        options: [
          `Credential/OTP phishing`,
          `DDoS`,
          `Ransomware`,
          `Hardware fault`,
        ],
      },
      {
        text: `Suspicious URL because?`,
        correct: `It does not match the official domain`,
        options: [
          `Too short`,
          `It does not match the official domain`,
          `HTTPS`,
          `Contains a year`,
        ],
      },
      {
        text: `Why OTP dangerous?`,
        correct: `It can enable account takeover`,
        options: [
          `Graphics`,
          `It can enable account takeover`,
          `Wi-Fi`,
          `Verify monitor`,
        ],
      },
      {
        text: `Best action?`,
        correct: `Use official domain and never share OTP`,
        options: [
          `Share OTP`,
          `Use official domain and never share OTP`,
          `Download page`,
          `Reply`,
        ],
      },
    ],
    investigationNote: `The site impersonates the college and attempts to capture credentials and OTPs.`,
  },
  {
    id: 6,
    caseNumber: '06',
    title: `The Social Engineering Call`,
    difficulty: 'Easy',
    evidence: [
      { id: '06-A', type: `Call Transcript`, content: `“I am from the IT department. Your account has a security issue.”` },
      { id: '06-B', type: `Caller`, content: `Unknown personal number.` },
      { id: '06-C', type: `Requested`, content: `Username • Password • OTP` },
      { id: '06-D', type: `IT Policy`, content: `IT staff never request passwords or OTPs by phone.` },
      { id: '06-E', type: `Timing`, content: `Call arrived two minutes after a password-reset email.` },
    ],
    questions: [
      {
        text: `Technique?`,
        correct: `Social Engineering / Vishing`,
        options: [
          `Social Engineering / Vishing`,
          `DDoS`,
          `Ransomware`,
          `Port Scanning`,
        ],
      },
      {
        text: `Suspicious request?`,
        correct: `Caller asks for password and OTP`,
        options: [
          `Hello`,
          `Caller asks for password and OTP`,
          `Short call`,
          `Digits`,
        ],
      },
      {
        text: `Policy evidence?`,
        correct: `Evidence 06-C and 06-D`,
        options: [
          `06-A`,
          `Evidence 06-C and 06-D`,
          `06-B`,
          `None`,
        ],
      },
      {
        text: `Response?`,
        correct: `End call and verify through an official channel`,
        options: [
          `Give OTP`,
          `End call and verify through an official channel`,
          `Call back`,
          `Post password`,
        ],
      },
    ],
    investigationNote: `Authority and urgency were used to trick the victim into revealing authentication secrets.`,
  },
  {
    id: 7,
    caseNumber: '07',
    title: `The Hidden Malware`,
    difficulty: 'Medium',
    evidence: [
      { id: '07-A', type: `Task Manager`, content: `unknown_process.exe — CPU 92%` },
      { id: '07-B', type: `Download History`, content: `free_video_editor_crack.exe` },
      { id: '07-C', type: `Antivirus Log`, content: `Suspicious executable detected` },
      { id: '07-D', type: `Network Activity`, content: `Unknown process continuously sends data outside the system.` },
      { id: '07-E', type: `File Location`, content: `Downloads/crack/` },
    ],
    questions: [
      {
        text: `Likely source?`,
        correct: `Cracked software`,
        options: [
          `Cracked software`,
          `Official update`,
          `Printer driver`,
          `Cloud backup`,
        ],
      },
      {
        text: `Possible exfiltration clue?`,
        correct: `Evidence 07-D`,
        options: [
          `07-A`,
          `Evidence 07-D`,
          `07-B`,
          `None`,
        ],
      },
      {
        text: `Threat category?`,
        correct: `Malware`,
        options: [
          `Malware`,
          `DDoS`,
          `Phishing`,
          `Hardware fault`,
        ],
      },
      {
        text: `Response?`,
        correct: `Isolate host and investigate/remove malicious software`,
        options: [
          `Ignore`,
          `Isolate host and investigate/remove malicious software`,
          `Share crack`,
          `Disable backups`,
        ],
      },
    ],
    investigationNote: `A cracked executable is associated with a suspicious process and outbound data transfer.`,
  },
  {
    id: 8,
    caseNumber: '08',
    title: `The Data Breach`,
    difficulty: 'Hard',
    evidence: [
      { id: '08-A', type: `Database Log`, content: `03:12 — Large data export` },
      { id: '08-B', type: `User Account`, content: `admin_backup` },
      { id: '08-C', type: `Login Location`, content: `Unusual location and time for this account.` },
      { id: '08-D', type: `Export File`, content: `students_2026.csv — 1.8 GB` },
      { id: '08-E', type: `Access History`, content: `This account had never exported a dataset this large before.` },
    ],
    questions: [
      {
        text: `Incident?`,
        correct: `Unauthorized data exfiltration`,
        options: [
          `Unauthorized data exfiltration`,
          `DDoS`,
          `Ransomware`,
          `Phishing`,
        ],
      },
      {
        text: `Account?`,
        correct: `admin_backup`,
        options: [
          `guest`,
          `student01`,
          `admin_backup`,
          `printer`,
        ],
      },
      {
        text: `Why anomalous?`,
        correct: `Large unusual export from unusual login`,
        options: [
          `File name`,
          `Large unusual export from unusual login`,
          `Account exists`,
          `Storage`,
        ],
      },
      {
        text: `First response?`,
        correct: `Contain account and preserve audit logs`,
        options: [
          `Delete logs`,
          `Contain account and preserve audit logs`,
          `Publish data`,
          `Ignore`,
        ],
      },
    ],
    investigationNote: `A large unusual export from an administrator-linked account suggests unauthorized data exfiltration.`,
  },
  {
    id: 9,
    caseNumber: '09',
    title: `The Insider`,
    difficulty: 'Hard',
    evidence: [
      { id: '09-A', type: `File Access`, content: `23:43 — confidential.pdf opened` },
      { id: '09-B', type: `User`, content: `Employee ID: E104` },
      { id: '09-C', type: `USB Log`, content: `23:47 — USB connected\\n23:49 — File copied` },
      { id: '09-D', type: `CCTV`, content: `E104 was inside the laboratory at that time.` },
      { id: '09-E', type: `Email Log`, content: `A copy later appeared in a personal email account.` },
    ],
    questions: [
      {
        text: `Threat?`,
        correct: `Insider Threat`,
        options: [
          `Insider Threat`,
          `DDoS`,
          `Ransomware`,
          `Brute Force`,
        ],
      },
      {
        text: `Exfiltration clue?`,
        correct: `USB copy followed by personal email appearance`,
        options: [
          `File name`,
          `USB copy followed by personal email appearance`,
          `CCTV`,
          `Employee ID`,
        ],
      },
      {
        text: `Connects user to action?`,
        correct: `Evidence 09-C and 09-D`,
        options: [
          `09-A`,
          `Evidence 09-C and 09-D`,
          `09-E`,
          `None`,
        ],
      },
      {
        text: `Response?`,
        correct: `Preserve evidence and restrict unauthorized access`,
        options: [
          `Delete CCTV`,
          `Preserve evidence and restrict unauthorized access`,
          `Confront`,
          `Share`,
        ],
      },
    ],
    investigationNote: `The evidence connects an employee to copying and externally sending a confidential file.`,
  },
  {
    id: 10,
    caseNumber: '10',
    title: `The Disappearing Data`,
    difficulty: 'Hard',
    evidence: [
      { id: '10-A', type: `Failed Logins`, content: `23:01 — 17 failed attempts` },
      { id: '10-B', type: `Admin Login`, content: `23:16 — Successful login` },
      { id: '10-C', type: `Deletion Log`, content: `23:18 — 4,281 files deleted` },
      { id: '10-D', type: `IP Address`, content: `Successful login originated from the college internal network.` },
      { id: '10-E', type: `CCTV`, content: `23:15–23:20 — authorised administrator was inside the server room.` },
    ],
    questions: [
      {
        text: `Strongest conclusion?`,
        correct: `Internal/insider access caused deletion`,
        options: [
          `External DDoS`,
          `Internal/insider access caused deletion`,
          `Ransomware`,
          `Phishing`,
        ],
      },
      {
        text: `Why external theory weak?`,
        correct: `Successful session came from internal network`,
        options: [
          `Server size`,
          `Successful session came from internal network`,
          `Failed attempts`,
          `File names`,
        ],
      },
      {
        text: `Connects login to admin presence?`,
        correct: `Evidence 10-D and 10-E`,
        options: [
          `10-A`,
          `Evidence 10-D and 10-E`,
          `10-C`,
          `None`,
        ],
      },
      {
        text: `First investigation step?`,
        correct: `Preserve logs/CCTV and investigate the admin session`,
        options: [
          `Erase logs`,
          `Preserve logs/CCTV and investigate the admin session`,
          `Restart all`,
          `Post publicly`,
        ],
      },
    ],
    investigationNote: `The failed logins are a red herring; the successful internal session and CCTV point to internal access.`,
  },
];

export { CASES };
export default CASES;
