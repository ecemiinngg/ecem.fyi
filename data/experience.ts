export type RoleLine = {
  title: string;
  dates: string;
  summary?: string;
};

export type Experience = {
  org: string;
  href?: string;
  location?: string;
  roles: RoleLine[];
};

export const experience: Experience[] = [
  {
    org: "Hardal",
    href: "https://usehardal.com",
    roles: [
      { title: "Product Marketing & Analytics Expert", dates: "Oct 2026 – present" },
      { title: "Data Analyst", dates: "Aug 2025 – Oct 2026" },
    ],
  },
  {
    org: "Boyner Grup",
    location: "İstanbul",
    roles: [{ title: "Digital Analytics Executive", dates: "Aug 2023 – Aug 2025" }],
  },
  {
    org: "AnalyticaHouse",
    roles: [
      {
        title: "Product & Web Analyst",
        dates: "Feb 2023 – Jul 2023",
        summary:
          "Web and app analytics, mostly for e-commerce clients: GA4 setup, advanced GTM, dataLayer on web and app, BigQuery and SQL, and Looker Studio reporting.",
      },
    ],
  },
  {
    org: "Netmera",
    roles: [
      {
        title: "Integration and Solution Engineer",
        dates: "Sep 2022 – Feb 2023",
        summary:
          "SDK integration into 120+ apps across banking, e-commerce, retail, telco, fintech, gaming, and media. iOS, Android, React, Flutter, and Unity, plus presales, POCs, and technical coordination.",
      },
      { title: "Integration Engineer, part-time", dates: "Mar 2022 – Sep 2022" },
      { title: "Intern Integration Engineer", dates: "Dec 2021 – Mar 2022" },
    ],
  },
];

export const earlierRoles: (RoleLine & { org: string })[] = [
  { org: "Interdisciplinary Technology Development Community", title: "Board Member", dates: "Oct 2020 – Jan 2023" },
  { org: "T3 Vakfı", title: "Robotics & Coding Instructor, seasonal", dates: "Jan 2022 – Feb 2022" },
  { org: "BlueRam Bilgi Teknolojileri", title: "Software Development Intern", dates: "Aug 2021 – Oct 2021" },
  { org: "BATKON Batarya Kontrol Teknolojileri", title: "Intern", dates: "Jul 2021 – Aug 2021" },
  { org: "AIESEC Türkiye", title: "Business Development Team Member", dates: "Oct 2020 – Dec 2020" },
  { org: "IEEE", title: "IEEE KÖK", dates: "Sep 2019 – Oct 2020" },
  { org: "IEEE", title: "ITKK", dates: "Aug 2018 – Sep 2019" },
];

export const education = [
  {
    school: "İstanbul Üniversitesi-Cerrahpaşa",
    credential: "BSc Electrical and Electronics Engineering",
    dates: "2017 – 2022",
  },
  {
    school: "İstanbul Üniversitesi",
    credential: "BSc Management Information Systems",
    dates: "2022 – present",
  },
];
