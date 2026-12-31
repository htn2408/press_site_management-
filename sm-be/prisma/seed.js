import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/db.js";
import { toVietnameseSlug, countWords, estimateReadingMinutes } from "../src/utils/slugify.js";

const CATEGORY_TREE = [
  {
    label: "Chính trị",
    children: ["Thời sự", "Biển đảo Tổ quốc", "Văn hóa & Suy ngẫm"],
  },
  {
    label: "Văn hóa",
    children: [
      "Chính sách quản lý",
      "Di sản",
      "Văn hoá cơ sở",
      "Đời sống văn hoá",
      "Công nghiệp văn hoá",
    ],
  },
  {
    label: "Báo chí",
    children: [
      "Chính sách quản lý",
      "Toàn cảnh báo chí",
      "Thông tin đối ngoại",
      "Văn hoá số",
      "Xử phạt vi phạm hành chính",
    ],
  },
  {
    label: "Xuất bản",
    children: [
      "Chính sách quản lý",
      "Đời sống Xuất bản, In và Phát hành",
      "Văn hoá đọc",
      "Đọc sách",
      "Xử phạt vi phạm hành chính",
    ],
  },
  {
    label: "Thể thao",
    children: [
      "Chính sách quản lý",
      "Thể thao trong nước",
      "Thể thao quốc tế",
      "Hậu trường",
      "Câu chuyện thể thao",
    ],
  },
  {
    label: "Du lịch",
    children: [
      "Chính sách quản lý",
      "Điểm đến",
      "Khám phá",
      "Ẩm thực",
      "Du lịch nông nghiệp - nông thôn",
    ],
  },
  {
    label: "Gia đình",
    children: ["Gia đình 360 độ", "Chính sách quản lý", "Tâm sự - Chuyện nhà"],
  },
  {
    label: "Nghệ thuật",
    children: [
      "Văn học",
      "Điện ảnh",
      "Âm nhạc",
      "Sân khấu - Múa",
      "Mỹ thuật - Nhiếp ảnh",
    ],
  },
  {
    label: "Giải trí",
    children: ["Truyền hình", "Thời trang", "Showbiz", "Cùng thư giãn"],
  },
  {
    label: "Đời sống",
    children: [
      "Giáo dục - Khoa học",
      "Y tế - Sức khoẻ",
      "Bạn trẻ",
      "Lối sống",
      "Môi trường khí hậu",
      "Giao thông",
      "Xã hội",
      "Bảo vệ người tiêu dùng",
    ],
  },
  {
    label: "Kinh tế",
    children: [
      "Doanh nghiệp",
      "Chứng khoán",
      "Địa phương",
      "Thị trường",
      "Nông thôn mới",
      "Hàng Việt",
      "Bất động sản",
    ],
  },
  {
    label: "Dân tộc - Tôn giáo",
    children: [
      "Đại đoàn kết",
      "Văn hoá - Xã hội vùng miền",
      "Văn hóa, du lịch dân tộc thiểu số",
      "Chuyên đề dân tộc thiểu số và miền núi",
    ],
  },
  {
    label: "Chuyên đề",
    children: [
      "Học tập và làm theo Bác",
      "Đời sống xanh",
      "Việt Nam - Kỷ nguyên vươn mình",
      "Quy hoạch mạng lưới cơ sở VHTTDL tầm nhìn đến 2045",
      "Chương trình Mục tiêu quốc gia về phát triển văn hóa",
      "Xây dựng và bảo vệ nền tảng tư tưởng của Đảng",
    ],
  },
];

async function seedUsers() {
  const devPasswordHash = await bcrypt.hash("123456", 10);

  const users = [
    {
      id: "usr_reporter_minhquan",
      full_name: "Minh Quân",
      pen_name: "Minh Quân",
      email: "minhquan@baovanhoa.vn",
      password_hash: devPasswordHash,
      role: "reporter",
      is_active: true,
      avatar_url: null,
    },
    {
      id: "usr_editor_lananh",
      full_name: "Lan Anh",
      pen_name: "Lan Anh",
      email: "lananh@baovanhoa.vn",
      password_hash: devPasswordHash,
      role: "managing_editor",
      is_active: true,
      avatar_url: null,
    },
    {
      id: "usr_editor_vanhoa",
      full_name: "Thu Hà",
      pen_name: "Thu Hà",
      email: "btv.vanhoa@baovanhoa.vn",
      password_hash: devPasswordHash,
      role: "editor",
      is_active: true,
      avatar_url: null,
    },
    {
      id: "usr_editor_chinhtri",
      full_name: "Hoàng Nam",
      pen_name: "Hoàng Nam",
      email: "btv.chinhtri@baovanhoa.vn",
      password_hash: devPasswordHash,
      role: "editor",
      is_active: true,
      avatar_url: null,
    },
  ];

  for (const u of users) {
    await prisma.users.upsert({
      where: { id: u.id },
      update: {
        full_name: u.full_name,
        pen_name: u.pen_name,
        role: u.role,
        password_hash: u.password_hash,
        is_active: true,
      },
      create: u,
    });
  }
  return users.length;
}

async function seedCategories() {
  const usedSubIds = new Set();
  let totalCount = 0;

  for (let i = 0; i < CATEGORY_TREE.length; i += 1) {
    const parent = CATEGORY_TREE[i];
    const parentSlug = toVietnameseSlug(parent.label);
    const parentId = `cat_${parentSlug.replace(/-/g, "_")}`.slice(0, 64);

    await prisma.categories.upsert({
      where: { id: parentId },
      update: { name: parent.label, slug: parentSlug, sort_order: i + 1, is_active: true },
      create: {
        id: parentId,
        parent_id: null,
        name: parent.label,
        slug: parentSlug,
        sort_order: i + 1,
        is_active: true,
      },
    });
    totalCount += 1;

    for (let j = 0; j < parent.children.length; j += 1) {
      const childLabel = parent.children[j];
      const childSlug = toVietnameseSlug(childLabel);
      const baseSubId = `sub_${childSlug.replace(/-/g, "_")}`.slice(0, 64);
      const subId = usedSubIds.has(baseSubId)
        ? `sub_${parentSlug.replace(/-/g, "_")}_${childSlug.replace(/-/g, "_")}`.slice(0, 64)
        : baseSubId;
      usedSubIds.add(subId);

      const uniqueSubSlug = `${parentSlug}-${childSlug}`.slice(0, 140);

      await prisma.categories.upsert({
        where: { id: subId },
        update: {
          parent_id: parentId,
          name: childLabel,
          slug: uniqueSubSlug,
          sort_order: j + 1,
          is_active: true,
        },
        create: {
          id: subId,
          parent_id: parentId,
          name: childLabel,
          slug: uniqueSubSlug,
          sort_order: j + 1,
          is_active: true,
        },
      });
      totalCount += 1;
    }
  }

  return totalCount;
}

async function seedDraftArticles() {
  const drafts = [
    {
      id: "art_seed_draft_01",
      title: "Mô hình tòa soạn hội tụ: Bài học kinh nghiệm từ các cơ quan báo chí lớn",
      slug: "mo-hinh-toa-soan-hoi-tu-bai-hoc-kinh-nghiem-tu-cac-co-quan-bao-chi-lon",
      sapo: "Tổ chức lại quy trình sản xuất đa nền tảng theo mô hình tòa soạn hội tụ giúp rút ngắn thời gian xử lý tin bài và nâng cao chất lượng các sản phẩm báo chí dữ liệu.",
      category_id: "cat_chinh_tri",
      sub_category_id: "sub_thoi_su",
      priority: "normal",
      cover_image: null,
      content_html:
        "<p><strong>VHO -</strong> Thực tiễn triển khai tòa soạn hội tụ tại nhiều cơ quan báo chí trung ương cho thấy sự phối hợp đồng bộ giữa phóng viên hiện trường, biên tập viên và bộ phận đồ họa là chìa khóa tạo ra các tuyến bài đa phương tiện có chiều sâu.</p>" +
        "<p>Ở giai đoạn tiếp theo, việc chuẩn hóa kho tư liệu số dùng chung sẽ giúp rút ngắn đáng kể thời gian tìm kiếm và kiểm chứng thông tin.</p>",
      content_json: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              { type: "text", marks: [{ type: "bold" }], text: "VHO - " },
              {
                type: "text",
                text: "Thực tiễn triển khai tòa soạn hội tụ tại nhiều cơ quan báo chí trung ương cho thấy sự phối hợp đồng bộ giữa phóng viên hiện trường, biên tập viên và bộ phận đồ họa là chìa khóa tạo ra các tuyến bài đa phương tiện có chiều sâu.",
              },
            ],
          },
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Ở giai đoạn tiếp theo, việc chuẩn hóa kho tư liệu số dùng chung sẽ giúp rút ngắn đáng kể thời gian tìm kiếm và kiểm chứng thông tin.",
              },
            ],
          },
        ],
      },
      tags: ["tòa soạn hội tụ", "thời sự"],
    },
    {
      id: "art_seed_draft_02",
      title: "Bảo tồn không gian diễn xướng dân gian gắn với phát triển du lịch di sản",
      slug: "bao-ton-khong-gian-dien-xuong-dan-gian-gan-voi-phat-trien-du-lich-di-san",
      sapo: "Nhiều địa phương đang xây dựng mô hình không gian văn hóa mở giúp nghệ nhân trực tiếp trình diễn và truyền nghề cho thế hệ trẻ ngay tại điểm di tích.",
      category_id: "cat_van_hoa",
      sub_category_id: "sub_di_san",
      priority: "normal",
      cover_image: null,
      content_html:
        "<p><strong>VHO -</strong> Thay vì chỉ trưng bày hiện vật tĩnh trong bảo tàng, việc đưa di sản phi vật thể trở lại đúng không gian sinh hoạt cộng đồng đang tạo sức hút mới cho du khách trong và ngoài nước.</p>",
      content_json: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              { type: "text", marks: [{ type: "bold" }], text: "VHO - " },
              {
                type: "text",
                text: "Thay vì chỉ trưng bày hiện vật tĩnh trong bảo tàng, việc đưa di sản phi vật thể trở lại đúng không gian sinh hoạt cộng đồng đang tạo sức hút mới cho du khách trong và ngoài nước.",
              },
            ],
          },
        ],
      },
      tags: ["di sản", "văn hóa", "du lịch"],
    },
  ];

  for (const draft of drafts) {
    const wordCount = countWords(`${draft.sapo} ${draft.content_html}`);
    const readingMinutes = estimateReadingMinutes(wordCount);

    await prisma.articles.upsert({
      where: { id: draft.id },
      update: {},
      create: {
        id: draft.id,
        status: "draft",
        priority: draft.priority,
        title: draft.title,
        slug: draft.slug,
        sapo: draft.sapo,
        category_id: draft.category_id,
        sub_category_id: draft.sub_category_id,
        author_id: "usr_reporter_minhquan",
        pen_name: "Minh Quân",
        co_authors: "",
        cover_image: draft.cover_image,
        content_json: draft.content_json,
        content_html: draft.content_html,
        seo: { metaTitle: null, metaDescription: null, ogImageUrl: null },
        word_count: wordCount,
        reading_minutes: readingMinutes,
      },
    });

    for (const tagName of draft.tags) {
      const tagSlug = toVietnameseSlug(tagName);
      const tag = await prisma.tags.upsert({
        where: { slug: tagSlug },
        update: { name: tagName },
        create: { id: `tag_${tagSlug.replace(/-/g, "_")}`.slice(0, 36), name: tagName, slug: tagSlug },
      });
      await prisma.article_tags.upsert({
        where: { article_id_tag_id: { article_id: draft.id, tag_id: tag.id } },
        update: {},
        create: { article_id: draft.id, tag_id: tag.id },
      });
    }

    const revCount = await prisma.article_revisions.count({ where: { article_id: draft.id } });
    if (revCount === 0) {
      await prisma.article_revisions.create({
        data: {
          id: `rev_${draft.id}_1`.slice(0, 36),
          article_id: draft.id,
          version_no: 1,
          save_type: "manual",
          saved_by: "usr_reporter_minhquan",
          saved_by_name: "Minh Quân",
          word_count: wordCount,
          snapshot: {
            title: draft.title,
            sapo: draft.sapo,
            contentJson: draft.content_json,
            contentHtml: draft.content_html,
          },
        },
      });
    }
  }

  return drafts.length;
}

async function main() {
  const userCount = await seedUsers();
  const categoryCount = await seedCategories();
  const draftCount = await seedDraftArticles();
  console.log(
    `[sm-be seed] Hoàn tất: ${userCount} users, ${categoryCount} categories, ${draftCount} bài bản nháp (draft).`
  );
}

main()
  .catch((err) => {
    console.error("[sm-be seed error]", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
