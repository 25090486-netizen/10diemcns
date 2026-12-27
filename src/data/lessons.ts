import type { UiLocale } from '../types/valentime';

export interface LessonEntry {
  id: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  label: Record<UiLocale, string>;
  title: Record<UiLocale, string>;
  summary: Record<UiLocale, string>;
  lesson: Record<UiLocale, string>;
  reflection: Record<UiLocale, string>;
}

export interface ReflectionLetter {
  eyebrow: string;
  heading: string;
  salutation: string;
  paragraphs: string[];
  signOff: string;
}

export const REFLECTION_LETTER: Record<UiLocale, ReflectionLetter> = {
  vi: {
    eyebrow: 'Tâm thư sau hành trình',
    heading: 'Đôi dòng nhìn lại chặng đường Công nghệ số & AI',
    salutation: 'Gửi Thầy / Cô và chính mình của sau này,',
    paragraphs: [
      'Khi mới bắt đầu học phần này, mình từng nghĩ công nghệ số và trí tuệ nhân tạo chỉ là những công cụ giúp làm bài nhanh hơn. Nhưng đi qua trọn 7 bài tập — từ quản lý tệp trên Windows, thẩm định 12 nguồn học thuật, dùng AI tổng hợp tài liệu, phối hợp nhóm online, thiết kế dự án Money Smart, tìm hiểu nguyên tắc đạo đức AI cho tới phân tích diễn ngôn báo chí — mình nhận ra điều quý giá nhất chính là tư duy chủ động và khả năng kiểm chứng.',
      'Có những buổi ngồi trước màn hình tới khuya, chụp lại từng minh chứng, kiểm tra từng DOI, sửa từng dòng chữ tiếng Việt trong infographic do AI tạo ra cho chuẩn dấu. Những lúc ấy dạy mình rằng AI mở đường rất nhanh, nhưng sự cẩn trọng, đạo đức học thuật và dấu ấn cá nhân của con người mới làm nên một sản phẩm thật sự đáng tin.',
      'Trang web này không chỉ lưu lại đầy đủ 7 bài tập hay những khung ảnh kỷ niệm, mà còn là cách mình nhìn lại sự trưởng thành từng chút một của bản thân — biết ơn Thầy / Cô đã dẫn dắt, cảm ơn đồng đội Nhóm 18 và trân trọng cả những thiếu sót đã giúp mình làm tốt hơn mỗi ngày.',
    ],
    signOff: 'Thân mến, Phương Anh — 2026',
  },
  en: {
    eyebrow: 'Personal Reflection Letter',
    heading: 'Looking back on my Digital Technology & AI journey',
    salutation: 'Dear Instructor and my future self,',
    paragraphs: [
      'When I first began this course, I thought digital tools and AI were simply shortcuts for finishing assignments faster. Working through all seven assignments — from Windows file management, evaluating 12 academic sources, AI-assisted literature synthesis, online teamwork, the Money Smart content project, responsible AI ethics, to news discourse analysis — showed me that proactive thinking and verification matter most.',
      'There were late nights capturing step-by-step evidence, checking every DOI, and fixing Vietnamese typography on AI-generated infographics. Those moments reminded me that while AI accelerates exploration, human judgment, academic integrity, and personal craft create work worth trusting.',
      'This site is more than an archive of seven PDFs and keepsake photos — it records steady growth after each milestone, with deep gratitude for your guidance, my Group 18 teammates, and every lesson that pushed me to improve.',
    ],
    signOff: 'Warmly, Phuong Anh — 2026',
  },
};

export const SEVEN_LESSONS: LessonEntry[] = [
  {
    id: 1,
    label: { vi: 'Bài 1 · B1CNS', en: 'Task 1 · B1CNS' },
    title: {
      vi: 'Quản lý tệp và thư mục trên Windows',
      en: 'Windows File & Folder Management',
    },
    summary: {
      vi: 'Thực hành trọn quy trình tạo, đổi tên, sao chép, di chuyển, xóa thường/vĩnh viễn (Shift + Delete) và khôi phục trong Recycle Bin kèm 13 ảnh minh chứng.',
      en: 'Practiced creating, renaming, copying, moving, deleting (Delete vs Shift+Delete), and restoring files via Recycle Bin with 13 evidence screenshots.',
    },
    lesson: {
      vi: 'Tổ chức cây thư mục rõ ràng, đặt tên nhất quán và nhớ phím tắt (Win+E, F2, Ctrl+C/X/V) giúp làm việc gọn gàng, tránh thất lạc hoặc xóa nhầm dữ liệu.',
      en: 'Clean folder hierarchy, consistent naming, and shortcuts (Win+E, F2, Ctrl+C/X/V) keep work orderly and prevent accidental loss.',
    },
    reflection: {
      vi: 'Luôn kiểm tra kỹ đường dẫn và tên tệp trước khi dùng Shift + Delete và tránh để phần mở rộng lặp (.txt.txt).',
      en: 'Double-check paths before permanent deletion and watch out for duplicate file extensions (.txt.txt).',
    },
  },
  {
    id: 2,
    label: { vi: 'Bài 2 · B2CNS', en: 'Task 2 · B2CNS' },
    title: {
      vi: 'Đánh giá nguồn thông tin học thuật (Mỹ phẩm xanh & Tẩy xanh)',
      en: 'Evaluating Academic Sources (Green Cosmetics & Greenwashing)',
    },
    summary: {
      vi: 'Tổng hợp và chấm điểm 12 nguồn (10 bài báo khoa học + 2 văn bản chính thức FTC & EUR-Lex) theo 5 tiêu chí TG, XB, PP, TD, CN cho đề tài truyền thông xanh.',
      en: 'Compiled and scored 12 sources (10 peer-reviewed papers + 2 official FTC/EU docs) across 5 credibility criteria for green cosmetics.',
    },
    lesson: {
      vi: 'Chất lượng nghiên cứu phụ thuộc vào khả năng kiểm chứng DOI, bài gốc và phân biệt rõ nghiên cứu thực nghiệm với nguồn pháp lý bổ trợ.',
      en: 'Verify DOIs and original publishers, separating empirical studies from supporting regulatory documents.',
    },
    reflection: {
      vi: 'Cần cân nhắc quy mô mẫu và bối cảnh quốc gia để tránh khái quát hóa quá mức kết quả ngoài ngành mỹ phẩm Việt Nam.',
      en: 'Weigh sample sizes and national context before generalizing findings across industries.',
    },
  },
  {
    id: 3,
    label: { vi: 'Bài 3 · B3CNS', en: 'Task 3 · B3CNS' },
    title: {
      vi: 'Ứng dụng AI hỗ trợ tổng hợp tài liệu nghiên cứu khoa học',
      en: 'AI-Assisted Literature Review Synthesis',
    },
    summary: {
      vi: 'Phối hợp ChatGPT, Google Scholar/PubMed và Crossref cho đề tài chăm sóc người cao tuổi có AI (Zhang et al., 2025), rút ngắn thời gian ước tính ~36,7%.',
      en: 'Combined ChatGPT, Google Scholar/PubMed, and Crossref on AI elderly care adoption (Zhang et al., 2025), saving an estimated 36.7% time.',
    },
    lesson: {
      vi: 'AI rất mạnh khi gợi ý từ khóa và lập khung tóm tắt, nhưng tuyệt đối phải đối chiếu bài báo gốc để tránh trích dẫn bịa đặt (hallucination).',
      en: 'AI excels at keyword ideation and structured tables, yet original papers must be read to catch hallucinated citations.',
    },
    reflection: {
      vi: 'Cần mở rộng thêm số lượng bài báo, thang đo gốc và giữ giọng văn thận trọng (“gợi ý”, “cần kiểm chứng thêm”).',
      en: 'Expand the literature pool and maintain cautious academic phrasing instead of overclaiming.',
    },
  },
  {
    id: 4,
    label: { vi: 'Bài 4 · B4CNS', en: 'Task 4 · B4CNS' },
    title: {
      vi: 'Công cụ hợp tác trực tuyến trong dự án nhóm (Nhóm 18)',
      en: 'Online Collaboration Tools in Teamwork (Group 18)',
    },
    summary: {
      vi: 'Phối hợp liên kết 4 nền tảng Trello (quản lý việc), Google Docs (soạn thảo), Google Drive (lưu trữ) và Microsoft Teams (giao tiếp) cho dự án AI Care.',
      en: 'Integrated Trello, Google Docs, Google Drive, and Microsoft Teams to run the Group 18 AI Care project across one week.',
    },
    lesson: {
      vi: 'Công cụ số chỉ phát huy hiệu quả khi cả nhóm thống nhất vai trò từng nền tảng, quy tắc đặt tên tệp và thói quen cập nhật tiến độ đúng giờ.',
      en: 'Digital platforms only work when teams agree on tool roles, naming conventions, and timely status updates.',
    },
    reflection: {
      vi: 'Kiểm tra thông báo vào khung giờ cố định để tránh bị phân tán và chủ động xác nhận tiêu chí hoàn thành trước khi làm.',
      en: 'Check updates on fixed schedules to reduce noise and confirm acceptance criteria upfront.',
    },
  },
  {
    id: 5,
    label: { vi: 'Bài 5 · B5CNS', en: 'Task 5 · B5CNS' },
    title: {
      vi: 'Dự án sáng tạo nội dung số: MONEY SMART (50-30-20)',
      en: 'Digital Content Creation: MONEY SMART Infographic',
    },
    summary: {
      vi: 'Thiết kế infographic tài chính sinh viên bằng cách kết hợp 3 công cụ AI: ChatGPT (lập nội dung), DALL·E/ImageGen (minh họa) và Canva AI (hoàn thiện bố cục).',
      en: 'Created a student personal finance infographic combining ChatGPT (copy), DALL·E/ImageGen (visuals), and Canva AI (layout polish).',
    },
    lesson: {
      vi: 'Phối hợp đúng thế mạnh từng công cụ và tự biên tập lại chữ, số liệu, màu sắc giúp sản phẩm vừa đẹp mắt vừa giữ được đóng góp sáng tạo cá nhân.',
      en: 'Pairing each tool’s strength with human editing of text, numbers, and hierarchy keeps creative authorship genuine.',
    },
    reflection: {
      vi: 'Không dùng nguyên ảnh phẳng từ AI tạo ảnh vì dễ sai dấu tiếng Việt; luôn chuyển sang công cụ chỉnh sửa trực tiếp để rà lỗi.',
      en: 'Never ship raw AI-generated text inside images; recreate Vietnamese copy cleanly inside an editable design tool.',
    },
  },
  {
    id: 6,
    label: { vi: 'Bài 6 · B6CNS', en: 'Task 6 · B6CNS' },
    title: {
      vi: 'Sử dụng AI có trách nhiệm trong học tập & nghiên cứu',
      en: 'Responsible AI Use in Academia & Research',
    },
    summary: {
      vi: 'Đối chiếu hướng dẫn VNU-LIC, Quyết định 3354/QĐ-ĐHNN (ULIS) và UNESCO để xây dựng bộ 7 nguyên tắc cá nhân cùng infographic 6 nguyên tắc cốt lõi.',
      en: 'Cross-referenced VNU-LIC, ULIS Decision 3354, and UNESCO guidance to craft 7 personal rules and a 6-principle infographic.',
    },
    lesson: {
      vi: 'Ranh giới giữa hỗ trợ hợp lý và gian lận học thuật nằm ở sự minh bạch, mức độ AI can thiệp, trích dẫn đúng nguồn và trách nhiệm của người học.',
      en: 'The line between ethical help and misconduct comes down to transparency, proper citation, and personal accountability.',
    },
    reflection: {
      vi: 'Luôn lưu lại prompt/đầu ra để khai báo rõ ràng khi được yêu cầu và tuyệt đối không nhập dữ liệu nhạy cảm vào AI.',
      en: 'Archive prompts for transparent disclosure and never paste private or sensitive data into AI tools.',
    },
  },
  {
    id: 7,
    label: { vi: 'Bài 7 · B7CNS', en: 'Task 7 · B7CNS' },
    title: {
      vi: 'Phân tích sơ bộ diễn ngôn và tình cảm trong tin tức',
      en: 'Preliminary Discourse & Sentiment Analysis in News',
    },
    summary: {
      vi: 'Dùng ChatGPT hỗ trợ so sánh hai bài báo The Washington Post & TIME về thỏa thuận thương mại Hoa Kỳ – Việt Nam qua sắc thái, từ khóa và cách định khung.',
      en: 'Used ChatGPT to compare The Washington Post and TIME coverage of a US–Vietnam trade deal across tone, keywords, and framing.',
    },
    lesson: {
      vi: 'Cùng một sự kiện nhưng tiêu đề, thứ tự thông tin và từ khóa sẽ định hướng nhận thức rất khác nhau; AI hỗ trợ tổng hợp nhanh nhưng không thay việc đọc bài gốc.',
      en: 'Headlines, ordering, and keywords reshape how one event is perceived — AI speeds comparison but cannot replace reading the source.',
    },
    reflection: {
      vi: 'Cần tách bạch giữa dữ kiện đã xác nhận với nghi vấn dẫn lại và xem nhận định của AI chỉ là gợi ý tham khảo.',
      en: 'Separate verified facts from reported doubts and treat AI discourse interpretations strictly as suggestions.',
    },
  },
];

export const SUMMARY_PILLARS: Record<
  UiLocale,
  {
    heading: string;
    subtitle: string;
    pillars: { number: string; title: string; body: string }[];
  }
> = {
  vi: {
    heading: 'Tổng Kết Sau 7 Bài Tập',
    subtitle:
      'Ba giá trị cốt lõi mình giữ lại sau khi hoàn thành trọn 7 bài của học phần Công nghệ số & Trí tuệ nhân tạo.',
    pillars: [
      {
        number: '01',
        title: 'Kiểm chứng & Tư duy phản biện',
        body: 'Từ thẩm định 12 nguồn ở B2CNS, kiểm tra DOI ở B3CNS tới soi khung diễn ngôn báo chí ở B7CNS — luôn đọc nguồn gốc trước khi tin.',
      },
      {
        number: '02',
        title: 'Làm chủ AI có trách nhiệm',
        body: 'Biết kết hợp AI sáng tạo ở B5CNS song hành với đạo đức học thuật, bảo vệ dữ liệu và minh bạch theo chuẩn VNU-LIC, ULIS & UNESCO ở B6CNS.',
      },
      {
        number: '03',
        title: 'Kỹ năng số & Tinh thần làm việc nhóm',
        body: 'Nền tảng quản lý tệp bài bản ở B1CNS và phối hợp nhịp nhàng trên Trello, Docs, Drive, Teams ở B4CNS giúp biến ý tưởng thành sản phẩm thật.',
      },
    ],
  },
  en: {
    heading: 'Overall Synthesis After 7 Assignments',
    subtitle:
      'Three core values I am carrying forward after completing all seven assignments in Digital Technology & AI.',
    pillars: [
      {
        number: '01',
        title: 'Verify with critical thinking',
        body: 'From scoring 12 sources (B2CNS) and checking DOIs (B3CNS) to news framing (B7CNS) — always read the primary source first.',
      },
      {
        number: '02',
        title: 'Lead AI responsibly',
        body: 'Balance multi-tool AI creativity (B5CNS) with ethics, privacy, and transparent disclosure under VNU-LIC, ULIS & UNESCO guidelines (B6CNS).',
      },
      {
        number: '03',
        title: 'Solid digital habits & teamwork',
        body: 'Structured file workflows (B1CNS) and smooth coordination across Trello, Docs, Drive, and Teams (B4CNS) turn ideas into real deliverables.',
      },
    ],
  },
};
