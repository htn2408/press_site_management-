import Header from "../../components/layout/Header.jsx";
import Footer from "../../components/layout/Footer.jsx";
import TrioCategory from "../../components/common/TrioCategory.jsx";
import usePublicHomepage from "../../hooks/usePublicHomepage.js";
import {
  HeroSlider,
  ChinhTriSection,
  VanHoaSection,
  JournalPublishSection,
  MultimediaSection,
  ShortVideoSection,
  TheThaoSection,
  DuLichSection,
  VanMinhDoThiSection,
  NgheThuatDocNhieuSection,
  ChuyenDeSection,
  KinhTeSection,
  GiaiTriSection,
  PrintPodcastSection,
  PhapLuatBanDocSection,
} from "../../components/home/index.js";
import { TRIO_1, TRIO_2 } from "../../constants/homeData.js";

export default function HomePage() {
  const liveHomepage = usePublicHomepage();
  const sections = liveHomepage?.sections ?? {};

  return (
    <>
      <a href="#main" className="skip-link">
        Bỏ qua, đến nội dung chính
      </a>
      <Header />
      <main id="main">
        <HeroSlider sectionData={sections.hero} />
        <ChinhTriSection sectionData={sections["chinh-tri"]} />
        <VanHoaSection sectionData={sections["van-hoa"]} />
        <JournalPublishSection />
        <MultimediaSection />
        <ShortVideoSection />
        <TheThaoSection sectionData={sections["the-thao"]} />
        <DuLichSection sectionData={sections["du-lich"]} />
        <VanMinhDoThiSection />
        <NgheThuatDocNhieuSection />
        <ChuyenDeSection />
        <TrioCategory columns={TRIO_1.columns} />
        <KinhTeSection sectionData={sections["kinh-te"]} />
        <GiaiTriSection sectionData={sections["giai-tri"]} />
        <PrintPodcastSection />
        <PhapLuatBanDocSection />
        <TrioCategory columns={TRIO_2.columns} />
      </main>
      <Footer />
    </>
  );
}
