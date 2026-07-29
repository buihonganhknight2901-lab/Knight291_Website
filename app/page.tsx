"use client";

import {
  FormEvent,
  PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";

const navigation = [
  { label: "Trang đầu", href: "#home" },
  { label: "Machine Vision", href: "#vision" },
  { label: "Robotics", href: "#robotics" },
  { label: "Dự án", href: "#projects" },
  { label: "Hành trình", href: "#journey" },
  { label: "Liên hệ", href: "#contact" },
];

const visionTags = [
  "Industrial Camera",
  "Barcode Reader",
  "Lens & Lighting",
  "PLC Integration",
  "Industrial Protocols",
];

const roboticsTags = [
  "Project-based Learning",
  "Robotics Fundamentals",
  "Hardware Thinking",
  "Debugging",
  "Teaching",
];

const projectStack = [
  "Python",
  "OpenCV",
  "MediaPipe",
  "C#",
  "WPF",
  "ESP32",
  "Arduino",
  "MQTT",
];

const toolkit = [
  {
    index: "01",
    icon: "bx-code-alt",
    title: "Code & Vision",
    text: "Xử lý hình ảnh, xây ứng dụng và biến dữ liệu thành những tín hiệu có thể sử dụng.",
    items: ["Python", "C#", "C / C++", "WPF", "OpenCV", "MediaPipe"],
    tone: "navy",
  },
  {
    index: "02",
    icon: "bx-chip",
    title: "Hardware",
    text: "Nơi một dòng code có thể biến thành ánh sáng, chuyển động hoặc một tiếng động hơi đáng ngờ.",
    items: [
      "ESP32",
      "Arduino",
      "Raspberry Pi",
      "Industrial Camera",
      "Sensors",
    ],
    tone: "green",
  },
  {
    index: "03",
    icon: "bx-git-merge",
    title: "Automation",
    text: "Giúp các thiết bị không chỉ đứng cạnh nhau mà còn thực sự nói chuyện với nhau.",
    items: ["PLC", "HMI", "RS485", "MQTT", "Digital I/O", "Industrial protocols"],
    tone: "orange",
  },
];

const journey = [
  {
    period: "Hiện tại",
    role: "Machine Vision Engineer",
    company: "Công ty Cổ phần Tập đoàn Tân Hưng Hà",
    text: "Học cách để camera công nghiệp nhìn đúng trong những điều kiện không phải lúc nào cũng lý tưởng.",
    image: "thh.jpg",
    alt: "Nhận diện thương hiệu Tân Hưng Hà",
    tone: "vision",
  },
  {
    period: "Hiện tại",
    role: "Robotics Teacher",
    company: "mindX Technology School",
    text: "Dạy robot chuyển động và giúp học viên bớt sợ những dòng lỗi màu đỏ trên màn hình.",
    image: "robotics-3.jpg",
    alt: "Một học viên mindX giới thiệu robot vừa hoàn thiện",
    tone: "robotics",
  },
  {
    period: "2025",
    role: "Thực tập sinh kỹ thuật",
    company: "Công ty TNHH Kỹ thuật & Công nghệ Hoàng Mai",
    text: "Làm quen với điện, tín hiệu và môi trường công trường, nơi mọi thứ cần đúng cả trên bản vẽ lẫn ngoài thực tế.",
    image: "",
    alt: "",
    tone: "neutral",
  },
  {
    period: "2022–2024",
    role: "Tổ trưởng vận hành",
    company: "Công ty Cổ phần Tập đoàn Thành Hưng",
    text: "Học cách làm việc với con người, tiến độ, chất lượng dịch vụ và những tình huống không có sẵn trong tài liệu hướng dẫn.",
    image: "thanh-hung.jpg",
    alt: "Nhận diện thương hiệu Thành Hưng",
    tone: "operations",
  },
];

function TagList({ items }: { items: string[] }) {
  return (
    <div className="tag-list">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    const updateProgress = () => {
      const scrollable =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      setScrollProgress(scrollable > 0 ? window.scrollY / scrollable : 0);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 },
    );

    document.querySelectorAll(".reveal").forEach((element) => {
      observer.observe(element);
    });

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateProgress);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = (message: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(""), 3600);
  };

  const handleTilt = (event: PointerEvent<HTMLElement>) => {
    if (window.matchMedia("(max-width: 900px)").matches) return;
    const element = event.currentTarget;
    const bounds = element.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    element.style.setProperty("--tilt-x", `${x * 7}deg`);
    element.style.setProperty("--tilt-y", `${-y * 6}deg`);
    element.style.setProperty("--light-x", `${(x + 0.5) * 100}%`);
    element.style.setProperty("--light-y", `${(y + 0.5) * 100}%`);
  };

  const resetTilt = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
  };

  const sendSignal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "");
    const email = String(data.get("email") || "");
    const message = String(data.get("message") || "");
    const subject = encodeURIComponent(`Tín hiệu mới từ ${name}`);
    const body = encodeURIComponent(
      `${message}\n\nNgười gửi: ${name}\nEmail: ${email}`,
    );

    showToast("Tín hiệu đã sẵn sàng — đang mở ứng dụng email ✦");
    window.location.href =
      `mailto:buihonganhknight2901@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="portfolio-site">
      <a className="skip-link" href="#main-content">
        Đi tới nội dung chính
      </a>

      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />

      <header className="site-header">
        <a className="site-brand" href="#home" aria-label="Về đầu trang">
          <img src="hong-anh.jpg" alt="" />
          <span>
            <strong>Bùi Hồng Anh</strong>
            <small>Vision · Robotics</small>
          </span>
        </a>

        <nav
          className={`site-nav ${menuOpen ? "is-open" : ""}`}
          aria-label="Điều hướng chính"
        >
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          className="cv-link"
          href="mailto:buihonganhknight2901@gmail.com?subject=Yêu cầu CV"
        >
          Nhận CV
          <i className="bx bx-down-arrow-alt" aria-hidden="true" />
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((current) => !current)}
        >
          <span />
          <span />
        </button>
      </header>

      <main id="main-content">
        <section className="hero" id="home">
          <div className="hero-copy">
            <div className="eyebrow reveal">
              <span className="status-dot" />
              Hà Nội, Việt Nam
              <span className="eyebrow-line" />
              2026
            </div>

            <p className="hero-name reveal">Bùi Hồng Anh</p>
            <h1 className="reveal">
              Mình giúp máy móc
              <strong>nhìn đúng,</strong>
              <span>và giúp người học hiểu vì sao chúng</span>
              <strong>chuyển động.</strong>
            </h1>

            <div className="hero-roles reveal" aria-label="Vai trò hiện tại">
              <span>Machine Vision Engineer</span>
              <span>Robotics Teacher</span>
              <i aria-hidden="true" />
            </div>

            <p className="hero-intro reveal">
              Xin chào, mình là Hồng Anh. Mình làm việc với camera, robot và
              những hệ thống cần hiểu điều gì đang xảy ra trong thế giới thật.
              Hiện tại mình vừa xây giải pháp thị giác máy tại Tân Hưng Hà, vừa
              đồng hành cùng học viên Robotics tại mindX.
            </p>

            <div className="hero-actions reveal">
              <a className="primary-button" href="#paths">
                Xem mình đang làm gì
                <i className="bx bx-down-arrow-alt" aria-hidden="true" />
              </a>
              <a className="quiet-link" href="#contact">
                Gửi mình một lời chào
                <i className="bx bx-right-arrow-alt" aria-hidden="true" />
              </a>
            </div>

            <div className="hero-meta reveal">
              <span>Tự động hóa & Tin học</span>
              <span>Machine Vision</span>
              <span>Robotics Education</span>
            </div>
          </div>

          <div className="hero-visual reveal">
            <article
              className="portrait-card tilt-card"
              onPointerMove={handleTilt}
              onPointerLeave={resetTilt}
            >
              <img
                src="hong-anh.jpg"
                alt="Bùi Hồng Anh đang đọc sách trong một không gian ấm áp"
              />
              <span className="camera-corner corner-a" />
              <span className="camera-corner corner-b" />
              <span className="focus-box">
                <i />
              </span>
              <div className="portrait-status">
                <span className="record-dot" />
                HUMAN IN FRAME
              </div>
            </article>

            <div className="hero-note note-camera">
              Có thể đang debug
              <br />
              một chiếc camera.
            </div>
            <div className="hero-note note-robot">
              Hoặc đang thuyết phục
              <br />
              robot rẽ đúng hướng.
            </div>
            <div className="mini-robot" aria-hidden="true">
              <span className="robot-head">
                <i />
                <i />
              </span>
              <span className="robot-body" />
              <span className="robot-arm" />
            </div>
          </div>
        </section>

        <section className="section paths-section" id="paths">
          <div className="section-head reveal">
            <span className="section-number">01 / Mình đang làm gì</span>
            <h2>
              Hai hướng đi.
              <br />
              <em>Cùng một sự tò mò.</em>
            </h2>
            <p>
              Một bên là giúp máy móc hiểu hình ảnh. Một bên là giúp con người
              hiểu máy móc.
            </p>
          </div>

          <article className="path-chapter vision-chapter reveal" id="vision">
            <div className="chapter-media">
              <img
                src="thh.jpg"
                alt="Nhận diện thương hiệu Công ty Tân Hưng Hà"
              />
              <div className="vision-overlay" aria-hidden="true">
                <span className="scan-line" />
                <span className="focus-point point-one" />
                <span className="focus-point point-two" />
                <small>CAM 01 · FOCUS LOCKED</small>
              </div>
              <div className="company-stamp">
                <span>THH</span>
                Tân Hưng Hà
              </div>
            </div>

            <div className="chapter-copy">
              <span className="chapter-label">
                <i className="bx bx-scan" aria-hidden="true" />
                Machine Vision
              </span>
              <h3>Giúp máy móc nhìn đúng.</h3>
              <p>
                Tại Tân Hưng Hà, mình làm việc với camera công nghiệp, đầu đọc
                mã, lens, đèn và các thiết bị tự động hóa.
              </p>
              <p>
                Công việc thường bắt đầu bằng một câu hỏi rất thực tế:
                <strong>
                  Làm thế nào để hệ thống biết sản phẩm này đúng hay sai?
                </strong>
                Từ đó là quá trình lựa chọn thiết bị, cấu hình hình ảnh, kết nối
                PLC và đưa hệ thống vào luồng vận hành thật.
              </p>
              <TagList items={visionTags} />
              <blockquote>
                Camera nhìn rất nhanh. Nhưng để nó nhìn đúng thì đôi khi không
                nhanh chút nào.
              </blockquote>
            </div>
          </article>

          <article className="path-chapter robotics-chapter reveal" id="robotics">
            <div className="chapter-copy">
              <span className="chapter-label">
                <i className="bx bx-bot" aria-hidden="true" />
                Robotics Education
              </span>
              <h3>Giúp người học tự tay tạo ra chuyển động.</h3>
              <p>
                Tại mindX, mình đồng hành cùng học viên trong quá trình lắp ráp,
                lập trình và kiểm thử robot.
              </p>
              <p>
                Mình không chỉ muốn các bạn biết cách làm một robot chạy được.
                Quan trọng hơn là hiểu vì sao nó hoạt động, biết tìm nguyên nhân
                khi hệ thống gặp lỗi và đủ tự tin để thử một cách làm khác.
              </p>
              <div className="student-quote">
                <span>“Em không biết làm.”</span>
                <i className="bx bx-right-arrow-alt" aria-hidden="true" />
                <strong>“Để em thử cách khác.”</strong>
              </div>
              <TagList items={roboticsTags} />
            </div>

            <div className="robotics-gallery">
              <figure className="gallery-main">
                <img src="mindx.jpg" alt="Nhận diện thương hiệu mindX" />
                <figcaption>Một buổi học Robotics tại mindX.</figcaption>
              </figure>
              <figure className="student-photo student-one">
                <img
                  src="robotics-1.jpg"
                  alt="Học viên giới thiệu mô hình robot đã lắp ráp"
                />
                <figcaption>Thử, sai rồi thử lại.</figcaption>
              </figure>
              <figure className="student-photo student-two">
                <img
                  src="robotics-2.jpg"
                  alt="Khoảnh khắc vui vẻ của học viên cùng mô hình robot"
                />
                <figcaption>Chưa chạy cũng là một dữ liệu.</figcaption>
              </figure>
              <figure className="student-photo student-three">
                <img
                  src="robotics-3.jpg"
                  alt="Học viên cầm mô hình robot hoàn thiện"
                />
                <figcaption>Ý tưởng biến thành chuyển động.</figcaption>
              </figure>
              <div className="gallery-note">
                <span>mindX / Robotics</span>
                Dạy robot chuyển động.
                <br />
                Và giúp học viên bớt sợ những dòng lỗi màu đỏ.
              </div>
            </div>
          </article>
        </section>

        <section className="section about-section" id="about">
          <div className="about-intro reveal">
            <span className="section-number">02 / Một chút về mình</span>
            <h2>Mình là ai ấy nhỉ?</h2>
            <p className="about-lead">
              Mình bắt đầu từ Arduino, cảm biến và những mạch điện nhỏ. Sau đó
              mọi thứ dần mở rộng sang ESP32, IoT, ứng dụng desktop, xử lý ảnh
              và camera công nghiệp.
            </p>
            <p>
              Điều mình thích nhất không phải một công nghệ riêng lẻ. Đó là
              khoảnh khắc những thành phần rời rạc bắt đầu kết nối với nhau và
              tạo thành một hệ thống thực sự hoạt động.
            </p>
          </div>

          <div className="quick-facts reveal">
            <article>
              <i className="bx bx-map" aria-hidden="true" />
              <span>Đang sống tại</span>
              <strong>Hà Nội, Việt Nam</strong>
            </article>
            <article>
              <i className="bx bx-book-open" aria-hidden="true" />
              <span>Kỹ sư · 2021–2026</span>
              <strong>Tự động hóa và Tin học</strong>
              <small>Đại học Quốc gia Hà Nội</small>
            </article>
            <article>
              <i className="bx bx-graduation" aria-hidden="true" />
              <span>Đang học Thạc sĩ</span>
              <strong>Đại học Bách khoa Hà Nội</strong>
            </article>
            <article>
              <i className="bx bx-briefcase-alt-2" aria-hidden="true" />
              <span>Đang làm</span>
              <strong>Machine Vision Engineer</strong>
              <small>Robotics Teacher</small>
            </article>
            <article className="language-fact">
              <i className="bx bx-message-rounded-dots" aria-hidden="true" />
              <span>Tiếng Anh</span>
              <strong>IELTS 5.5</strong>
              <small>Aptis ESOL B2</small>
            </article>
          </div>
        </section>

        <section className="section projects-section" id="projects">
          <div className="section-head reveal">
            <span className="section-number">03 / Dự án</span>
            <h2>
              Một vài thứ từng
              <br />
              <em>khiến mình thức khuya.</em>
            </h2>
            <p>
              Không chỉ làm từng thành phần riêng lẻ — mình thích nối thiết bị,
              phần mềm và dữ liệu thành một hệ thống hoàn chỉnh.
            </p>
          </div>

          <article className="case-study">
            <div className="case-intro reveal">
              <div>
                <span className="case-kicker">
                  AIoT · Computer Vision · Desktop Application
                </span>
                <h3>Một ngôi nhà biết quan sát.</h3>
              </div>
              <div className="case-summary">
                <p>
                  <strong>Smart Home Safety System</strong> kết hợp thiết bị
                  IoT, ứng dụng WPF và Computer Vision để giám sát trạng thái
                  trong nhà, điều khiển thiết bị, nhận diện khuôn mặt và phát
                  hiện tình huống té ngã.
                </p>
                <p>
                  Mình phụ trách kiến trúc hệ thống, thiết bị, truyền dữ liệu,
                  ứng dụng desktop và pipeline xử lý hình ảnh.
                </p>
                <TagList items={projectStack} />
              </div>
            </div>

            <div className="app-showcase reveal">
              <div
                className="desktop-window tilt-card"
                onPointerMove={handleTilt}
                onPointerLeave={resetTilt}
              >
                <div className="window-bar">
                  <span />
                  <span />
                  <span />
                  <strong>SmartHome Dashboard · WPF</strong>
                </div>
                <img
                  src="smart-dashboard.png"
                  alt="Giao diện Dashboard của ứng dụng Smart Home"
                />
              </div>
              <div className="login-window">
                <div className="window-bar">
                  <span />
                  <span />
                  <span />
                  <strong>Login</strong>
                </div>
                <img
                  src="smart-login.png"
                  alt="Giao diện đăng nhập của ứng dụng Smart Home"
                />
              </div>
            </div>

            <div className="app-explanation reveal">
              <span className="subsection-label">Ứng dụng điều khiển trung tâm</span>
              <h4>Mọi trạng thái trong một giao diện thống nhất.</h4>
              <p>
                Ứng dụng WPF tổng hợp trạng thái thiết bị, dữ liệu cảm biến,
                cảnh báo và các chức năng điều khiển. Thiết kế tập trung vào
                việc giúp người dùng nhanh chóng nhận ra:
              </p>
              <ul>
                <li>Thiết bị nào đang hoạt động.</li>
                <li>Trạng thái hiện tại của căn phòng.</li>
                <li>Sự kiện bất thường vừa xảy ra.</li>
                <li>Hệ thống đang phản hồi như thế nào.</li>
              </ul>
            </div>

            <div className="video-study reveal">
              <div className="video-frame">
                <div className="video-label">
                  <span className="record-dot" />
                  INFERENCE DEMO
                </div>
                <video
                  controls
                  preload="metadata"
                  poster="fall-demo-poster.jpg"
                  playsInline
                  muted
                >
                  <source src="fall-detection-demo.mp4" type="video/mp4" />
                  Trình duyệt của bạn không hỗ trợ phát video.
                </video>
                <p>
                  Demo thực nghiệm của mô hình phát hiện té ngã. Kết quả có thể
                  thay đổi theo góc camera, ánh sáng và mức độ che khuất.
                </p>
              </div>
              <div className="video-copy">
                <span className="subsection-label">Fall Detection Demo</span>
                <h4>Từ chuyển động thành cảnh báo.</h4>
                <p>
                  Pipeline theo dõi các đặc trưng tư thế và diễn biến chuyển
                  động để phân biệt tình huống té ngã với những hoạt động sinh
                  hoạt thông thường.
                </p>
                <p>
                  Video bên cạnh là kết quả inference trực tiếp của hệ thống,
                  không tự phát âm thanh và có thể mở toàn màn hình.
                </p>
                <div className="pipeline-mini">
                  <span>Pose</span>
                  <i className="bx bx-right-arrow-alt" aria-hidden="true" />
                  <span>Motion</span>
                  <i className="bx bx-right-arrow-alt" aria-hidden="true" />
                  <span>Verify</span>
                  <i className="bx bx-right-arrow-alt" aria-hidden="true" />
                  <strong>Alert</strong>
                </div>
              </div>
            </div>

            <div className="evaluation-head reveal">
              <div>
                <span className="subsection-label">Model evaluation</span>
                <h4>
                  Không chỉ chạy được.
                  <br />
                  Cần biết nó chạy tốt đến đâu.
                </h4>
              </div>
              <div className="metric-pair">
                <div>
                  <strong>98,33%</strong>
                  <span>Accuracy trên tập kiểm thử</span>
                </div>
                <div>
                  <strong>94,44%</strong>
                  <span>F1-score</span>
                </div>
                <p>Kết quả ghi nhận trên tập kiểm thử nội bộ của dự án.</p>
              </div>
            </div>

            <div className="evaluation-grid reveal">
              <figure>
                <div className="chart-frame">
                  <img
                    src="fall-confusion-matrix.png"
                    alt="Ma trận nhầm lẫn của mô hình phát hiện trạng thái"
                  />
                </div>
                <figcaption>
                  <span>01 / Confusion Matrix</span>
                  <strong>Ma trận nhầm lẫn</strong>
                  <p>
                    Thể hiện số lượng dự đoán đúng và những trường hợp mô hình
                    còn nhầm giữa các trạng thái.
                  </p>
                </figcaption>
              </figure>
              <figure>
                <div className="chart-frame">
                  <img
                    src="fall-scatter.png"
                    alt="Biểu đồ phân bố Fall và các hoạt động sinh hoạt thường ngày"
                  />
                </div>
                <figcaption>
                  <span>02 / Fall vs ADL Scatter</span>
                  <strong>Phân bố Fall và ADL</strong>
                  <p>
                    Quan sát sự khác biệt giữa té ngã và hoạt động thường ngày
                    dựa trên các đặc trưng chuyển động.
                  </p>
                </figcaption>
              </figure>
              <figure className="wide-chart">
                <div className="chart-frame">
                  <img
                    src="fall-overlap.png"
                    alt="Bản đồ mức độ chồng lấn đặc trưng giữa Fall và ADL"
                  />
                </div>
                <figcaption>
                  <span>03 / Feature overlap</span>
                  <strong>Nơi cảnh báo nhầm có thể xuất hiện</strong>
                  <p>
                    Bản đồ chồng lấn giúp nhìn ra nhóm hành vi và feature gate
                    cần được kiểm tra kỹ hơn trước khi triển khai.
                  </p>
                </figcaption>
              </figure>
            </div>

            <article className="secondary-project reveal">
              <div className="secondary-index">PROJECT / 02</div>
              <div>
                <span>Automation · IoT · Embedded</span>
                <h4>Một chiếc điều hòa tự biết phải làm gì.</h4>
                <p>
                  ESP32 đọc nhiệt độ và độ ẩm, điều khiển động cơ, servo và chế
                  độ hoạt động; dữ liệu được gửi lên Blynk để theo dõi và điều
                  khiển từ xa.
                </p>
              </div>
              <TagList items={["ESP32", "PlatformIO", "Blynk", "DHT22"]} />
              <blockquote>
                Chưa thay được điều hòa nhà bạn. Nhưng ít nhất nó đã biết khi
                nào căn phòng đang nóng.
              </blockquote>
            </article>
          </article>
        </section>

        <section className="section toolkit-section" id="toolkit">
          <div className="section-head reveal">
            <span className="section-number">04 / Bộ đồ nghề</span>
            <h2>
              Những thứ thường nằm
              <br />
              <em>trong balô kỹ thuật.</em>
            </h2>
          </div>
          <div className="toolkit-grid">
            {toolkit.map((tool) => (
              <article
                className={`tool-card ${tool.tone} reveal`}
                key={tool.title}
              >
                <div className="tool-top">
                  <span>{tool.index}</span>
                  <i className={`bx ${tool.icon}`} aria-hidden="true" />
                </div>
                <h3>{tool.title}</h3>
                <p>{tool.text}</p>
                <TagList items={tool.items} />
              </article>
            ))}
          </div>
        </section>

        <section className="section process-section">
          <div className="process-title reveal">
            <span className="section-number">05 / Cách mình làm việc</span>
            <h2>
              Bắt đầu bằng việc
              <br />
              <em>nhìn kỹ.</em>
            </h2>
          </div>
          <div className="process-steps">
            {[
              [
                "01",
                "Nhìn kỹ",
                "Hiểu vấn đề thực sự nằm ở đâu trước khi vội chọn công nghệ.",
              ],
              [
                "02",
                "Làm một bản nhỏ",
                "Dựng prototype vừa đủ để kiểm tra xem ý tưởng có hoạt động không.",
              ],
              [
                "03",
                "Làm hỏng vài lần",
                "Debug, thử lại và ghi nhớ những thứ không nên làm ở lần sau.",
              ],
              [
                "04",
                "Kết nối mọi thứ",
                "Đưa code, thiết bị và người dùng vào cùng một luồng rõ ràng.",
              ],
            ].map(([index, title, text]) => (
              <article className="process-step reveal" key={index}>
                <span>{index}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <p className="process-note reveal">
            Mình không ngại hệ thống chưa hoàn hảo.
            <br />
            Miễn là mỗi lần thử, nó trở nên tốt hơn một chút.
          </p>
        </section>

        <section className="section journey-section" id="journey">
          <div className="journey-heading reveal">
            <span className="section-number">06 / Hành trình</span>
            <h2>
              Một con đường
              <br />
              <em>hơi ngoằn ngoèo.</em>
            </h2>
            <p>
              Mỗi đoạn đường để lại một cách nhìn khác về máy móc, con người và
              cách một hệ thống nên vận hành.
            </p>
          </div>

          <div className="journey-list">
            {journey.map((item, index) => (
              <article
                className={`journey-item ${item.tone} reveal`}
                key={`${item.period}-${item.role}`}
              >
                <div className="journey-marker">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
                <div className="journey-time">{item.period}</div>
                <div className="journey-copy">
                  <h3>{item.role}</h3>
                  <strong>{item.company}</strong>
                  <p>{item.text}</p>
                </div>
                {item.image ? (
                  <div className="journey-image">
                    <img src={item.image} alt={item.alt} />
                  </div>
                ) : (
                  <div className="journey-placeholder" aria-hidden="true">
                    <i className="bx bx-cog" />
                    <span>FIELD NOTES / 2025</span>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="section personal-section">
          <div className="personal-image reveal">
            <img
              src="hong-anh.jpg"
              alt="Khoảnh khắc đời thường của Bùi Hồng Anh"
            />
            <span>Không chỉ có code.</span>
          </div>
          <div className="personal-copy reveal">
            <span className="section-number">08 / Ngoài công việc</span>
            <h2>Ngoài code ra thì sao?</h2>
            <p>
              Mình thích đọc, học ngoại ngữ và lưu lại những ý tưởng vụn vặt mà
              có thể một ngày nào đó sẽ trở thành dự án.
            </p>
            <p>
              Mình vẫn đang học cách trở thành một kỹ sư tốt hơn, một người
              hướng dẫn dễ hiểu hơn và một người biết cân bằng giữa công việc
              với cuộc sống.
            </p>
            <p>
              Website này không phải nơi để chứng minh rằng mình đã biết mọi
              thứ. Nó chỉ là một góc nhỏ để lưu lại:
            </p>
            <ul>
              <li>Những gì mình đang làm.</li>
              <li>Những thứ mình từng thử.</li>
              <li>Và phiên bản mình đang dần trở thành.</li>
            </ul>
            <div className="signature">Hồng Anh — vẫn đang build.</div>
          </div>
        </section>

        <section className="section contact-section" id="contact">
          <div className="contact-copy reveal">
            <span className="section-number">09 / Liên hệ</span>
            <h2>
              Có gì hay thì
              <br />
              <em>kể mình nghe nhé.</em>
            </h2>
            <p>
              Bạn có thể nhắn cho mình về Machine Vision, Robotics, giáo dục
              công nghệ hoặc một ý tưởng đang cần thêm người cùng suy nghĩ.
            </p>
            <a
              className="contact-email"
              href="mailto:buihonganhknight2901@gmail.com"
            >
              <i className="bx bx-envelope" aria-hidden="true" />
              buihonganhknight2901@gmail.com
            </a>
            <div className="contact-links">
              <a
                href="https://github.com/buihonganhknight2901-lab"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
                <i className="bx bx-up-arrow-alt" aria-hidden="true" />
              </a>
              <span>CV được chia sẻ khi cần</span>
            </div>
          </div>

          <form className="signal-form reveal" onSubmit={sendSignal}>
            <div className="form-title">
              <span>Gửi một tín hiệu</span>
              <i className="bx bx-radio-circle-marked" aria-hidden="true" />
            </div>
            <label>
              <span>Tên của bạn</span>
              <input
                name="name"
                type="text"
                placeholder="Mình nên gọi bạn là gì?"
                required
              />
            </label>
            <label>
              <span>Email</span>
              <input
                name="email"
                type="email"
                placeholder="Để mình biết phải trả lời về đâu."
                required
              />
            </label>
            <label>
              <span>Lời nhắn</span>
              <textarea
                name="message"
                rows={5}
                placeholder="Bạn đang nghĩ về điều gì?"
                required
              />
            </label>
            <button type="submit">
              Gửi tín hiệu
              <i className="bx bx-right-arrow-alt" aria-hidden="true" />
            </button>
          </form>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <img src="hong-anh.jpg" alt="" />
          <span>
            <strong>Bùi Hồng Anh</strong>
            <small>Robotics Teacher · Machine Vision Engineer</small>
          </span>
        </div>
        <p>
          Được tạo nên từ sự tò mò, những dòng code
          <br />
          và hơi nhiều cà phê. · Hà Nội, 2026
        </p>
        <a href="#home">
          Về đầu trang
          <i className="bx bx-up-arrow-alt" aria-hidden="true" />
        </a>
      </footer>

      <div
        className={`site-toast ${toast ? "is-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        <i className="bx bx-radio-circle-marked" aria-hidden="true" />
        {toast}
      </div>
    </div>
  );
}
