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
      'Khi mới bắt đầu học phần này, mình từng nghĩ công nghệ số và trí tuệ nhân tạo chỉ là những công cụ khô khan để làm bài nhanh hơn. Nhưng đi qua từng buổi học và 7 bài tập nhỏ, mình nhận ra điều đáng giá nhất lại là cách mình biết đặt câu hỏi đúng, biết nghi ngờ trước những thông tin quá trơn tru và biết kiểm chứng mọi con số từ nguồn gốc.',
      'Có những tối ngồi trước màn hình tới khuya, thử đi thử lại một ý tưởng, chỉnh từng dòng nguồn tham khảo, từng khung ảnh, từng câu chữ cho tới khi thấy thật sự vừa ý. Những lúc vấp váp ấy dạy mình rằng AI có thể mở đường rất nhanh, nhưng chính sự kiên nhẫn, tư duy phản biện và dấu ấn cá nhân của con người mới làm nên một sản phẩm có hồn.',
      'Trang web này không chỉ để lưu giữ bài tập hay hình ảnh kỷ niệm, mà còn là cách mình ghi lại sự trưởng thành từng chút một của bản thân — biết ơn Thầy / Cô đã dẫn dắt, biết ơn những trải nghiệm đáng nhớ và trân trọng cả những sai sót đã giúp mình làm tốt hơn ở bài sau.',
    ],
    signOff: 'Thân mến, Phương Anh — 2026',
  },
  en: {
    eyebrow: 'Personal Reflection Letter',
    heading: 'Looking back on my Digital Technology & AI journey',
    salutation: 'Dear Instructor and my future self,',
    paragraphs: [
      'When I first began this course, I thought digital tools and AI were simply shortcuts for finishing assignments faster. Going through each class and seven assignments taught me that the real value lies in asking sharper questions, staying skeptical of overly polished claims, and verifying sources directly at their origin.',
      'There were late nights testing ideas over and over, checking every reference, refining each frame and paragraph until it felt honest and complete. Those stumbles reminded me that while AI accelerates exploration, it is human patience, judgment, and personality that give a piece of work its soul.',
      'This site is more than an archive of photos and files — it is a quiet record of growing a little braver and more thoughtful after every assignment, grateful for your guidance and for every mistake that taught me how to do better next time.',
    ],
    signOff: 'Warmly, Phuong Anh — 2026',
  },
};

export const SEVEN_LESSONS: LessonEntry[] = [
  {
    id: 1,
    label: { vi: 'Khởi Nguyên', en: 'Origin' },
    title: {
      vi: 'Làm quen tư duy số & định hướng cá nhân',
      en: 'Digital mindset & personal direction',
    },
    summary: {
      vi: 'Bước đầu xác lập mục tiêu học tập, sắp xếp không gian lưu trữ và hình thành thói quen làm việc có hệ thống.',
      en: 'Established learning goals, organized digital workspaces, and built a structured workflow.',
    },
    lesson: {
      vi: 'Chuẩn bị nền tảng gọn gàng ngay từ đầu giúp tiết kiệm rất nhiều thời gian ở các bài sau.',
      en: 'Setting up a clear structure early saves tremendous time in every following task.',
    },
    reflection: {
      vi: 'Cần lên kế hoạch mốc thời gian cụ thể hơn thay vì để sát hạn mới hoàn thiện.',
      en: 'Plan clearer milestones instead of polishing everything near the deadline.',
    },
  },
  {
    id: 2,
    label: { vi: 'Bài 2 · B2CNS', en: 'Task 2 · B2CNS' },
    title: {
      vi: 'Đánh giá nguồn thông tin học thuật (Truyền thông xanh & Tẩy xanh)',
      en: 'Evaluating academic sources (Green communication & Greenwashing)',
    },
    summary: {
      vi: 'Tổng hợp và chấm điểm 12 nguồn (10 bài báo khoa học + 2 nguồn chính thức) theo 5 tiêu chí TG, XB, PP, TD, CN cho đề tài mỹ phẩm xanh.',
      en: 'Compiled and scored 12 sources (10 peer-reviewed papers + 2 official documents) across 5 credibility criteria for green cosmetics.',
    },
    lesson: {
      vi: 'Không chỉ tìm nhiều tài liệu mà phải truy xuất DOI, đối chiếu bài gốc và phân biệt rõ nghiên cứu thực nghiệm với văn bản pháp lý bổ trợ.',
      en: 'Verify DOIs, check original publishers, and separate empirical studies from supporting legal guidelines.',
    },
    reflection: {
      vi: 'Chú ý thêm quy mô mẫu và bối cảnh quốc gia để tránh khái quát hóa quá mức kết quả nghiên cứu.',
      en: 'Weigh sample size and local context carefully before generalizing findings to Vietnam.',
    },
  },
  {
    id: 3,
    label: { vi: 'Đan Tâm', en: 'Devotion' },
    title: {
      vi: 'Chọn lọc, tổ chức và trình bày nội dung mạch lạc',
      en: 'Structuring and presenting ideas coherently',
    },
    summary: {
      vi: 'Rèn luyện cách chắt lọc ý chính, xây dựng bố cục rõ ràng để người đọc dễ nắm bắt thông điệp trọng tâm.',
      en: 'Practiced distilling core arguments and laying out clean structures for effortless reading.',
    },
    lesson: {
      vi: 'Một bài viết hay không nằm ở việc viết thật dài, mà ở việc mỗi đoạn đều mang đúng một giá trị rõ ràng.',
      en: 'Clarity beats length — every section should carry a single clear takeaway.',
    },
    reflection: {
      vi: 'Nên đọc lại toàn bộ từ góc nhìn người chấm để cắt bớt các câu lặp ý.',
      en: 'Review the draft from a reader’s perspective to trim repetitive phrasing.',
    },
  },
  {
    id: 4,
    label: { vi: 'Chiêm Nghiệm', en: 'Reflection' },
    title: {
      vi: 'Ứng dụng AI có trách nhiệm & giữ giọng văn riêng',
      en: 'Using AI responsibly while keeping a personal voice',
    },
    summary: {
      vi: 'Thực hành đặt câu lệnh (prompt) rõ ràng, kiểm tra chéo phản hồi của AI và biên tập lại theo góc nhìn cá nhân.',
      en: 'Practiced clear prompting, cross-checking AI responses, and rewriting outputs with authentic voice.',
    },
    lesson: {
      vi: 'AI là cộng sự gợi mở ý tưởng cực nhanh, nhưng người chịu trách nhiệm cuối cùng về sự trung thực vẫn là chính mình.',
      en: 'AI accelerates ideation, yet final accountability for accuracy always belongs to the human author.',
    },
    reflection: {
      vi: 'Học cách đặt điều kiện và bối cảnh cụ thể ngay trong câu hỏi thay vì sửa đi sửa lại quá nhiều lần.',
      en: 'Provide stronger context upfront in prompts rather than patching vague outputs repeatedly.',
    },
  },
  {
    id: 5,
    label: { vi: 'Kết Tinh', en: 'Distillation' },
    title: {
      vi: 'Kết hợp nội dung học thuật với thẩm mỹ thị giác',
      en: 'Blending academic substance with visual craft',
    },
    summary: {
      vi: 'Chuyển hóa thông tin và kỷ niệm thành trải nghiệm trực quan hài hòa qua bố cục, màu sắc và hình ảnh.',
      en: 'Translated information and memories into a cohesive visual experience with thoughtful layout and imagery.',
    },
    lesson: {
      vi: 'Hình thức đẹp không che lấp nội dung, mà nâng đỡ nội dung để người xem cảm thấy được trân trọng.',
      en: 'Good design does not replace substance — it respects the reader and elevates every detail.',
    },
    reflection: {
      vi: 'Cân bằng giữa hiệu ứng bắt mắt và khả năng đọc rõ ràng trên nhiều kích thước màn hình.',
      en: 'Balance expressive visuals with clean readability across desktop and mobile screens.',
    },
  },
  {
    id: 6,
    label: { vi: 'Dư Âm', en: 'Resonance' },
    title: {
      vi: 'Kiên nhẫn sửa lỗi và đón nhận góp ý',
      en: 'Iterative debugging and welcoming feedback',
    },
    summary: {
      vi: 'Học cách kiểm tra lại từng chi tiết nhỏ từ đường dẫn, định dạng tệp đến trải nghiệm khi người khác sử dụng thực tế.',
      en: 'Tested real-world edge cases from broken links and file formats to how others actually navigate the project.',
    },
    lesson: {
      vi: 'Sản phẩm chạy tốt trên máy mình chưa đủ — chỉ khi người khác mở lên mượt mà mới thật sự hoàn thành.',
      en: 'Working on one machine is never the finish line — true completion means others experience it seamlessly.',
    },
    reflection: {
      vi: 'Chủ động kiểm thử sớm và lưu trữ bản sao an toàn thay vì chỉ để dữ liệu cục bộ trên trình duyệt.',
      en: 'Test deployed builds early and store important assets safely inside the repository.',
    },
  },
  {
    id: 7,
    label: { vi: 'Viễn Vọng', en: 'Horizon' },
    title: {
      vi: 'Tổng kết hành trình & bước tiếp trong tương lai',
      en: 'Synthesizing the journey & looking ahead',
    },
    summary: {
      vi: 'Nhìn lại toàn bộ quá trình từ ý tưởng ban đầu tới một website hoàn chỉnh có thể lưu trữ, chia sẻ và xuất bản PDF.',
      en: 'Brought every chapter together into a finished interactive portfolio ready to share and export as PDF.',
    },
    lesson: {
      vi: 'Kỹ năng số bền vững nhất là khả năng tự học, thích nghi nhanh và biến công cụ mới thành giá trị thực.',
      en: 'The most lasting digital skill is self-learning — turning unfamiliar tools into meaningful work.',
    },
    reflection: {
      vi: 'Tiếp tục duy trì thói quen ghi chép bài học sau mỗi dự án để mỗi lần làm đều tiến bộ rõ rệt hơn.',
      en: 'Keep journaling takeaways after each project so every milestone builds on the last.',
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
      'Ba điều cốt lõi mình giữ lại sau khi đi trọn hành trình học phần Công nghệ số & AI.',
    pillars: [
      {
        number: '01',
        title: 'Kiểm chứng trước khi tin',
        body: 'Từ việc chấm điểm 12 nguồn học thuật ở B2CNS đến đối chiếu dữ liệu thực tế, tư duy phản biện luôn là bộ lọc quan trọng nhất.',
      },
      {
        number: '02',
        title: 'Làm chủ AI, giữ bản sắc riêng',
        body: 'AI giúp mở rộng khả năng sáng tạo và rút ngắn thao tác, nhưng câu chuyện, lựa chọn và sự tinh tế cuối cùng vẫn đến từ chính mình.',
      },
      {
        number: '03',
        title: 'Chỉn chu từ nội dung đến trải nghiệm',
        body: 'Biết kết nối kiến thức, thẩm mỹ và kiểm thử thực tế để sản phẩm không chỉ đẹp mắt mà còn dễ đọc, dễ dùng và đáng nhớ.',
      },
    ],
  },
  en: {
    heading: 'Overall Synthesis After 7 Assignments',
    subtitle:
      'Three core takeaways I am carrying forward beyond this Digital Technology & AI course.',
    pillars: [
      {
        number: '01',
        title: 'Verify before trusting',
        body: 'From scoring 12 sources in B2CNS to double-checking claims, critical thinking remains the most vital filter.',
      },
      {
        number: '02',
        title: 'Guide AI with human voice',
        body: 'AI expands creative speed and exploration, yet judgment, nuance, and authenticity still come from the author.',
      },
      {
        number: '03',
        title: 'Craft both substance and experience',
        body: 'Uniting clear writing, thoughtful visual craft, and thorough testing creates work people genuinely enjoy exploring.',
      },
    ],
  },
};
