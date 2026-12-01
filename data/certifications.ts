export type Certification = {
  title: string;
  issuer: string;
  date?: string;
  verifyUrl?: string;
};

/** Newest dated credentials first, then undated ones in source order. */
export const certifications: Certification[] = [
  {
    title: "Yeni Başlayanlar İçin DevOps Eğitimi",
    issuer: "Techcareer.net",
    date: "Feb 2025",
    verifyUrl: "https://certificates.techcareer.net/tr/verify/58143290773908",
  },
  {
    title: "Yapay Zekaya İlk Adım",
    issuer: "Global AI Hub",
    date: "May 2023",
    verifyUrl:
      "https://globalaihub.com/certificate-share/eyJ1c2VyLWlkIjo2MDk0LCJjb3Vyc2UtaWQiOjU5MjA1LCJjZXJ0LWlkIjoiNzMwNjUifQ%3D%3D",
  },
  {
    title: "Python'u Öğrenme",
    issuer: "LinkedIn Learning",
    date: "Apr 2023",
    verifyUrl:
      "https://www.linkedin.com/learning/certificates/312e03f90d714ba2dad37a16a5e8b683a467339b24155169fcb23815de6b1415/",
  },
  {
    title: "Google Analytics",
    issuer: "Google",
    date: "Jan 2023",
  },
  {
    title: "WEB 201 Sertifikası",
    issuer: "Turkcell Geleceği Yazanlar",
    date: "Nov 2022",
    verifyUrl: "https://gelecegiyazanlar.turkcell.com.tr/certificate/dWlkMjI5MjY4Y2lkNTcwcWlkMTA5ZW5k",
  },
  {
    title: "Advanced Google Analytics",
    issuer: "Google",
    verifyUrl: "https://analytics.google.com/analytics/academy/certificate/fcWh1B7VSGG3OY38COTCoA",
  },
  {
    title: "Google Tag Manager Fundamentals",
    issuer: "Google",
    verifyUrl: "https://analytics.google.com/analytics/academy/certificate/4PnPk_a1Rr24nNz1Ydz7Qg",
  },
  {
    title: "Introduction to Data Studio",
    issuer: "Google",
    verifyUrl: "https://analytics.google.com/analytics/academy/certificate/RLEGTiVXSVSr8nZ4gDgnnw",
  },
  {
    title: "Master Google Tag Manager: Go From Beginner to Advanced",
    issuer: "Udemy",
    verifyUrl: "https://www.udemy.com/certificate/UC-7f5da88c-806d-47fb-af25-006e8d497c3c/",
  },
  {
    title: "Introduction to Machine Learning",
    issuer: "Global AI Hub",
  },
];
