"use client";

import {
  FormEvent,
  PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";

const navigation = [
  { label: "Hiện tại", href: "#now" },
  { label: "Câu chuyện", href: "#story" },
  { label: "Dự án", href: "#work" },
  { label: "Năng lực", href: "#toolkit" },
  { label: "Liên hệ", href: "#contact" },
];

const technicalSkills = [
  "Python",
  "C / C++",
  "C#",
  "OpenCV",
  "MediaPipe",
  "WPF",
  "MQTT",
  "ESP32",
  "Arduino",
  "Raspberry Pi",
  "RS485",
  "PLC / HMI",
];

const milestones = [
  {
    period: "Hiện tại",
    title: "Vision AI Engineer",
    place: "Công ty Cổ phần Tập đoàn Tân Hưng Hà",
    text: "Phát triển các bài toán thị giác máy tính theo hướng gắn với thiết bị, tự động hóa và quy trình vận hành thực tế.",
    accent: "vision",
  },
  {
    period: "Hiện tại",
    title: "Robotics Teacher",
    place: "mindX Technology School",
    text: "Đồng hành cùng học viên để biến nguyên lý kỹ thuật thành robot biết chuyển động, cảm nhận và phản hồi.",
    accent: "robotics",
  },
  {
    period: "2025",
    title: "Thực tập sinh kỹ thuật",
    place: "Công ty TNHH Kỹ thuật & Công nghệ Hoàng Mai",
    text: "Thực hành điện, đấu nối, kiểm tra tín hiệu và làm quen cấu trúc hệ thống thang máy trong môi trường công trường.",
    accent: "neutral",
  },
  {
    period: "2022 - 2024",
    title: "Tổ trưởng vận hành",
    place: "Công ty Cổ phần Tập đoàn Thành Hưng",
    text: "Quản lý con người, tiến độ và chất lượng dịch vụ - trải nghiệm giúp mình hiểu rằng một hệ thống tốt phải vận hành tốt với con người thật.",
    accent: "neutral",
  },
];

const certificates = [
  "Universal Robots Training Program",
  "Mitsubishi Automation Basic: PLC, HMI, Servo, Inverter",
  "Aptis ESOL - Level B2",
  "GPA Advancement Award 2022 - 2023",
];

function LogoSlot({
  index,
  company,
}: {
  index: string;
  company: string;
}) {
  return (
    <div className="logo-slot" aria-label={`Vị trí dành cho logo ${company}`}>
      <span className="slot-index">{index}</span>
      <div className="slot-center">
        <i className="bx bx-image-add" aria-hidden="true" />
        <strong>{company}</strong>
        <small>logo đặt tại đây</small>
      </div>
      <span className="slot-corner" aria-hidden="true" />
    </div>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [toast, setToast] = useState("");
  const portraitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.classList.add("identity-ready");

    const updateProgress = () => {
      const height =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      setScrollProgress(height > 0 ? window.scrollY / height : 0);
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
      { threshold: 0.12 },
    );

    document.querySelectorAll(".reveal").forEach((element) => {
      observer.observe(element);
    });

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateProgress);
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  };

  const handlePortraitMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!portraitRef.current || window.matchMedia("(max-width: 900px)").matches) {
      return;
    }
    const bounds = portraitRef.current.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    portraitRef.current.style.setProperty("--portrait-x", `${x * 10}deg`);
    portraitRef.current.style.setProperty("--portrait-y", `${-y * 8}deg`);
    portraitRef.current.style.setProperty("--glow-x", `${(x + 0.5) * 100}%`);
    portraitRef.current.style.setProperty("--glow-y", `${(y + 0.5) * 100}%`);
  };

  const resetPortrait = () => {
    portraitRef.current?.style.setProperty("--portrait-x", "0deg");
    portraitRef.current?.style.setProperty("--portrait-y", "0deg");
  };

  const sendMail = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "");
    const email = String(data.get("email") || "");
    const message = String(data.get("message") || "");
    const subject = encodeURIComponent(`Lời nhắn từ ${name} qua website`);
    const body = encodeURIComponent(
      `${message}\n\nNgười gửi: ${name}\nEmail: ${email}`,
    );
    showToast("Đang mở ứng dụng email của bạn");
    window.location.href =
      `mailto:buihonganhknight2901@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="identity-site">
      <a className="skip-link" href="#main-content">
        Đi tới nội dung chính
      </a>

      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />

      <header className="identity-header">
        <a className="identity-brand" href="#home" aria-label="Về đầu trang">
          <img src="hong-anh.jpg" alt="" />
          <span>
            <strong>Bùi Hồng Anh</strong>
            <small>Robotics · Vision AI</small>
          </span>
        </a>

        <nav
          className={`identity-nav ${menuOpen ? "is-open" : ""}`}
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

        <a className="header-contact" href="#contact">
          <span>Viết cho mình</span>
          <i className="bx bx-up-arrow-alt" aria-hidden="true" />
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
            <div className="hero-kicker reveal">
              <span className="signal-dot" />
              Hà Nội · Việt Nam
              <span>2026</span>
            </div>

            <h1 className="reveal">
              Mình dạy robot
              <em>chuyển động.</em>
              <span>Mình dạy máy tính</span>
              <em>nhìn.</em>
            </h1>

            <p className="hero-intro reveal">
              Xin chào, mình là <strong>Hồng Anh</strong> - một kỹ sư trẻ thích
              biến những dòng code thành thứ có thể nhìn thấy, chạm vào và vận
              hành trong thế giới thật.
            </p>

            <div className="hero-actions reveal">
              <a className="primary-link" href="#story">
                Khám phá câu chuyện
                <i className="bx bx-right-arrow-alt" aria-hidden="true" />
              </a>
              <a className="text-link" href="mailto:buihonganhknight2901@gmail.com">
                <i className="bx bx-envelope" aria-hidden="true" />
                Gửi một lời chào
              </a>
            </div>

            <div className="hero-facts reveal">
              <div>
                <strong>02</strong>
                <span>vai trò hiện tại</span>
              </div>
              <div>
                <strong>98.33%</strong>
                <span>accuracy dự án Fall Detection</span>
              </div>
              <div>
                <strong>2021 - 2026</strong>
                <span>Kỹ sư Tự động hóa & Tin học</span>
              </div>
            </div>
          </div>

          <div
            className="portrait-stage reveal"
            ref={portraitRef}
            onPointerMove={handlePortraitMove}
            onPointerLeave={resetPortrait}
          >
            <div className="portrait-frame">
              <img
                src="hong-anh.jpg"
                alt="Bùi Hồng Anh đang đọc sách trong một không gian ấm áp"
              />
              <div className="portrait-scan" aria-hidden="true" />
              <span className="portrait-label top">
                <i className="bx bx-scan" aria-hidden="true" />
                HUMAN / MACHINE
              </span>
              <span className="portrait-label bottom">
                <b>01</b>
                Một khoảnh khắc ngoài phòng lab
              </span>
            </div>
            <div className="floating-tag tag-vision">
              <i className="bx bx-show" aria-hidden="true" />
              Vision AI
            </div>
            <div className="floating-tag tag-robotics">
              <i className="bx bx-chip" aria-hidden="true" />
              Robotics
            </div>
            <div className="portrait-note">
              <span>Current mode</span>
              <strong>Build · Teach · Learn</strong>
            </div>
          </div>

          <a className="scroll-cue" href="#now" aria-label="Cuộn tới phần hiện tại">
            <span>Cuộn để khám phá</span>
            <i className="bx bx-down-arrow-alt" aria-hidden="true" />
          </a>
        </section>

        <section className="section now-section" id="now">
          <div className="section-heading reveal">
            <span className="section-index">01 / Hiện tại</span>
            <h2>
              Hai vai trò.
              <br />
              <em>Một cách tư duy.</em>
            </h2>
            <p>
              Công việc của mình nằm ở điểm gặp nhau giữa giáo dục công nghệ và
              kỹ thuật thị giác máy tính - nơi kiến thức chỉ thực sự có giá trị
              khi nó trở nên dễ hiểu và dùng được.
            </p>
          </div>

          <div className="role-grid">
            <article className="role-card role-card-teach reveal">
              <LogoSlot index="LOGO 01" company="mindX" />
              <div className="role-content">
                <div className="role-meta">
                  <span>Giáo dục công nghệ</span>
                  <i className="bx bx-bot" aria-hidden="true" />
                </div>
                <h3>Robotics Teacher</h3>
                <p>
                  Mình giúp học viên đi từ “tại sao nó hoạt động?” tới khoảnh
                  khắc tự tay khiến robot chuyển động. Dạy kỹ thuật, nhưng quan
                  trọng hơn là dạy cách đặt câu hỏi và thử nghiệm.
                </p>
                <ul>
                  <li>Robotics fundamentals</li>
                  <li>Project-based learning</li>
                  <li>Hardware thinking</li>
                </ul>
              </div>
            </article>

            <article className="role-card role-card-build reveal">
              <LogoSlot index="LOGO 02" company="Tân Hưng Hà" />
              <div className="role-content">
                <div className="role-meta">
                  <span>Công nghệ ứng dụng</span>
                  <i className="bx bx-camera-movie" aria-hidden="true" />
                </div>
                <h3>Vision AI Engineer</h3>
                <p>
                  Mình xây các hệ thống giúp máy tính hiểu hình ảnh, ưu tiên bài
                  toán có thể kết nối với phần cứng, thiết bị tự động hóa và
                  quy trình vận hành thật.
                </p>
                <ul>
                  <li>Computer Vision pipelines</li>
                  <li>AI + Automation integration</li>
                  <li>Real-world deployment mindset</li>
                </ul>
              </div>
            </article>
          </div>
        </section>

        <section className="section story-section" id="story">
          <div className="story-aside reveal">
            <span className="section-index">02 / Câu chuyện</span>
            <p className="vertical-note">Không đi theo một đường thẳng</p>
          </div>

          <div className="story-content">
            <p className="story-lead reveal">
              Mình bắt đầu từ những mạch điện, cảm biến và câu hỏi rất cơ bản:
              <strong> làm sao để một hệ thống biết điều gì đang xảy ra?</strong>
            </p>

            <div className="story-columns reveal">
              <p>
                Câu hỏi đó đưa mình qua ESP32, Arduino, WPF, MQTT rồi tới
                Machine Vision. Mình học cách để dữ liệu từ thế giới vật lý trở
                thành tín hiệu, giao diện và quyết định có ý nghĩa.
              </p>
              <p>
                Những năm làm việc vận hành và công trường cũng cho mình một
                góc nhìn khác: công nghệ không chỉ cần thông minh. Nó phải rõ
                ràng, ổn định và phù hợp với người trực tiếp sử dụng.
              </p>
            </div>

            <blockquote className="identity-quote reveal">
              <span>“</span>
              <p>
                Mình thích đứng giữa hai thế giới:
                <br />
                <em>máy móc đủ chính xác và con người đủ tò mò.</em>
              </p>
            </blockquote>

            <div className="education-strip reveal">
              <div>
                <small>Học vấn</small>
                <strong>Trường Quốc tế - ĐHQGHN</strong>
                <span>Kỹ sư Tự động hóa và Tin học · 2021 - 2026</span>
              </div>
              <div>
                <small>Nền tảng</small>
                <strong>GPA 3.23</strong>
                <span>Tập trung Machine Vision, AIoT & Automation</span>
              </div>
              <div>
                <small>Ngôn ngữ</small>
                <strong>Aptis B2</strong>
                <span>Khả năng ứng dụng tiếng Anh trong công việc</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section work-section" id="work">
          <div className="section-heading work-heading reveal">
            <span className="section-index">03 / Selected work</span>
            <h2>
              Một ngôi nhà
              <br />
              <em>biết quan sát.</em>
            </h2>
            <p>
              Dự án cá nhân nổi bật kết hợp AIoT, ứng dụng desktop và hai
              pipeline Computer Vision trong cùng một hệ thống end-to-end.
            </p>
          </div>

          <article className="featured-project reveal">
            <div className="project-topline">
              <span>AIoT · Computer Vision · Smart Home</span>
              <span>09.2025 - 01.2026</span>
            </div>

            <div className="project-visual-system" aria-label="Sơ đồ hệ thống dự án">
              <div className="system-core">
                <span>SMART</span>
                <strong>HOME</strong>
                <small>CONTROL CORE</small>
              </div>
              <div className="system-node node-camera">
                <i className="bx bx-camera" aria-hidden="true" />
                <span>Camera</span>
              </div>
              <div className="system-node node-vision">
                <i className="bx bx-scan" aria-hidden="true" />
                <span>Vision AI</span>
              </div>
              <div className="system-node node-iot">
                <i className="bx bx-chip" aria-hidden="true" />
                <span>ESP32 / IoT</span>
              </div>
              <div className="system-node node-app">
                <i className="bx bx-window-alt" aria-hidden="true" />
                <span>WPF App</span>
              </div>
              <span className="system-line line-one" aria-hidden="true" />
              <span className="system-line line-two" aria-hidden="true" />
              <span className="system-line line-three" aria-hidden="true" />
              <span className="system-line line-four" aria-hidden="true" />
            </div>

            <div className="project-details">
              <div className="project-summary">
                <span className="mini-label">Bài toán</span>
                <h3>Nhận biết sự kiện an toàn trong không gian sống.</h3>
                <p>
                  Các node IoT thu thập dữ liệu và điều khiển thiết bị; ứng dụng
                  WPF hiển thị trạng thái, lịch sử và cảnh báo; lớp Vision AI
                  đảm nhiệm phát hiện té ngã và xác thực khuôn mặt.
                </p>
              </div>
              <div className="metric-grid">
                <div>
                  <strong>98.33%</strong>
                  <span>Accuracy</span>
                </div>
                <div>
                  <strong>94.44%</strong>
                  <span>F1-score</span>
                </div>
                <div>
                  <strong>100%</strong>
                  <span>Precision sau xác minh đa tầng</span>
                </div>
              </div>
            </div>

            <div className="project-stack">
              {[
                "Python",
                "OpenCV",
                "MediaPipe",
                "C# / WPF",
                "ESP32",
                "Arduino",
                "MQTT",
              ].map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </article>

          <article className="secondary-project reveal">
            <div className="secondary-number">02</div>
            <div className="secondary-copy">
              <span>Automation · IoT · Embedded</span>
              <h3>Hệ thống điều hòa thông minh</h3>
              <p>
                ESP32 đọc nhiệt độ và độ ẩm từ DHT22, điều khiển động cơ DC,
                servo và chế độ vận hành qua L298N; Blynk IoT cung cấp giám sát
                realtime và điều khiển từ xa.
              </p>
            </div>
            <div className="secondary-tags">
              <span>ESP32</span>
              <span>PlatformIO</span>
              <span>Blynk</span>
              <span>DHT22</span>
            </div>
          </article>
        </section>

        <section className="section toolkit-section" id="toolkit">
          <div className="section-heading reveal">
            <span className="section-index">04 / Năng lực</span>
            <h2>
              Bộ công cụ để
              <br />
              <em>biến ý tưởng thành hệ thống.</em>
            </h2>
          </div>

          <div className="toolkit-grid">
            <article className="tool-card tool-card-code reveal">
              <div className="tool-card-heading">
                <span>01</span>
                <i className="bx bx-code-alt" aria-hidden="true" />
              </div>
              <h3>Code & Vision</h3>
              <div className="skill-cloud">
                {technicalSkills.slice(0, 7).map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
              <p>
                Từ xử lý ảnh, trích chọn đặc trưng tới ứng dụng desktop hiển thị
                và giám sát.
              </p>
            </article>

            <article className="tool-card tool-card-hardware reveal">
              <div className="tool-card-heading">
                <span>02</span>
                <i className="bx bx-chip" aria-hidden="true" />
              </div>
              <h3>Hardware & Automation</h3>
              <div className="skill-cloud">
                {technicalSkills.slice(7).map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
              <p>
                Kết nối cảm biến, cơ cấu chấp hành và giao thức truyền thông
                thành một hệ thống đồng bộ.
              </p>
            </article>

            <article className="tool-card tool-card-method reveal">
              <div className="tool-card-heading">
                <span>03</span>
                <i className="bx bx-shape-circle" aria-hidden="true" />
              </div>
              <h3>Cách mình làm việc</h3>
              <ol>
                <li>
                  <b>Quan sát</b>
                  <span>Hiểu bối cảnh và người dùng thật.</span>
                </li>
                <li>
                  <b>Thử nhỏ</b>
                  <span>Dựng prototype đủ nhanh để kiểm chứng.</span>
                </li>
                <li>
                  <b>Tích hợp</b>
                  <span>Nối code, thiết bị và vận hành thành một dòng chảy.</span>
                </li>
              </ol>
            </article>

            <article className="tool-card tool-card-cert reveal">
              <div className="tool-card-heading">
                <span>04</span>
                <i className="bx bx-badge-check" aria-hidden="true" />
              </div>
              <h3>Chứng chỉ & đào tạo</h3>
              <ul className="certificate-list">
                {certificates.map((certificate) => (
                  <li key={certificate}>
                    <i className="bx bx-check" aria-hidden="true" />
                    {certificate}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section className="section timeline-section" id="journey">
          <div className="timeline-title reveal">
            <span className="section-index">05 / Hành trình</span>
            <h2>
              Mỗi chặng đường
              <br />
              <em>thêm một lớp góc nhìn.</em>
            </h2>
          </div>

          <div className="career-timeline">
            {milestones.map((item, index) => (
              <article
                className={`career-item reveal ${item.accent}`}
                key={`${item.period}-${item.title}`}
              >
                <div className="career-marker">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
                <time>{item.period}</time>
                <div className="career-copy">
                  <h3>{item.title}</h3>
                  <strong>{item.place}</strong>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section personal-section">
          <div className="personal-photo reveal">
            <img src="hong-anh.jpg" alt="Khoảnh khắc đời thường của Bùi Hồng Anh" />
            <span>Không chỉ có code.</span>
          </div>
          <div className="personal-copy reveal">
            <span className="section-index">06 / Con người phía sau kỹ thuật</span>
            <h2>
              Tò mò là cách mình
              <br />
              <em>giữ bản thân chuyển động.</em>
            </h2>
            <p>
              Mình không xem công nghệ là một bộ công cụ đóng kín. Mỗi lớp học,
              mỗi dự án và mỗi trải nghiệm vận hành đều là một cách mới để hiểu
              con người cần gì ở máy móc.
            </p>
            <p>
              Website này không phải một bản CV đặt lên màn hình. Nó là nơi mình
              lưu lại những thứ đang học, đang làm và đang dần trở thành.
            </p>
            <div className="personal-signature">
              <strong>Hồng Anh</strong>
              <span>Keep building things that can see, move and matter.</span>
            </div>
          </div>
        </section>

        <section className="section contact-section" id="contact">
          <div className="contact-intro reveal">
            <span className="section-index">07 / Liên hệ</span>
            <h2>
              Có một ý tưởng cần
              <br />
              <em>nhìn thấy và chuyển động?</em>
            </h2>
            <p>
              Mình luôn sẵn lòng trò chuyện về Robotics, Vision AI, giáo dục
              công nghệ hoặc một dự án đủ thú vị để cùng nhau thử.
            </p>
            <a
              className="email-link"
              href="mailto:buihonganhknight2901@gmail.com"
            >
              <i className="bx bx-envelope" aria-hidden="true" />
              buihonganhknight2901@gmail.com
              <i className="bx bx-up-arrow-alt" aria-hidden="true" />
            </a>
            <div className="contact-socials">
              <a
                href="https://github.com/buihonganhknight2901-lab"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
                <i className="bx bx-up-arrow-alt" aria-hidden="true" />
              </a>
              <span>CV đầy đủ được chia sẻ khi cần</span>
            </div>
          </div>

          <form className="identity-form reveal" onSubmit={sendMail}>
            <div className="form-heading">
              <span>Để lại lời nhắn</span>
              <i className="bx bx-message-square-dots" aria-hidden="true" />
            </div>
            <label>
              <span>Tên của bạn</span>
              <input name="name" type="text" placeholder="Mình nên gọi bạn là gì?" required />
            </label>
            <label>
              <span>Email</span>
              <input name="email" type="email" placeholder="ban@email.com" required />
            </label>
            <label>
              <span>Lời nhắn</span>
              <textarea
                name="message"
                rows={4}
                placeholder="Kể mình nghe một chút về ý tưởng của bạn..."
                required
              />
            </label>
            <button type="submit">
              Gửi lời nhắn
              <i className="bx bx-right-arrow-alt" aria-hidden="true" />
            </button>
          </form>
        </section>
      </main>

      <footer className="identity-footer">
        <div className="footer-brand">
          <img src="hong-anh.jpg" alt="" />
          <span>
            <strong>Bùi Hồng Anh</strong>
            <small>Robotics Teacher · Vision AI Engineer</small>
          </span>
        </div>
        <p>
          Thiết kế để kể một câu chuyện thật.
          <br />
          Hà Nội · 2026
        </p>
        <a href="#home">
          Về đầu trang
          <i className="bx bx-up-arrow-alt" aria-hidden="true" />
        </a>
      </footer>

      <div
        className={`identity-toast ${toast ? "is-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        <i className="bx bx-check-circle" aria-hidden="true" />
        {toast}
      </div>
    </div>
  );
}
